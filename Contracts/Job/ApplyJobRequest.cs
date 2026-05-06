namespace CareerPathFinal.Contracts.Job
{
    public record ApplyJobRequest
    (
         IFormFile CV,
         string Phone ,
         string? Notes
    );
}
