using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using UserManagement.Infrastructure.Entities;

namespace UserManagement.Infrastructure.Data;

public static class DataSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<AppDbContext>>();

        try
        {
            await context.Database.EnsureCreatedAsync();

            var seeded = false;

            if (!await context.Users.AnyAsync(u => u.Email == "admin@demo.com"))
            {
                context.Users.Add(new User
                {
                    Id = Guid.NewGuid(),
                    Email = "admin@demo.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                    Name = "Admin User",
                    Role = "admin",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                });
                seeded = true;
            }

            if (!await context.Users.AnyAsync(u => u.Email == "user@demo.com"))
            {
                context.Users.Add(new User
                {
                    Id = Guid.NewGuid(),
                    Email = "user@demo.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("User123!"),
                    Name = "Regular User",
                    Role = "user",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                });
                seeded = true;
            }

            if (seeded)
            {
                await context.SaveChangesAsync();
                logger.LogInformation("Database seeded with demo users.");
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while seeding the database.");
            throw;
        }
    }
}
