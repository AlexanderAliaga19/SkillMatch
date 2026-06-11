/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Mappers;
using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Services;

public sealed class SessionService(
    IHelpRequestRepository requests,
    IMentorRepository mentors,
    IUserRepository users,
    IReviewRepository reviews,
    IMentoringSessionRepository sessions)
{
    public async Task<HelpRequestDto?> ScheduleAsync(
        int helpRequestId,
        int userId,
        ScheduleMentoringSessionDto schedule,
        CancellationToken cancellationToken = default)
    {
        var request = await requests.FindByIdAsync(helpRequestId, cancellationToken);

        if (request is null || !await CanAccessRequestAsync(request, userId, cancellationToken))
        {
            return null;
        }

        if (!request.MentorProfileId.HasValue)
        {
            throw new InvalidOperationException("A request must have an assigned mentor before scheduling a session.");
        }

        if (request.Status is RequestStatus.Pending or RequestStatus.Completed)
        {
            throw new InvalidOperationException("Only matched or in-progress requests can schedule a session.");
        }

        var existingSession = await sessions.FindByHelpRequestIdAsync(helpRequestId, cancellationToken);
        var mentor = await mentors.FindByIdAsync(request.MentorProfileId.Value, cancellationToken);

        if (mentor is null)
        {
            return null;
        }

        var scheduledAt = schedule.ScheduledAt;
        var endsAt = scheduledAt.AddMinutes(schedule.DurationMinutes);
        ValidateSchedule(schedule);
        ValidateAgainstMentorAvailability(mentor, scheduledAt, endsAt);

        var hasOverlap = await sessions.HasOverlappingSessionAsync(
            request.MentorProfileId.Value,
            scheduledAt,
            endsAt,
            helpRequestId,
            cancellationToken
        );

        if (hasOverlap)
        {
            throw new InvalidOperationException("This mentor already has a scheduled session in that time range.");
        }

        MentoringSession savedSession;

        if (existingSession is null)
        {
            savedSession = await sessions.AddAsync(
                new MentoringSession
                {
                    HelpRequestId = request.Id,
                    MentorProfileId = request.MentorProfileId.Value,
                    StudentUserId = request.StudentUserId,
                    ScheduledAt = scheduledAt,
                    DurationMinutes = schedule.DurationMinutes,
                    MeetingLink = schedule.MeetingLink.Trim(),
                    Notes = schedule.Notes.Trim()
                },
                cancellationToken
            );
        }
        else
        {
            if (existingSession.Status == MentoringSessionStatus.Completed)
            {
                throw new InvalidOperationException("Completed sessions cannot be rescheduled.");
            }

            existingSession.ScheduledAt = scheduledAt;
            existingSession.DurationMinutes = schedule.DurationMinutes;
            existingSession.MeetingLink = schedule.MeetingLink.Trim();
            existingSession.Notes = schedule.Notes.Trim();
            existingSession.Status = MentoringSessionStatus.Scheduled;
            existingSession.UpdatedAt = DateTime.UtcNow;

            savedSession = await sessions.UpdateAsync(existingSession, cancellationToken) ?? existingSession;
        }

        return await MapRequestAsync(request, savedSession, cancellationToken);
    }

    public async Task<HelpRequestDto?> CancelAsync(
        int helpRequestId,
        int userId,
        CancellationToken cancellationToken = default)
    {
        var request = await requests.FindByIdAsync(helpRequestId, cancellationToken);

        if (request is null || !await CanAccessRequestAsync(request, userId, cancellationToken))
        {
            return null;
        }

        var existingSession = await sessions.FindByHelpRequestIdAsync(helpRequestId, cancellationToken);

        if (existingSession is null)
        {
            throw new InvalidOperationException("This request does not have a scheduled session.");
        }

        if (existingSession.Status == MentoringSessionStatus.Completed)
        {
            throw new InvalidOperationException("Completed sessions cannot be cancelled.");
        }

        existingSession.Status = MentoringSessionStatus.Cancelled;
        existingSession.UpdatedAt = DateTime.UtcNow;

        var savedSession = await sessions.UpdateAsync(existingSession, cancellationToken) ?? existingSession;

        return await MapRequestAsync(request, savedSession, cancellationToken);
    }

    private async Task<HelpRequestDto> MapRequestAsync(
        HelpRequest request,
        MentoringSession session,
        CancellationToken cancellationToken)
    {
        var mentor = request.MentorProfileId.HasValue
            ? await mentors.FindByIdAsync(request.MentorProfileId.Value, cancellationToken)
            : null;
        var student = await users.FindByIdAsync(request.StudentUserId, cancellationToken);
        var review = await reviews.FindByHelpRequestIdAsync(request.Id, cancellationToken);

        return SkillMatchMapper.ToDto(request, mentor, student, review, session);
    }

    private async Task<bool> CanAccessRequestAsync(
        HelpRequest request,
        int userId,
        CancellationToken cancellationToken)
    {
        if (request.StudentUserId == userId)
        {
            return true;
        }

        if (!request.MentorProfileId.HasValue)
        {
            return false;
        }

        var mentorProfile = await mentors.FindByUserIdAsync(userId, cancellationToken);

        return mentorProfile?.Id == request.MentorProfileId.Value;
    }

    private static void ValidateSchedule(ScheduleMentoringSessionDto schedule)
    {
        if (schedule.DurationMinutes is < 30 or > 180)
        {
            throw new InvalidOperationException("Session duration must be between 30 and 180 minutes.");
        }

        if (schedule.ScheduledAt <= DateTime.Now.AddMinutes(-5))
        {
            throw new InvalidOperationException("Session time must be in the future.");
        }
    }

    private static void ValidateAgainstMentorAvailability(
        MentorProfile mentor,
        DateTime scheduledAt,
        DateTime endsAt)
    {
        var scheduledStart = TimeOnly.FromDateTime(scheduledAt);
        var scheduledEnd = TimeOnly.FromDateTime(endsAt);
        var matchesAvailability = mentor.Availability.Any(slot =>
            slot.DayOfWeek == scheduledAt.DayOfWeek
            && scheduledStart >= slot.StartTime
            && scheduledEnd <= slot.EndTime);

        if (!matchesAvailability)
        {
            throw new InvalidOperationException("Session time must fit inside the mentor availability.");
        }
    }
}
