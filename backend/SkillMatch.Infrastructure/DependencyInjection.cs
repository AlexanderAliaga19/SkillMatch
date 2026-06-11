/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Services;
using SkillMatch.Infrastructure.Persistence;
using SkillMatch.Infrastructure.Repositories;
using SkillMatch.Infrastructure.Security;

namespace SkillMatch.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddSkillMatchInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var databaseProvider = configuration["Database:Provider"] ?? "InMemory";

        if (string.Equals(databaseProvider, "MySql", StringComparison.OrdinalIgnoreCase))
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("DefaultConnection is required for MySQL.");

            services.AddDbContext<SkillMatchDbContext>(options =>
            {
                options.UseMySql(
                    connectionString,
                    ServerVersion.AutoDetect(connectionString)
                );
            });

            services.AddScoped<IUserRepository, EfUserRepository>();
            services.AddScoped<IMentorRepository, EfMentorRepository>();
            services.AddScoped<IStudentProfileRepository, EfStudentProfileRepository>();
            services.AddScoped<IHelpRequestRepository, EfHelpRequestRepository>();
            services.AddScoped<IReviewRepository, EfReviewRepository>();
            services.AddScoped<IMentoringSessionRepository, EfMentoringSessionRepository>();
            services.AddScoped<SkillMatchDbInitializer>();
        }
        else
        {
            services.AddSingleton<InMemoryData>();
            services.AddSingleton<IUserRepository, InMemoryUserRepository>();
            services.AddSingleton<IMentorRepository, InMemoryMentorRepository>();
            services.AddSingleton<IStudentProfileRepository, InMemoryStudentProfileRepository>();
            services.AddSingleton<IHelpRequestRepository, InMemoryHelpRequestRepository>();
            services.AddSingleton<IReviewRepository, InMemoryReviewRepository>();
            services.AddSingleton<IMentoringSessionRepository, InMemoryMentoringSessionRepository>();
        }

        services.AddSingleton<IPasswordHasher, PasswordHasher>();
        services.AddSingleton<ITokenService, JwtTokenService>();

        services.AddScoped<AuthService>();
        services.AddScoped<MentorService>();
        services.AddScoped<RequestService>();
        services.AddScoped<ReviewService>();
        services.AddScoped<SessionService>();
        services.AddScoped<DashboardService>();
        services.AddScoped<ProfileService>();
        services.AddScoped<AdminService>();

        return services;
    }
}
