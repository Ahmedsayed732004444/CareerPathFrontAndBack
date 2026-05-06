namespace CareerPathFinal.Contracts.Job;

public class GenerateQuestionsRequest
{
    public string job_id { get; set; }
    public string job_title { get; set; }
    public string job_description { get; set; }
    public List<string> job_skills { get; set; }
}
   