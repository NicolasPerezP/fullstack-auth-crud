using UserManagement.Application.DTOs.Auth;
using UserManagement.Application.Exceptions;
using UserManagement.Application.Interfaces;

namespace UserManagement.Application.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ITokenService _tokenService;

    public AuthService(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        ITokenService tokenService)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _tokenService = tokenService;
    }

    public async Task<LoginResponse> RegisterAsync(RegisterRequest request)
    {
        if (await _userRepository.EmailExistsAsync(request.Email))
            throw new ConflictException($"The email '{request.Email}' is already registered.");

        var passwordHash = _passwordHasher.Hash(request.Password);
        var user = await _userRepository.CreateAsync(
            request.Email.ToLower().Trim(),
            passwordHash,
            request.Name.Trim(),
            "user",
            true);

        var token = _tokenService.GenerateToken(user.Id.ToString(), user.Email, user.Role);

        return BuildLoginResponse(token, user);
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var email = request.Email.ToLower().Trim();

        var passwordHash = await _userRepository.GetPasswordHashByEmailAsync(email)
            ?? throw new UnauthorizedException("Invalid email or password.");

        if (!_passwordHasher.Verify(request.Password, passwordHash))
            throw new UnauthorizedException("Invalid email or password.");

        var user = await _userRepository.GetByEmailAsync(email)
            ?? throw new UnauthorizedException("Invalid email or password.");

        if (!user.IsActive)
            throw new UnauthorizedException("This account has been deactivated.");

        var token = _tokenService.GenerateToken(user.Id.ToString(), user.Email, user.Role);

        return BuildLoginResponse(token, user);
    }

    private static LoginResponse BuildLoginResponse(string token, DTOs.Users.UserDto user) =>
        new()
        {
            AccessToken = token,
            User = new UserInfo
            {
                Id = user.Id.ToString(),
                Email = user.Email,
                Name = user.Name,
                Role = user.Role
            }
        };
}
