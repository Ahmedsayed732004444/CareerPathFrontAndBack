
using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Roadmap;
using System.Linq.Dynamic.Core;

namespace CareerPathFinal.Services;

public class RoadmapService(ApplicationDbContext context): IRoadmapService
{
    private readonly ApplicationDbContext _context=context;

    public async Task<Result<PaginatedList<RoadmapResponse>>> GetUserRoadmapsAsync(
     string userId, RequestFilters filters, CancellationToken cancellationToken = default)
    {
        var query = _context.RoadmapJsons
            .Where(r => r.ApplicationUserId == userId)
            .OrderBy(r => r.CreatedAt)
            .Select(r => new RoadmapResponse(r.Id, r.CreatedAt))
            .AsNoTracking();


        var result = await PaginatedList<RoadmapResponse>
            .CreateAsync(query, filters.PageNumber, filters.PageSize, cancellationToken);

        return Result.Success(result);
    }

    public async Task<Result<PaginatedList<RoadmapResponse>>> GetUserSavedRoadmapsAsync(string userId, RequestFilters filters, CancellationToken cancellationToken = default)
    {
        var query = _context.RoadmapJsons
            .Where(r => r.ApplicationUserId == userId&&r.IsSaved==true)
            .OrderBy(r => r.CreatedAt)
            .Select(r => new RoadmapResponse(r.Id, r.CreatedAt))
            .AsNoTracking();


        var result = await PaginatedList<RoadmapResponse>
            .CreateAsync(query, filters.PageNumber, filters.PageSize, cancellationToken);

        return Result.Success(result);
    }

    public async Task<Result<object>> GetRoadmapAsync(int id, CancellationToken cancellationToken = default)
    {
        var roadmap = await _context.RoadmapJsons
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken);

        if (roadmap is null)
            return Result.Failure<object>(RoadmapErrors.NotFound);

        var jsonData = JsonDocument.Parse(roadmap.RoadmapData).RootElement;

        return Result.Success<object>(new
        {
            roadmap.Id,
            RoadmapData = jsonData,  // ✅ هيتعامل معاها كـ JSON object مش string
            roadmap.CreatedAt
        });
    }
    public async Task<Result> ToggleStatus(int id)
    {
        var roadmap = await _context.RoadmapJsons
             .AsNoTracking()
             .FirstOrDefaultAsync(r => r.Id == id);
        if (roadmap is null)
            return Result.Failure(RoadmapErrors.NotFound);

        roadmap.IsSaved = !roadmap.IsSaved;

        var result =  _context.Update(roadmap);
        await _context.SaveChangesAsync();
      
       return Result.Success();
    }

}
