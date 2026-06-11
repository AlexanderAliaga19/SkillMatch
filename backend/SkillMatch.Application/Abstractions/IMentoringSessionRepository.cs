/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Abstractions;

public interface IMentoringSessionRepository
{
    Task<IReadOnlyList<MentoringSession>> ListAsync(CancellationToken cancellationToken = default);
    Task<MentoringSession?> FindByHelpRequestIdAsync(int helpRequestId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<MentoringSession>> ListByMentorAsync(int mentorProfileId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<MentoringSession>> ListByStudentAsync(int studentUserId, CancellationToken cancellationToken = default);
    Task<bool> HasOverlappingSessionAsync(
        int mentorProfileId,
        DateTime startsAt,
        DateTime endsAt,
        int? excludedHelpRequestId = null,
        CancellationToken cancellationToken = default);
    Task<MentoringSession> AddAsync(MentoringSession session, CancellationToken cancellationToken = default);
    Task<MentoringSession?> UpdateAsync(MentoringSession session, CancellationToken cancellationToken = default);
}
