using Identity.Application.DTOs;
using Identity.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Identity.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class RolesController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ILogger<RolesController> _logger;

    public RolesController(IAuthService authService, ILogger<RolesController> logger)
    {
        _authService = authService;
        _logger = logger;
    }

    [HttpPost("assign")]
    [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> AssignRole([FromBody] AssignRoleRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var user = await _authService.AssignRoleAsync(request, cancellationToken);
            _logger.LogInformation("Role {Role} assigned to user {Email}", request.Role, request.Email);
            return Ok(user);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(ex, "Assignment failed: {Message}", ex.Message);
            return NotFound(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Assignment failed: {Message}", ex.Message);
            return BadRequest(new { error = ex.Message });
        }
    }
}
