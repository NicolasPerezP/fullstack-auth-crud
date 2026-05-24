using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using UserManagement.Api.Models;
using UserManagement.Application.DTOs.Users;
using UserManagement.Application.Interfaces;

namespace UserManagement.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
[Produces("application/json")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    private string CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;

    private bool IsAdmin =>
        User.IsInRole("admin");

    /// <summary>List users with pagination and search (admin only)</summary>
    [HttpGet]
    [Authorize(Roles = "admin")]
    public async Task<ActionResult<ApiResponse<PagedResult<UserDto>>>> GetUsers(
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int size = 10)
    {
        var result = await _userService.GetUsersAsync(search, page, size);
        return Ok(ApiResponse<PagedResult<UserDto>>.Ok(result));
    }

    /// <summary>Get a user by ID (admin or own profile)</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<UserDto>>> GetUser(Guid id)
    {
        if (!IsAdmin && CurrentUserId != id.ToString())
            return Forbid();

        var user = await _userService.GetUserByIdAsync(id);
        return Ok(ApiResponse<UserDto>.Ok(user));
    }

    /// <summary>Create a new user (admin only)</summary>
    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<ActionResult<ApiResponse<UserDto>>> CreateUser(
        [FromBody] CreateUserRequest request)
    {
        var user = await _userService.CreateUserAsync(request);
        return CreatedAtAction(
            nameof(GetUser),
            new { id = user.Id },
            ApiResponse<UserDto>.Ok(user, "User created successfully."));
    }

    /// <summary>Update a user (admin or own profile with restrictions)</summary>
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<UserDto>>> UpdateUser(
        Guid id, [FromBody] UpdateUserRequest request)
    {
        if (!IsAdmin && CurrentUserId != id.ToString())
            return Forbid();

        // Non-admins cannot change role or active status
        if (!IsAdmin)
        {
            request.Role = null;
            request.IsActive = null;
        }

        var user = await _userService.UpdateUserAsync(id, request);
        return Ok(ApiResponse<UserDto>.Ok(user, "User updated successfully."));
    }

    /// <summary>Delete a user (admin only)</summary>
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "admin")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteUser(Guid id)
    {
        await _userService.DeleteUserAsync(id);
        return Ok(ApiResponse<object>.Ok(null, "User deleted successfully."));
    }
}
