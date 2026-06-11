/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Abstractions;

public interface IHelpRequestRepository
{
    Task<IReadOnlyList<HelpRequest>> ListAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<HelpRequest>> ListByStudentAsync(int studentUserId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<HelpRequest>> ListByMentorAsync(int mentorProfileId, CancellationToken cancellationToken = default);
    Task<HelpRequest?> FindByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<HelpRequest> AddAsync(HelpRequest request, CancellationToken cancellationToken = default);
    Task<HelpRequest?> UpdateAsync(HelpRequest request, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
