using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Listings.Application.DTOs;
using Listings.Application.Interfaces;
using Listings.Application.Services;
using Listings.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;

namespace Listings.Infrastructure.Services;

public class ListingsService : IListingsService
{
    private readonly IListingsDbContext _context;
    private readonly IDistributedCache _cache;
    private const int ListingCacheTtlMinutes = 10;
    private const int SearchCacheTtlMinutes = 5;

    public ListingsService(IListingsDbContext context, IDistributedCache cache)
    {
        _context = context;
        _cache = cache;
    }

    public async Task<PagedListingsResponse> GetListingsAsync(ListingsQueryParameters parameters, CancellationToken cancellationToken = default)
    {
        // Try cache first
        var cacheKey = GenerateSearchCacheKey(parameters);
        var cachedResult = await _cache.GetStringAsync(cacheKey, cancellationToken);
        
        if (!string.IsNullOrEmpty(cachedResult))
        {
            var cached = JsonSerializer.Deserialize<PagedListingsResponse>(cachedResult);
            if (cached != null)
            {
                return cached;
            }
        }

        // Build query
        var query = _context.Listings.AsQueryable();

        // Apply filters
        if (!string.IsNullOrEmpty(parameters.Make))
        {
            query = query.Where(l => l.Make.ToLower().Contains(parameters.Make.ToLower()));
        }

        if (!string.IsNullOrEmpty(parameters.Model))
        {
            query = query.Where(l => l.Model.ToLower().Contains(parameters.Model.ToLower()));
        }

        if (parameters.YearMin.HasValue)
        {
            query = query.Where(l => l.Year >= parameters.YearMin.Value);
        }

        if (parameters.YearMax.HasValue)
        {
            query = query.Where(l => l.Year <= parameters.YearMax.Value);
        }

        if (parameters.PriceMin.HasValue)
        {
            query = query.Where(l => l.PriceCents >= parameters.PriceMin.Value);
        }

        if (parameters.PriceMax.HasValue)
        {
            query = query.Where(l => l.PriceCents <= parameters.PriceMax.Value);
        }

        if (!string.IsNullOrEmpty(parameters.LocationCity))
        {
            query = query.Where(l => l.LocationCity.ToLower().Contains(parameters.LocationCity.ToLower()));
        }

        // Get total count
        var totalCount = await query.CountAsync(cancellationToken);

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "price" => parameters.SortDescending 
                ? query.OrderByDescending(l => l.PriceCents) 
                : query.OrderBy(l => l.PriceCents),
            "year" => parameters.SortDescending 
                ? query.OrderByDescending(l => l.Year) 
                : query.OrderBy(l => l.Year),
            "mileage" => parameters.SortDescending 
                ? query.OrderByDescending(l => l.MileageKm) 
                : query.OrderBy(l => l.MileageKm),
            _ => parameters.SortDescending 
                ? query.OrderByDescending(l => l.CreatedAt) 
                : query.OrderBy(l => l.CreatedAt)
        };

        // Apply pagination
        var items = await query
            .Skip((parameters.Page - 1) * parameters.PageSize)
            .Take(parameters.PageSize)
            .Select(l => new ListingResponse
            {
                Id = l.Id,
                SellerUserId = l.SellerUserId,
                Make = l.Make,
                Model = l.Model,
                Year = l.Year,
                PriceCents = l.PriceCents,
                MileageKm = l.MileageKm,
                LocationCity = l.LocationCity,
                Description = l.Description,
                CreatedAt = l.CreatedAt,
                UpdatedAt = l.UpdatedAt
            })
            .ToListAsync(cancellationToken);

        var response = new PagedListingsResponse
        {
            Items = items,
            TotalCount = totalCount,
            Page = parameters.Page,
            PageSize = parameters.PageSize
        };

