namespace CareerPathFinal.Entities;

public class JobApplication
{
    public string Id { get; set; } = Guid.CreateVersion7().ToString();
    public string JobTitle { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public DateTime ApplicationDate { get; set; }
    public ApplicationStatus Status { get; set; }
    public string ApplicationSource { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string ApplicationUserId { get; set; } = string.Empty;
    public ApplicationUser ApplicationUser { get; set; } = default!;
}

public enum ApplicationStatus
{
    Applied,
    Interviewed,
    Offered,
    Rejected,
    Accepted
}
