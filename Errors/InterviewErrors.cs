namespace CareerPathFinal.Errors;

public class InterviewErrors
{
    public static readonly Error InterviewNotFound =
        new("InterviewNotFound", "The requested interview was not found.", StatusCodes.Status404NotFound);
}
