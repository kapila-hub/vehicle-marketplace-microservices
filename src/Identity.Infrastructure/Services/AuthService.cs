using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Identity.Application.DTOs;
using Identity.Application.Interfaces;
using Identity.Application.Services;
using Identity.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Identity.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly IIdentityDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(IIdentityDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<UserResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        // Check if user already exists
        var existingUser = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == request.Email, cancellationToken);

        if (existingUser != null)
        {
            throw new InvalidOperationException($"User with email {request.Email} already exists");
        }

        // Hash password
        var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

        // Create user
        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = request.Email,
            PasswordHash = passwordHash,
            FullName = request.FullName,
            CreatedAt = DateTime.UtcNow
        };

        (_context as DbContext)!.Set<User>().Add(user);
        await _context.SaveChangesAsync(cancellationToken);

        return new UserResponse
        {
            Id = user.Id,
            Email = user.Email,
            FullName = user.FullName,
            CreatedAt = user.CreatedAt,
            Roles = new List<string>()
        };
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        // Find user by email
        var user = await (_context as DbContext)!.Set<User>()
            .Include(u => u.UserRoles)
            .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Email == request.Email, cancellationToken);

        if (user == null)
        {
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        // Verify password
        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        // Generate JWT token
        var token = GenerateJwtToken(user);

        return new LoginResponse
        {
            AccessToken = token,
            ExpiresIn = 3600 // 1 hour
        };
    }

    public async Task<UserResponse> GetUserByIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await (_context as DbContext)!.Set<User>()
            .Include(u => u.UserRoles)
            .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

        if (user == null)
        {
            throw new KeyNotFoundException($"User with ID {userId} not found");
        }

        return new UserResponse
        {
            Id = user.Id,
            Email = user.Email,
            FullName = user.FullName,
            CreatedAt = user.CreatedAt,
            Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList()
        };
    }

    public async Task<UserResponse> AssignRoleAsync(AssignRoleRequest request, CancellationToken cancellationToken = default)
    {
        // Find user
        var user = await (_context as DbContext)!.Set<User>()
            .Include(u => u.UserRoles)
            .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Email == request.Email, cancellationToken);

        if (user == null)
        {
            throw new KeyNotFoundException($"User with email {request.Email} not found");
        }

        // Find role
        var role = await _context.Roles
            .FirstOrDefaultAsync(r => r.Name == request.Role, cancellationToken);

        if (role == null)
        {
            throw new KeyNotFoundException($"Role {request.Role} not found");
        }

        // Check if user already has this role
        var existingUserRole = user.UserRoles.FirstOrDefault(ur => ur.RoleId == role.Id);
        if (existingUserRole != null)
        {
            throw new InvalidOperationException($"User already has role {request.Role}");
        }

        // Assign role
        var userRole = new UserRole
        {
            UserId = user.Id,
            RoleId = role.Id
        };

        (_context as DbContext)!.Set<UserRole>().Add(userRole);
        await _context.SaveChangesAsync(cancellationToken);

        // Reload user with roles
        return await GetUserByIdAsync(user.Id, cancellationToken);
    }

    private string GenerateJwtToken(User user)
    {
        var jwtSigningKey = _configuration["JWT_SIGNING_KEY"] 
            ?? throw new InvalidOperationException("JWT_SIGNING_KEY not configured");

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSigningKey));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim("full_name", user.FullName)
        };

        // Add roles to claims
        foreach (var userRole in user.UserRoles)
        {
            claims.Add(new Claim(ClaimTypes.Role, userRole.Role.Name));
        }

        var token = new JwtSecurityToken(
            issuer: _configuration["JWT_ISSUER"] ?? "vehicle-marketplace",
            audience: _configuration["JWT_AUDIENCE"] ?? "vehicle-marketplace-api",
            claims: claims,
            expires: DateTime.UtcNow.AddHours(1),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
