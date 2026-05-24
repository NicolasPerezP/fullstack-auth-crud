using UserManagement.Application.DTOs.Users;

namespace UserManagement.Application.Interfaces;

public interface IUserRepository
{
    Task<UserDto?> GetByIdAsync(Guid id);
    Task<UserDto?> GetByEmailAsync(string email);
    Task<(IEnumerable<UserDto> Items, int Total)> GetPagedAsync(string? search, int page, int size);
    Task<UserDto> CreateAsync(string email, string passwordHash, string name, string role, bool isActive);
    Task<UserDto?> UpdateAsync(Guid id, string? name, string? email, string? passwordHash, string? role, bool? isActive);
    Task<bool> DeleteAsync(Guid id);
    Task<string?> GetPasswordHashByEmailAsync(string email);
    Task<bool> EmailExistsAsync(string email);
    Task<bool> EmailExistsForOtherUserAsync(string email, Guid excludeId);
}
