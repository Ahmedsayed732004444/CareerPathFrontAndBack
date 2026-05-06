namespace CareerPathFinal.Contracts.Job
{
    public record JobResponse
     (
         string Id,
         string JobTitle,
         string? JobType,
         string JobDescription,
         string? Location,
         IEnumerable<string>? JobRequirements,
         decimal? SalaryMin,
         decimal? SalaryMax,
         DateTime PostedDate,
         DateTime? DeadlineDate,
         bool IsActive,
         bool IApplied,
         CompanyDetailes CompanyDetailes

      );
    public record CompanyDetailes
    (
        string CompanyId,
        string Name,
        string ProfilePictureUrl
    );
}