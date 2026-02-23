using System.Security.Claims;
using Listings.Application.DTOs;
using Listings.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Listings.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ListingsController : ControllerBase
{
    private readonly IListingsService _listingsService;
    private readonly ILogger<ListingsController> _logger;

    public ListingsController(IListingsService listingsService, ILogger<ListingsController> logger)
    {
        _listingsService = listingsService;
        _logger = logger;
    }

    [HttpGet]
    [ProducesResponseType(typeof(PagedListingsResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetListings([FromQuery] ListingsQueryParameters parameters, CancellationToken cancellationToken)
    {
        var result = await _listingsService.GetListingsAsync(parameters, cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ListingResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetListingById(Guid id, CancellationToken cancellationToken)
    {
        var listing = await _listingsService.GetListingByIdAsync(id, cancellationToken);
        
        if (listing == null)
        {
            return NotFound(new { error = $"Listing with ID {id} not found" });
        }

        return Ok(listing);
    }

    [HttpPost]
    [Authorize(Roles = "Seller,Admin")]
    [ProducesResponseType(typeof(ListingResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> CreateListing([FromBody] CreateListingRequest request, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized(new { error = "Invalid token" });
        }

        var listing = await _listingsService.CreateListingAsync(userId, request, cancellationToken);
        _logger.LogInformation("Listing created: {ListingId} by user {UserId}", listing.Id, userId);
        
        return CreatedAtAction(nameof(GetListingById), new { id = listing.Id }, listing);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Seller,Admin")]
    [ProducesResponseType(typeof(ListingResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateListing(Guid id, [FromBody] UpdateListingRequest request, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized(new { error = "Invalid token" });
        }

        var isAdmin = User.IsInRole("Admin");

        try
        {
            var listing = await _listingsService.UpdateListingAsync(id, userId, isAdmin, request, cancellationToken);
            _logger.LogInformation("Listing updated: {ListingId} by user {UserId}", id, userId);
            return Ok(listing);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Seller,Admin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteListing(Guid id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized(new { error = "Invalid token" });
        }

        var isAdmin = User.IsInRole("Admin");

        try
        {
            await _listingsService.DeleteListingAsync(id, userId, isAdmin, cancellationToken);
            _logger.LogInformation("Listing deleted: {ListingId} by user {UserId}", id, userId);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
    }

    private Guid GetUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
            ?? User.FindFirst("sub")?.Value;

        if (userIdClaim != null && Guid.TryParse(userIdClaim, out var userId))
        {
            return userId;
        }

        return Guid.Empty;
    }
}
