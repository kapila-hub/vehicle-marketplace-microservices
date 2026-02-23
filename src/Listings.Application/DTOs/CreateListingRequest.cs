using System.ComponentModel.DataAnnotations;

namespace Listings.Application.DTOs;

public class CreateListingRequest
{
    [Required(ErrorMessage = "Make is required")]
    [StringLength(100, MinimumLength = 1, ErrorMessage = "Make must be between 1 and 100 characters")]
    [RegularExpression(@"^[a-zA-Z0-9\s-]+$", ErrorMessage = "Make can only contain letters, numbers, spaces and hyphens")]
    public string Make { get; set; } = string.Empty;

    [Required(ErrorMessage = "Model is required")]
    [StringLength(100, MinimumLength = 1, ErrorMessage = "Model must be between 1 and 100 characters")]
    [RegularExpression(@"^[a-zA-Z0-9\s-]+$", ErrorMessage = "Model can only contain letters, numbers, spaces and hyphens")]
    public string Model { get; set; } = string.Empty;

    [Required(ErrorMessage = "Year is required")]
    [Range(1900, 2100, ErrorMessage = "Year must be between 1900 and 2100")]
    public int Year { get; set; }

    [Required(ErrorMessage = "Price is required")]
    [Range(0, int.MaxValue, ErrorMessage = "Price must be greater than or equal to 0")]
    public int PriceCents { get; set; }

    [Required(ErrorMessage = "Mileage is required")]
    [Range(0, int.MaxValue, ErrorMessage = "Mileage must be greater than or equal to 0")]
    public int MileageKm { get; set; }

    [Required(ErrorMessage = "Location city is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Location city must be between 2 and 100 characters")]
    [RegularExpression(@"^[a-zA-Z\s'-]+$", ErrorMessage = "Location city can only contain letters, spaces, hyphens and apostrophes")]
    public string LocationCity { get; set; } = string.Empty;

    [StringLength(2000, ErrorMessage = "Description must not exceed 2000 characters")]
    public string Description { get; set; } = string.Empty;
}
