namespace CareerPathFinal.Contracts.Job
{
    public record JopRequest
    (
         string JobTitle ,
         string JobType ,
         string JobDescription        ,
         string? Location              ,
         List<string> JobRequirements ,
         decimal? SalaryMin           ,
         decimal? SalaryMax           ,
         DateTime? DeadlineDate       
      );
}
