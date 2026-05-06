namespace CareerPathFinal.Errors;

public record RoadmapErrors
{
    public static readonly Error NotFound =
                new("RoadmapNotFound", "The requested roadmap was not found.", StatusCodes.Status404NotFound);
}
