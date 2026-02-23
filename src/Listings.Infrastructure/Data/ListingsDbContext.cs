using Listings.Application.Interfaces;
using Listings.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Listings.Infrastructure.Data;

public class ListingsDbContext : DbContext, IListingsDbContext
{
    public ListingsDbContext(DbContextOptions<ListingsDbContext> options) : base(options)
    {
    }

    public DbSet<Listing> ListingsSet => Set<Listing>();

    public IQueryable<Listing> Listings => ListingsSet;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply all configurations from this assembly
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ListingsDbContext).Assembly);
    }
}
