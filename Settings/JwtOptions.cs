namespace CareerPathFinal.Settings;

public class JwtOptions
{
    [Required]
    public string Key { get; init; } = string.Empty;
    [Required]
    public string Issuer { get; init; } = string.Empty;
    [Required]
    public string Audience { get; init; } = string.Empty;
    public int ExpiryDays { get; init; } = 1;
}
