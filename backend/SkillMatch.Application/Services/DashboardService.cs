/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Mappers;
using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Services;

public sealed class DashboardService(
    IMentorRepository mentors,
    IHelpRequestRepository requests,
    IUserRepository users,
    IMentoringSessionRepository sessions)
{
    public async Task<DashboardSummaryDto> GetSummaryAsync(
        int userId,
        string role,
        CancellationToken cancellationToken = default)
    {
        var mentorProfiles = await mentors.ListAsync(cancellationToken);
        var helpRequests = await GetVisibleRequestsAsync(userId, role, cancellationToken);
        var visibleSessions = await GetVisibleSessionsAsync(userId, role, cancellationToken);

        var activeRequests = helpRequests.Count(request =>
            request.Status is RequestStatus.Pending or RequestStatus.Matched or RequestStatus.InProgress);

        var skillMatches = IsMentor(role)
            ? helpRequests.Count
            : helpRequests.Count(request =>
                request.Status is RequestStatus.Matched or RequestStatus.InProgress or RequestStatus.Completed);

        var learningStreak = helpRequests.Count(request => request.Status == RequestStatus.Completed);
        var scheduledSessions = visibleSessions.Count(session =>
            session.Status == MentoringSessionStatus.Scheduled
            && session.ScheduledAt >= DateTime.Now.AddMinutes(-5));

        var recommendedMentors = mentorProfiles
            .OrderByDescending(mentor => mentor.Rating)
            .ThenByDescending(mentor => mentor.SessionsCompleted)
            .Take(3)
            .Select(SkillMatchMapper.ToDto)
            .ToList();

        var recentActivity = new List<HelpRequestDto>();

        foreach (var request in helpRequests.OrderByDescending(request => request.CreatedAt).Take(3))
        {
            var mentor = request.MentorProfileId.HasValue
                ? await mentors.FindByIdAsync(request.MentorProfileId.Value, cancellationToken)
                : null;

            recentActivity.Add(SkillMatchMapper.ToDto(request, mentor));
        }

        var focusSkills = helpRequests
            .Select(request => request.Skill)
            .Where(skill => !string.IsNullOrWhiteSpace(skill))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(6)
            .ToList();

        var nextSessions = new List<DashboardSessionDto>();

        foreach (var session in visibleSessions
            .Where(session => session.Status == MentoringSessionStatus.Scheduled)
            .Where(session => session.ScheduledAt >= DateTime.Now.AddMinutes(-5))
            .OrderBy(session => session.ScheduledAt)
            .Take(3))
        {
            var request = helpRequests.FirstOrDefault(item => item.Id == session.HelpRequestId)
                ?? await requests.FindByIdAsync(session.HelpRequestId, cancellationToken);
            var mentor = await mentors.FindByIdAsync(session.MentorProfileId, cancellationToken);
            var student = await users.FindByIdAsync(session.StudentUserId, cancellationToken);

            if (request is null)
            {
                continue;
            }

            nextSessions.Add(new DashboardSessionDto(
                session.Id,
                session.HelpRequestId,
                request.Title,
                request.Skill,
                mentor?.FullName ?? $"Mentor #{session.MentorProfileId}",
                student?.FullName ?? $"Student #{session.StudentUserId}",
                session.ScheduledAt,
                session.DurationMinutes,
                session.MeetingLink,
                session.Status.ToString()
            ));
        }

        return new DashboardSummaryDto(
            mentorProfiles.Count,
            activeRequests,
            skillMatches,
            learningStreak,
            scheduledSessions,
            recommendedMentors,
            recentActivity,
            focusSkills,
            nextSessions
        );
    }

    private async Task<IReadOnlyList<HelpRequest>> GetVisibleRequestsAsync(
        int userId,
        string role,
        CancellationToken cancellationToken)
    {
        if (!IsMentor(role))
        {
            return await requests.ListByStudentAsync(userId, cancellationToken);
        }

        var mentorProfile = await mentors.FindByUserIdAsync(userId, cancellationToken);

        return mentorProfile is null
            ? []
            : await requests.ListByMentorAsync(mentorProfile.Id, cancellationToken);
    }

    private async Task<IReadOnlyList<MentoringSession>> GetVisibleSessionsAsync(
        int userId,
        string role,
        CancellationToken cancellationToken)
    {
        if (!IsMentor(role))
        {
            return await sessions.ListByStudentAsync(userId, cancellationToken);
        }

        var mentorProfile = await mentors.FindByUserIdAsync(userId, cancellationToken);

        return mentorProfile is null
            ? []
            : await sessions.ListByMentorAsync(mentorProfile.Id, cancellationToken);
    }

    private static bool IsMentor(string role)
    {
        return string.Equals(role, UserRole.Mentor.ToString(), StringComparison.OrdinalIgnoreCase);
    }
}
