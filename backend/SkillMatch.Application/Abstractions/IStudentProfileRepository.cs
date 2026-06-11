/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Abstractions;

public interface IStudentProfileRepository
{
    Task<StudentProfile?> FindByUserIdAsync(int userId, CancellationToken cancellationToken = default);
    Task<StudentProfile> UpsertAsync(StudentProfile profile, CancellationToken cancellationToken = default);
}
