using Listings.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Listings.Infrastructure.Data.Configurations;

public class ListingConfiguration : IEntityTypeConfiguration<Listing>
{
    public void Configure(EntityTypeBuilder<Listing> builder)
    {
        builder.ToTable("listings", "listings");

        builder.HasKey(l => l.Id);

        builder.Property(l => l.SellerUserId)
            .IsRequired();

        builder.Property(l => l.Make)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(l => l.Model)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(l => l.Year)
            .IsRequired();

        builder.Property(l => l.PriceCents)
            .IsRequired();

        builder.Property(l => l.MileageKm)
            .IsRequired();

        builder.Property(l => l.LocationCity)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(l => l.Description)
            .IsRequired()
            .HasMaxLength(2000);

        builder.Property(l => l.CreatedAt)
            .IsRequired();

        builder.Property(l => l.UpdatedAt)
            .IsRequired();

        // Indexes for filtering and sorting
        builder.HasIndex(l => l.Make);
        builder.HasIndex(l => l.Model);
        builder.HasIndex(l => l.Year);
        builder.HasIndex(l => l.PriceCents);
        builder.HasIndex(l => l.CreatedAt);
        builder.HasIndex(l => new { l.Make, l.Model });
    }
}
