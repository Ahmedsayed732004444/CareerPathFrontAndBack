using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Job;
using Sportiva.Services;

namespace CareerPathFinal.Services
{
    public class JobService(
        ApplicationDbContext context,
        IGenerateQuestionsService generateQuestionsService,
        IFileService fileService) : IJobService
    {
        private readonly ApplicationDbContext _context = context;
        private readonly IGenerateQuestionsService _generateQuestionsService = generateQuestionsService;
        private readonly IFileService _fileService = fileService;

        // Projection-based queries don't require Include/ThenInclude — the projection will be translated
        // to the necessary joins by EF Core. Keep AsNoTracking for read-only operations.
        private IQueryable<Job> GetJobsWithCompany() =>
            _context.Jobs.AsNoTracking();

        public async Task<PaginatedList<JobResponse>> GetAllJobsAsync(string? userId, RequestFilters filters, CancellationToken ct = default)
        {
            var appliedJobIds = userId != null
                ? await _context.JobSubmissions.Where(s => s.ApplicantId == userId).Select(s => s.JobId).ToHashSetAsync(ct)
                : new HashSet<string>();

            var query = GetJobsWithCompany().Where(j => j.IsActive)
                .ApplyFilters(filters, searchPredicate: x => x.JobTitle.Contains(filters.SearchValue!) ||
                        x.JobDescription.Contains(filters.SearchValue!))
                .Select(j => new JobResponse(
                    j.Id,
                    j.JobTitle,
                    j.JobType,
                    j.JobDescription,
                    j.Location,
                    j.JobRequirements,
                    j.SalaryMin,
                    j.SalaryMax,
                    j.PostedDate,
                    j.DeadlineDate,
                    j.IsActive,
                    appliedJobIds.Contains(j.Id),
                    new CompanyDetailes(j.CompanyId, j.Company.FullName, j.Company.UserProfile != null ? j.Company.UserProfile.ProfilePictureUrl ?? string.Empty : string.Empty)));

            return await query.ToPaginatedListAsync(filters, ct);
        }

        public async Task<Result<JobResponse>> GetJobAsync(string jobId, string? userId, CancellationToken ct)
        {
            var response = await GetJobsWithCompany().Where(j => j.Id == jobId)
                .Select(j => new JobResponse(j.Id, j.JobTitle, j.JobType, j.JobDescription, j.Location, j.JobRequirements,
                j.SalaryMin, j.SalaryMax, j.PostedDate, j.DeadlineDate, j.IsActive, j.JobSubmissions.Any(s => s.ApplicantId == userId),
                    new CompanyDetailes(j.CompanyId, j.Company.FullName, j.Company.UserProfile!.ProfilePictureUrl ?? "")
                )).FirstOrDefaultAsync(ct);

            if (response is null)
                return Result.Failure<JobResponse>(JobErrors.JobNotFound);

            return Result.Success(response);
        }

        public async Task<PaginatedList<JobResponse>> GetCompanyJobsAsync(string companyId, string? userId, RequestFilters filters, CancellationToken ct = default)
        {
            var query = GetJobsWithCompany()
                .Where(j => j.CompanyId == companyId)
                .ApplyFilters(filters,
                    searchPredicate: x => x.JobTitle.Contains(filters.SearchValue!))
                .Select(j => new JobResponse(j.Id, j.JobTitle, j.JobType, j.JobDescription, j.Location, j.JobRequirements,
                j.SalaryMin, j.SalaryMax, j.PostedDate, j.DeadlineDate, j.IsActive, j.JobSubmissions.Any(s => s.ApplicantId == userId),
                    new CompanyDetailes(j.CompanyId, j.Company.FullName, j.Company.UserProfile!.ProfilePictureUrl ?? ""
                    )));

            return await query.ToPaginatedListAsync(filters, ct);
        }

        public async Task<Result<PaginatedList<ApplyJobResponse>>> GetJobApplicantsAsync(string companyId, string jobId, RequestFilters filters, CancellationToken ct = default)
        {
            var jobExists = await _context.Jobs
                .AnyAsync(j => j.CompanyId == companyId && j.Id == jobId, ct);

            if (!jobExists)
                return Result.Failure<PaginatedList<ApplyJobResponse>>(JobErrors.JobNotFound);

            var query = _context.JobSubmissions
                .Where(js => js.JobId == jobId)
                .ApplyFilters(filters,
                    searchPredicate: x => x.Notes != null && x.Notes.Contains(filters.SearchValue!))
                .Select(js => new ApplyJobResponse(
                    js.Id,
                    js.ApplicantId,
                    js.CVPath,
                    js.Phone,
                    js.Notes,
                    js.AppliedAt,
                    js.ApplicationUser.FullName,
                    js.ApplicationUser.Email ?? string.Empty,
                    js.ApplicationUser.UserProfile != null ? js.ApplicationUser.UserProfile.ProfilePictureUrl ?? string.Empty : string.Empty))
                .AsNoTracking();

            var submissions = await query.ToPaginatedListAsync(filters, ct);
            return Result.Success(submissions);
        }

        public async Task<Result<JobResponse>> AddJobAsync(string companyId, JopRequest request, CancellationToken ct)
        {
            try
            {
                var job = request.Adapt<Job>();
                job.Id = Guid.CreateVersion7().ToString();
                job.CompanyId = companyId;

                await _context.Jobs.AddAsync(job, ct);
                await _context.SaveChangesAsync(ct);

                // await _generateQuestionsService.GenerateQuestionsAsync(companyId, job.Id, ct);

                var response = await GetJobsWithCompany().Where(j => j.Id == job.Id)
                    .Select(j => new JobResponse(
                        j.Id,
                        j.JobTitle,
                        j.JobType,
                        j.JobDescription,
                        j.Location,
                        j.JobRequirements,
                        j.SalaryMin,
                        j.SalaryMax,
                        j.PostedDate,
                        j.DeadlineDate,
                        j.IsActive,
                        false,
                        new CompanyDetailes(j.CompanyId, j.Company.FullName, j.Company.UserProfile != null ? j.Company.UserProfile.ProfilePictureUrl ?? string.Empty : string.Empty)
                        )).FirstOrDefaultAsync(ct);

                if (response is null)
                    return Result.Failure<JobResponse>(JobErrors.JobNotFound);

                return Result.Success(response);
            }
            catch (Exception)
            {
                return Result.Failure<JobResponse>(JobErrors.Error);
            }
        }

        public async Task<Result> UpdateJobAsync(string companyId, string jobId, JopRequest request, CancellationToken ct)
        {
            try
            {
                var job = await _context.Jobs
                    .FirstOrDefaultAsync(j => j.Id == jobId && j.CompanyId == companyId, ct);

                if (job is null)
                    return Result.Failure(JobErrors.JobNotFound);

                request.Adapt(job);
                await _context.SaveChangesAsync(ct);
                return Result.Success();
            }
            catch (Exception)
            {
                return Result.Failure(JobErrors.Error);
            }
        }

        public async Task<Result> DeleteJobAsync(string companyId, string jobId, CancellationToken ct)
        {
            try
            {
                var job = await _context.Jobs
                    .FirstOrDefaultAsync(j => j.Id == jobId && j.CompanyId == companyId, ct);

                if (job is null)
                    return Result.Failure(JobErrors.JobNotFound);

                _context.Jobs.Remove(job);
                await _context.SaveChangesAsync(ct);
                return Result.Success();
            }
            catch (Exception)
            {
                return Result.Failure(JobErrors.Error);
            }
        }

        public async Task<Result> ToggleStatusAsync(string companyId, string jobId, CancellationToken ct)
        {
            try
            {
                var job = await _context.Jobs
                    .FirstOrDefaultAsync(j => j.Id == jobId && j.CompanyId == companyId, ct);

                if (job is null)
                    return Result.Failure(JobErrors.JobNotFound);

                job.IsActive = !job.IsActive;
                await _context.SaveChangesAsync(ct);
                return Result.Success();
            }
            catch (Exception)
            {
                return Result.Failure(JobErrors.Error);
            }
        }

        public async Task<Result> ApplyForJobAsync(string userId, string jobId, ApplyJobRequest request, CancellationToken ct = default)
        {
            try
            {
                var job = await _context.Jobs
                    .FirstOrDefaultAsync(j => j.Id == jobId, ct);

                if (job is null)
                    return Result.Failure(JobErrors.JobNotFound);

                if (!job.IsActive || (job.DeadlineDate.HasValue && job.DeadlineDate < DateTime.UtcNow))
                    return Result.Failure(JobErrors.JobClosed);

                var alreadyApplied = await _context.JobSubmissions
                    .AnyAsync(js => js.JobId == jobId && js.ApplicantId == userId, ct);

                if (alreadyApplied)
                    return Result.Failure(JobErrors.AlreadyApplied);

                var submission = request.Adapt<JobSubmission>();

                if (request.CV is not null)
                {
                    var uploadResult = await _fileService.UploadAsync(request.CV, "CvSApplay");
                    if (uploadResult.IsFailure)
                        return Result.Failure(uploadResult.Error);

                    submission.CVPath = uploadResult.Value;
                }

                submission.ApplicantId = userId;
                submission.JobId = jobId;

                await _context.JobSubmissions.AddAsync(submission, ct);
                await _context.SaveChangesAsync(ct);
                return Result.Success();
            }
            catch (Exception)
            {
                return Result.Failure(JobErrors.Error);
            }
        }
    }
}