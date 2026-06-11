/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace SkillMatch.Infrastructure.Persistence;

public static class DatabaseInitializationExtensions
{
    public static async Task InitializeSkillMatchDatabaseAsync(
        this IServiceProvider serviceProvider,
        IConfiguration configuration)
    {
        var databaseProvider = configuration["Database:Provider"] ?? "InMemory";

        if (!string.Equals(databaseProvider, "MySql", StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        using var scope = serviceProvider.CreateScope();
        var initializer = scope.ServiceProvider.GetRequiredService<SkillMatchDbInitializer>();
        await initializer.InitializeAsync();
    }
}
