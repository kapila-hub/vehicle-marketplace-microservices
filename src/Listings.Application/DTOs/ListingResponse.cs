namespace Listings.Application.DTOs;

public class ListingResponse
{
    public Guid Id { get; set; }
    public Guid SellerUserId { get; set; }
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public int Year { get; set; }
    public int PriceCents { get; set; }
    public int MileageKm { get; set; }
    public string LocationCity { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
