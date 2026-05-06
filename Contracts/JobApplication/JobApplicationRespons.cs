namespace CareerPathFinal.Contracts.JobApplication;

public record JobApplicationRespons
(
    string Id,
    string JobTitle,
    string CompanyName,
    DateTime ApplicationDate,
    ApplicationStatus Status,
    string? ApplicationSource,
    string? Notes,
    string? AttachmentUrl
);