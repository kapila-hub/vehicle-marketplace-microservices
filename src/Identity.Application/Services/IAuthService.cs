using Identity.Application.DTOs;

namespace Identity.Application.Services;

public interface IAuthService
{
    Task<UserResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default);
    Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
    Task<UserResponse> GetUserByIdAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<UserResponse> AssignRoleAsync(AssignRoleRequest request, CancellationToken cancellationToken = default);
}
