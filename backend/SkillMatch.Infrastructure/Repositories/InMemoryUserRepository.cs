/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class InMemoryUserRepository(InMemoryData data) : IUserRepository
{
    public Task<IReadOnlyList<User>> ListAsync(CancellationToken cancellationToken = default)
    {
        var users = data.Users
            .OrderByDescending(user => user.CreatedAt)
            .ToList();

        return Task.FromResult<IReadOnlyList<User>>(users);
    }

    public Task<User?> FindByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        var user = data.Users.FirstOrDefault(user =>
            string.Equals(user.Email, email.Trim(), StringComparison.OrdinalIgnoreCase));

        return Task.FromResult(user);
    }

    public Task<User?> FindByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return Task.FromResult(data.Users.FirstOrDefault(user => user.Id == id));
    }

    public Task<User> AddAsync(User user, CancellationToken cancellationToken = default)
    {
        user.Id = data.NextUserId();
        user.CreatedAt = DateTime.UtcNow;
        data.Users.Add(user);

        return Task.FromResult(user);
    }

    public Task<User> UpdateAsync(User user, CancellationToken cancellationToken = default)
    {
        var existingUser = data.Users.First(existingUser => existingUser.Id == user.Id);

        existingUser.FullName = user.FullName;
        existingUser.Email = user.Email;
        existingUser.PasswordHash = user.PasswordHash;
        existingUser.Role = user.Role;
        existingUser.IsSuspended = user.IsSuspended;

        return Task.FromResult(existingUser);
    }
}
