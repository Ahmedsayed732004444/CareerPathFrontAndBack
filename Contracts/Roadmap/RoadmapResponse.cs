
namespace CareerPathFinal.Contracts.Roadmap;

public record RoadmapResponse(
    int Id,
    DateTime CreatedAt,
    bool IsSaved = false
);