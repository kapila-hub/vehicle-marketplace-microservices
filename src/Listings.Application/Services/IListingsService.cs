using Listings.Application.DTOs;

namespace Listings.Application.Services;

public interface IListingsService
{
    Task<PagedListingsResponse> GetListingsAsync(ListingsQueryParameters parameters, CancellationToken cancellationToken = default);
    Task<ListingResponse?> GetListingByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<ListingResponse> CreateListingAsync(Guid sellerUserId, CreateListingRequest request, CancellationToken cancellationToken = default);
    Task<ListingResponse> UpdateListingAsync(Guid id, Guid userId, bool isAdmin, UpdateListingRequest request, CancellationToken cancellationToken = default);
    Task DeleteListingAsync(Guid id, Guid userId, bool isAdmin, CancellationToken cancellationToken = default);
}
