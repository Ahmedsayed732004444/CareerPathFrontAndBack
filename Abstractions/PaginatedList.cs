namespace CareerPathFinal.Abstractions;

public class PaginatedList<T>(List<T> items, int pageNumber, int count, int pageSize)
{
    // Expose values useful for UI and validation
    public List<T> Items { get; private set; } = items;
    public int PageNumber { get; private set; } = pageNumber;
    public int PageSize { get; private set; } = pageSize;
    public int TotalCount { get; private set; } = count;
    public int TotalPages { get; private set; } = (int)Math.Ceiling(count / (double)pageSize);
    public bool HasPreviousPage => PageNumber > 1;
    public bool HasNextPage => PageNumber < TotalPages;


    public static async Task<PaginatedList<T>> CreateAsync(IQueryable<T> source, int pageNumber, int pageSize, CancellationToken cancellationToken = default)
    {
        // Validate inputs to avoid divide-by-zero and negative skip values
        var validatedPageSize = Math.Max(1, pageSize);
        var validatedPageNumber = Math.Max(1, pageNumber);

        var count = await source.CountAsync(cancellationToken);

        var items = await source
            .Skip((validatedPageNumber - 1) * validatedPageSize)
            .Take(validatedPageSize)
            .ToListAsync(cancellationToken);

        return new PaginatedList<T>(items, validatedPageNumber, count, validatedPageSize);
    }
}
