using Listings.Domain.Entities;

namespace Listings.Application.Interfaces;

public interface IListingsDbContext
{
    IQueryable<Listing> Listings { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