        // Cache the result
        var cacheOptions = new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(SearchCacheTtlMinutes)
        };
        await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(response), cacheOptions, cancellationToken);

        return response;
    }

    public async Task<ListingResponse?> GetListingByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        // Try cache first
        var cacheKey = $"listing:{id}";
        var cachedResult = await _cache.GetStringAsync(cacheKey, cancellationToken);
        
        if (!string.IsNullOrEmpty(cachedResult))
        {
            return JsonSerializer.Deserialize<ListingResponse>(cachedResult);
        }

        // Query database
        var listing = await _context.Listings
            .FirstOrDefaultAsync(l => l.Id == id, cancellationToken);

        if (listing == null)
        {
            return null;
        }

        var response = new ListingResponse
        {
            Id = listing.Id,
            SellerUserId = listing.SellerUserId,
            Make = listing.Make,
            Model = listing.Model,
            Year = listing.Year,
            PriceCents = listing.PriceCents,
            MileageKm = listing.MileageKm,
            LocationCity = listing.LocationCity,
            Description = listing.Description,
            CreatedAt = listing.CreatedAt,
            UpdatedAt = listing.UpdatedAt
        };

        // Cache the result
        var cacheOptions = new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(ListingCacheTtlMinutes)
        };
        await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(response), cacheOptions, cancellationToken);

        return response;
    }

    public async Task<ListingResponse> CreateListingAsync(Guid sellerUserId, CreateListingRequest request, CancellationToken cancellationToken = default)
    {
        var listing = new Listing
        {
            Id = Guid.NewGuid(),
            SellerUserId = sellerUserId,
            Make = request.Make,
            Model = request.Model,
            Year = request.Year,
            PriceCents = request.PriceCents,
            MileageKm = request.MileageKm,
            LocationCity = request.LocationCity,
            Description = request.Description,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        (_context as DbContext)!.Set<Listing>().Add(listing);
        await _context.SaveChangesAsync(cancellationToken);

        return new ListingResponse
        {
            Id = listing.Id,
            SellerUserId = listing.SellerUserId,
            Make = listing.Make,
            Model = listing.Model,
            Year = listing.Year,
            PriceCents = listing.PriceCents,
            MileageKm = listing.MileageKm,
            LocationCity = listing.LocationCity,
            Description = listing.Description,
            CreatedAt = listing.CreatedAt,
            UpdatedAt = listing.UpdatedAt
        };
    }

    public async Task<ListingResponse> UpdateListingAsync(Guid id, Guid userId, bool isAdmin, UpdateListingRequest request, CancellationToken cancellationToken = default)
    {
        var listing = await (_context as DbContext)!.Set<Listing>()
            .FirstOrDefaultAsync(l => l.Id == id, cancellationToken);

        if (listing == null)
        {
            throw new KeyNotFoundException($"Listing with ID {id} not found");
        }

        // Check ownership
        if (!isAdmin && listing.SellerUserId != userId)
        {
            throw new UnauthorizedAccessException("You can only update your own listings");
        }

        // Update fields
        if (!string.IsNullOrEmpty(request.Make))
            listing.Make = request.Make;
        
        if (!string.IsNullOrEmpty(request.Model))
            listing.Model = request.Model;
        
        if (request.Year.HasValue)
            listing.Year = request.Year.Value;
        
        if (request.PriceCents.HasValue)
            listing.PriceCents = request.PriceCents.Value;
        
        if (request.MileageKm.HasValue)
            listing.MileageKm = request.MileageKm.Value;
        
        if (!string.IsNullOrEmpty(request.LocationCity))
            listing.LocationCity = request.LocationCity;
        
        if (!string.IsNullOrEmpty(request.Description))
            listing.Description = request.Description;

        listing.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        // Invalidate cache
        await InvalidateListingCache(id, cancellationToken);

        return new ListingResponse
        {
            Id = listing.Id,
            SellerUserId = listing.SellerUserId,
            Make = listing.Make,
            Model = listing.Model,
            Year = listing.Year,
            PriceCents = listing.PriceCents,
            MileageKm = listing.MileageKm,
            LocationCity = listing.LocationCity,
            Description = listing.Description,
            CreatedAt = listing.CreatedAt,
            UpdatedAt = listing.UpdatedAt
        };
    }

    public async Task DeleteListingAsync(Guid id, Guid userId, bool isAdmin, CancellationToken cancellationToken = default)
    {
        var listing = await (_context as DbContext)!.Set<Listing>()
            .FirstOrDefaultAsync(l => l.Id == id, cancellationToken);

        if (listing == null)
        {
            throw new KeyNotFoundException($"Listing with ID {id} not found");
        }

        // Check ownership
        if (!isAdmin && listing.SellerUserId != userId)
        {
            throw new UnauthorizedAccessException("You can only delete your own listings");
        }

        (_context as DbContext)!.Set<Listing>().Remove(listing);
        await _context.SaveChangesAsync(cancellationToken);

        // Invalidate cache
        await InvalidateListingCache(id, cancellationToken);
    }

    private string GenerateSearchCacheKey(ListingsQueryParameters parameters)
    {
        var keyData = JsonSerializer.Serialize(parameters);
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(keyData));
        var hashString = Convert.ToHexString(hash);
        return $"search:{hashString}";
    }

    private async Task InvalidateListingCache(Guid id, CancellationToken cancellationToken)
    {
        var cacheKey = $"listing:{id}";
        await _cache.RemoveAsync(cacheKey, cancellationToken);
        // Note: Search cache invalidation is not implemented in MVP as per requirements
    }
}
