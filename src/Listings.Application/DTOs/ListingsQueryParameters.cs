namespace Listings.Application.DTOs;

public class ListingsQueryParameters
{
    public string? Make { get; set; }
    public string? Model { get; set; }
    public int? YearMin { get; set; }
    public int? YearMax { get; set; }
    public int? PriceMin { get; set; }
    public int? PriceMax { get; set; }
    public string? LocationCity { get; set; }
    public string? SortBy { get; set; } = "CreatedAt";
    public bool SortDescending { get; set; } = true;
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}
