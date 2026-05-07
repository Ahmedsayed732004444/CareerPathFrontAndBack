
using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Roadmap;
using System.Linq.Dynamic.Core;

namespace CareerPathFinal.Services;

public class RoadmapService(ApplicationDbContext context) : IRoadmapService
{
    private readonly ApplicationDbContext _context = context;

    public async Task<PaginatedList<RoadmapResponse>> GetUserRoadmapsAsync(
       string userId, RequestFilters filters, CancellationToken ct = default)
    {
        var query = _context.RoadmapJsons
            .Where(r => r.ApplicationUserId == userId)
            .ApplyFilters(filters, searchPredicate: x =>
                x.RoadmapData.Contains(filters.SearchValue!))
            .Select(r => new RoadmapResponse(r.Id, r.CreatedAt, r.IsSaved))
            .AsNoTracking();

        return await query.ToPaginatedListAsync(filters, ct);
    }

    public async Task<PaginatedList<RoadmapResponse>> GetUserSavedRoadmapsAsync(
        string userId, RequestFilters filters, CancellationToken ct = default)
    {
        var query = _context.RoadmapJsons
            .Where(r => r.ApplicationUserId == userId && r.IsSaved == true)
            .ApplyFilters(filters, searchPredicate: x =>
                x.RoadmapData.Contains(filters.SearchValue!))
            .Select(r => new RoadmapResponse(r.Id, r.CreatedAt, r.IsSaved))
            .AsNoTracking();

        return await query.ToPaginatedListAsync(filters, ct);
    }
    public async Task<Result<object>> GetRoadmapAsync(int id, CancellationToken ct = default)
    {
        var roadmap = await _context.RoadmapJsons
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id, ct);

        if (roadmap is null)
            return Result.Failure<object>(RoadmapErrors.NotFound);

        var jsonData = JsonDocument.Parse(roadmap.RoadmapData).RootElement;

        return Result.Success<object>(new
        {
            roadmap.Id,
            RoadmapData = jsonData,
            roadmap.CreatedAt,
            roadmap.IsSaved
        });
    }
    public async Task<Result> ToggleStatusAsync(int id, CancellationToken ct = default)
    {
        try
        {
            var roadmap = await _context.RoadmapJsons
                .FirstOrDefaultAsync(r => r.Id == id, ct);

            if (roadmap is null)
                return Result.Failure(RoadmapErrors.NotFound);

            roadmap.IsSaved = !roadmap.IsSaved;

            await _context.SaveChangesAsync(ct);

            return Result.Success();
        }
        catch (Exception)
        {
            return Result.Failure(RoadmapErrors.Error);
        }
    }

}

