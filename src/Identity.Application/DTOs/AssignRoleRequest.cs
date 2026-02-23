using System.ComponentModel.DataAnnotations;

namespace Identity.Application.DTOs;

public class AssignRoleRequest
{
    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Invalid email format")]
    [StringLength(255)]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Role is required")]
    [StringLength(50)]
    [RegularExpression(@"^(Admin|Seller|Buyer)$", ErrorMessage = "Role must be Admin, Seller, or Buyer")]
    public string Role { get; set; } = string.Empty;
}
