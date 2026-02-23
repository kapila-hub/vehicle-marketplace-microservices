using Identity.Application.Interfaces;
using Identity.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Identity.Infrastructure.Data;

public class IdentityDbContext : DbContext, IIdentityDbContext
{
    public IdentityDbContext(DbContextOptions<IdentityDbContext> options) : base(options)
    {
    }

    public DbSet<User> UsersSet => Set<User>();
    public DbSet<Role> RolesSet => Set<Role>();
    public DbSet<UserRole> UserRolesSet => Set<UserRole>();

    public IQueryable<User> Users => UsersSet;
    public IQueryable<Role> Roles => RolesSet;
    public IQueryable<UserRole> UserRoles => UserRolesSet;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply all configurations from this assembly
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(IdentityDbContext).Assembly);
    }
}
