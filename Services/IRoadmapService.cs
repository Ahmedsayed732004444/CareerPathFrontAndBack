using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Roadmap;

namespace CareerPathFinal.Services;

public interface IRoadmapService
{
    Task<Result<PaginatedList<RoadmapResponse>>> GetUserRoadmapsAsync(string userId, RequestFilters filters, CancellationToken cancellationToken = default);


    Task<Result<PaginatedList<RoadmapResponse>>> GetUserSavedRoadmapsAsync(string userId, RequestFilters filters, CancellationToken cancellationToken = default);


    Task<Result<object>> GetRoadmapAsync(int id, CancellationToken cancellationToken = default);

    Task<Result> ToggleStatus(int id);
    
}
