/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Abstractions;

public interface IMentorRepository
{
    Task<IReadOnlyList<MentorProfile>> ListAsync(CancellationToken cancellationToken = default);
    Task<MentorProfile?> FindByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<MentorProfile?> FindByUserIdAsync(int userId, CancellationToken cancellationToken = default);
    Task<MentorProfile?> FindBestMatchAsync(string skill, CancellationToken cancellationToken = default);
    Task<MentorProfile> AddAsync(MentorProfile mentor, CancellationToken cancellationToken = default);
    Task<MentorProfile?> UpdateAsync(MentorProfile mentor, CancellationToken cancellationToken = default);
}
