/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class InMemoryMentoringSessionRepository(InMemoryData data) : IMentoringSessionRepository
{
    public Task<IReadOnlyList<MentoringSession>> ListAsync(CancellationToken cancellationToken = default)
    {
        var sessions = data.Sessions
            .OrderBy(session => session.ScheduledAt)
            .ToList();

        return Task.FromResult<IReadOnlyList<MentoringSession>>(sessions);
    }

    public Task<MentoringSession?> FindByHelpRequestIdAsync(
        int helpRequestId,
        CancellationToken cancellationToken = default)
    {
        return Task.FromResult(data.Sessions.FirstOrDefault(session => session.HelpRequestId == helpRequestId));
    }

    public Task<IReadOnlyList<MentoringSession>> ListByMentorAsync(
        int mentorProfileId,
        CancellationToken cancellationToken = default)
    {
        var sessions = data.Sessions
            .Where(session => session.MentorProfileId == mentorProfileId)
            .OrderBy(session => session.ScheduledAt)
            .ToList();

        return Task.FromResult<IReadOnlyList<MentoringSession>>(sessions);
    }

    public Task<IReadOnlyList<MentoringSession>> ListByStudentAsync(
        int studentUserId,
        CancellationToken cancellationToken = default)
    {
        var sessions = data.Sessions
            .Where(session => session.StudentUserId == studentUserId)
            .OrderBy(session => session.ScheduledAt)
            .ToList();

        return Task.FromResult<IReadOnlyList<MentoringSession>>(sessions);
    }

    public Task<bool> HasOverlappingSessionAsync(
        int mentorProfileId,
        DateTime startsAt,
        DateTime endsAt,
        int? excludedHelpRequestId = null,
        CancellationToken cancellationToken = default)
    {
        var hasOverlap = data.Sessions
            .Where(session => session.MentorProfileId == mentorProfileId)
            .Where(session => session.Status == MentoringSessionStatus.Scheduled)
            .Where(session => !excludedHelpRequestId.HasValue || session.HelpRequestId != excludedHelpRequestId.Value)
            .Any(session =>
                session.ScheduledAt < endsAt
                && session.ScheduledAt.AddMinutes(session.DurationMinutes) > startsAt);

        return Task.FromResult(hasOverlap);
    }

    public Task<MentoringSession> AddAsync(MentoringSession session, CancellationToken cancellationToken = default)
    {
        session.Id = data.NextSessionId();
        session.CreatedAt = DateTime.UtcNow;
        data.Sessions.Add(session);

        return Task.FromResult(session);
    }

    public Task<MentoringSession?> UpdateAsync(MentoringSession session, CancellationToken cancellationToken = default)
    {
        var existingSession = data.Sessions.FirstOrDefault(item => item.Id == session.Id);

        if (existingSession is null)
        {
            return Task.FromResult<MentoringSession?>(null);
        }

        existingSession.ScheduledAt = session.ScheduledAt;
        existingSession.DurationMinutes = session.DurationMinutes;
        existingSession.MeetingLink = session.MeetingLink;
        existingSession.Notes = session.Notes;
        existingSession.Status = session.Status;
        existingSession.UpdatedAt = session.UpdatedAt ?? DateTime.UtcNow;

        return Task.FromResult<MentoringSession?>(existingSession);
    }
}
