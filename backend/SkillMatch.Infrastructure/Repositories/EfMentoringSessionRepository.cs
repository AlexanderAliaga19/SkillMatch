/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.EntityFrameworkCore;
using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;
using SkillMatch.Infrastructure.Persistence;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class EfMentoringSessionRepository(SkillMatchDbContext dbContext) : IMentoringSessionRepository
{
    public async Task<IReadOnlyList<MentoringSession>> ListAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.Set<MentoringSession>()
            .AsNoTracking()
            .OrderBy(session => session.ScheduledAt)
            .ToListAsync(cancellationToken);
    }

    public Task<MentoringSession?> FindByHelpRequestIdAsync(
        int helpRequestId,
        CancellationToken cancellationToken = default)
    {
        return dbContext.Set<MentoringSession>()
            .AsNoTracking()
            .FirstOrDefaultAsync(session => session.HelpRequestId == helpRequestId, cancellationToken);
    }

    public async Task<IReadOnlyList<MentoringSession>> ListByMentorAsync(
        int mentorProfileId,
        CancellationToken cancellationToken = default)
    {
        return await dbContext.Set<MentoringSession>()
            .AsNoTracking()
            .Where(session => session.MentorProfileId == mentorProfileId)
            .OrderBy(session => session.ScheduledAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MentoringSession>> ListByStudentAsync(
        int studentUserId,
        CancellationToken cancellationToken = default)
    {
        return await dbContext.Set<MentoringSession>()
            .AsNoTracking()
            .Where(session => session.StudentUserId == studentUserId)
            .OrderBy(session => session.ScheduledAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> HasOverlappingSessionAsync(
        int mentorProfileId,
        DateTime startsAt,
        DateTime endsAt,
        int? excludedHelpRequestId = null,
        CancellationToken cancellationToken = default)
    {
        return await dbContext.Set<MentoringSession>()
            .AsNoTracking()
            .Where(session => session.MentorProfileId == mentorProfileId)
            .Where(session => session.Status == MentoringSessionStatus.Scheduled)
            .Where(session => !excludedHelpRequestId.HasValue || session.HelpRequestId != excludedHelpRequestId.Value)
            .AnyAsync(session =>
                session.ScheduledAt < endsAt
                && session.ScheduledAt.AddMinutes(session.DurationMinutes) > startsAt,
                cancellationToken);
    }

    public async Task<MentoringSession> AddAsync(
        MentoringSession session,
        CancellationToken cancellationToken = default)
    {
        dbContext.Set<MentoringSession>().Add(session);
        await dbContext.SaveChangesAsync(cancellationToken);

        return session;
    }

    public async Task<MentoringSession?> UpdateAsync(
        MentoringSession session,
        CancellationToken cancellationToken = default)
    {
        var existingSession = await dbContext.Set<MentoringSession>()
            .FirstOrDefaultAsync(item => item.Id == session.Id, cancellationToken);

        if (existingSession is null)
        {
            return null;
        }

        existingSession.ScheduledAt = session.ScheduledAt;
        existingSession.DurationMinutes = session.DurationMinutes;
        existingSession.MeetingLink = session.MeetingLink;
        existingSession.Notes = session.Notes;
        existingSession.Status = session.Status;
        existingSession.UpdatedAt = session.UpdatedAt ?? DateTime.UtcNow;

        await dbContext.SaveChangesAsync(cancellationToken);

        return existingSession;
    }
}
