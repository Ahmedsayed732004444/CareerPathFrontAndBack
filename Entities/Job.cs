using System.ComponentModel.DataAnnotations.Schema;

namespace CareerPathFinal.Entities
{
    public class Job
    {
        public string Id { get; set; } = Guid.CreateVersion7().ToString();

        // معلومات الشركة (Navigation Property)
        public string CompanyId { get; set; } = string.Empty;
        public ApplicationUser Company { get; set; } = default!;

        // تفاصيل الوظيفة
        public string JobTitle { get; set; } = string.Empty;
        public string JobDescription { get; set; } = string.Empty;
        public string? JobType { get; set; }
        public List<string>? JobRequirements { get; set; } = [];

        // معلومات إضافية
        public string? Location { get; set; }
        public decimal? SalaryMin { get; set; }
        public decimal? SalaryMax { get; set; }

        // تواريخ
        public DateTime PostedDate { get; set; } = DateTime.Now;
        public DateTime? DeadlineDate { get; set; }

        // Status
        public bool IsActive { get; set; } = true;
        public List<JobSubmission> JobSubmissions { get; set; } = new List<JobSubmission>();
    }
}