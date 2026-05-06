namespace CareerPathFinal.Contracts.Common;

public record RequestFilters
{
    public int PageNumber { get; init; } = 1;
    private int _pageSize = 10;
    public int PageSize { get => Math.Max(1, _pageSize); init => _pageSize = value; }
    public string? SearchValue { get; init; }
    public string? SortColumn { get; init; }
    public string? SortDirection { get; init; } = "ASC";
}