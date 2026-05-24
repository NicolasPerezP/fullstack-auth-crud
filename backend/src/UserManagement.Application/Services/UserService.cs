using UserManagement.Application.DTOs.Users;
using UserManagement.Application.Exceptions;
using UserManagement.Application.Interfaces;

namespace UserManagement.Application.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;

    private static readonly string[] ValidRoles = ["admin", "user"];

    public UserService(IUserRepository userRepository, IPasswordHasher passwordHasher)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
    }

    public async Task<PagedResult<UserDto>> GetUsersAsync(string? search, int page, int size)
    {
        page = Math.Max(1, page);
        size = Math.Clamp(size, 1, 100);

        var (items, total) = await _userRepository.GetPagedAsync(search?.Trim(), page, size);

        return new PagedResult<UserDto>
        {
            Items = items,
            TotalCount = total,
            Page = page,
            Size = size
        };
    }

    public async Task<UserDto> GetUserByIdAsync(Guid id)
    {
        return await _userRepository.GetByIdAsync(id)
            ?? throw new NotFoundException($"User with ID '{id}' was not found.");
    }

    public async Task<UserDto> CreateUserAsync(CreateUserRequest request)
    {
        if (await _userRepository.EmailExistsAsync(request.Email))
            throw new ConflictException($"The email '{request.Email}' is already registered.");

        if (!ValidRoles.Contains(request.Role.ToLower()))
            throw new AppValidationException("Role must be 'admin' or 'user'.");

        var passwordHash = _passwordHasher.Hash(request.Password);

        return await _userRepository.CreateAsync(
            request.Email.ToLower().Trim(),
            passwordHash,
            request.Name.Trim(),
            request.Role.ToLower(),
            request.IsActive);
    }

    public async Task<UserDto> UpdateUserAsync(Guid id, UpdateUserRequest request)
    {
        var existing = await _userRepository.GetByIdAsync(id)
            ?? throw new NotFoundException($"User with ID '{id}' was not found.");

        if (request.Email != null)
        {
            var normalizedEmail = request.Email.ToLower().Trim();
            if (normalizedEmail != existing.Email &&
                await _userRepository.EmailExistsForOtherUserAsync(normalizedEmail, id))
                throw new ConflictException($"The email '{request.Email}' is already in use.");

            request.Email = normalizedEmail;
        }

        if (request.Role != null && !ValidRoles.Contains(request.Role.ToLower()))
            throw new AppValidationException("Role must be 'admin' or 'user'.");

        string? newPasswordHash = null;
        if (!string.IsNullOrWhiteSpace(request.Password))
            newPasswordHash = _passwordHasher.Hash(request.Password);

        return await _userRepository.UpdateAsync(
            id,
            request.Name?.Trim(),
            request.Email,
            newPasswordHash,
            request.Role?.ToLower(),
            request.IsActive)
            ?? throw new NotFoundException($"User with ID '{id}' was not found.");
    }

    public async Task DeleteUserAsync(Guid id)
    {
        if (!await _userRepository.DeleteAsync(id))
            throw new NotFoundException($"User with ID '{id}' was not found.");
    }
}
