using System.ComponentModel.DataAnnotations;

namespace UserManagement.Application.DTOs.Users;

public class UpdateUserRequest
{
    [MaxLength(150)]
    public string? Name { get; set; }

    [EmailAddress(ErrorMessage = "Invalid email format")]
    [MaxLength(256)]
    public string? Email { get; set; }

    [MinLength(8, ErrorMessage = "Password must be at least 8 characters")]
    public string? Password { get; set; }

    public string? Role { get; set; }
    public bool? IsActive { get; set; }
}
