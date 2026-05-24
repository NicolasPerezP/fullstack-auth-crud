using Microsoft.EntityFrameworkCore;
using UserManagement.Application.DTOs.Users;
using UserManagement.Application.Interfaces;
using UserManagement.Infrastructure.Data;
using UserManagement.Infrastructure.Entities;

namespace UserManagement.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _context;

    public UserRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<UserDto?> GetByIdAsync(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        return user is null ? null : ToDto(user);
    }

    public async Task<UserDto?> GetByEmailAsync(string email)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email.ToLower());
        return user is null ? null : ToDto(user);
    }

    public async Task<(IEnumerable<UserDto> Items, int Total)> GetPagedAsync(
        string? search, int page, int size)
    {
        var query = _context.Users.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(u =>
                u.Email.Contains(s) || u.Name.ToLower().Contains(s));
        }

        var total = await query.CountAsync();

        var items = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * size)
            .Take(size)
            .Select(u => new UserDto
            {
                Id = u.Id,
                Email = u.Email,
                Name = u.Name,
                Role = u.Role,
                IsActive = u.IsActive,
                CreatedAt = u.CreatedAt,
                UpdatedAt = u.UpdatedAt
            })
            .ToListAsync();

        return (items, total);
    }

    public async Task<UserDto> CreateAsync(
        string email, string passwordHash, string name, string role, bool isActive)
    {
        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = email,
            PasswordHash = passwordHash,
            Name = name,
            Role = role,
            IsActive = isActive,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return ToDto(user);
    }

    public async Task<UserDto?> UpdateAsync(
        Guid id, string? name, string? email,
        string? passwordHash, string? role, bool? isActive)
    {
        var user = await _context.Users.FindAsync(id);
        if (user is null) return null;

        if (name is not null) user.Name = name;
        if (email is not null) user.Email = email;
        if (passwordHash is not null) user.PasswordHash = passwordHash;
        if (role is not null) user.Role = role;
        if (isActive.HasValue) user.IsActive = isActive.Value;
        user.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return ToDto(user);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user is null) return false;

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<string?> GetPasswordHashByEmailAsync(string email) =>
        await _context.Users
            .Where(u => u.Email == email.ToLower())
            .Select(u => u.PasswordHash)
            .FirstOrDefaultAsync();

    public async Task<bool> EmailExistsAsync(string email) =>
        await _context.Users.AnyAsync(u => u.Email == email.ToLower());

    public async Task<bool> EmailExistsForOtherUserAsync(string email, Guid excludeId) =>
        await _context.Users.AnyAsync(u => u.Email == email.ToLower() && u.Id != excludeId);

    private static UserDto ToDto(User u) => new()
    {
        Id = u.Id,
        Email = u.Email,
        Name = u.Name,
        Role = u.Role,
        IsActive = u.IsActive,
        CreatedAt = u.CreatedAt,
        UpdatedAt = u.UpdatedAt
    };
}
