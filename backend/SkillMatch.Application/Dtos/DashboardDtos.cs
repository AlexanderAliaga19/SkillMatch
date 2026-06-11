/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Application.Dtos;

public sealed record DashboardSessionDto(
    int Id,
    int HelpRequestId,
    string RequestTitle,
    string Skill,
    string MentorName,
    string StudentName,
    DateTime ScheduledAt,
    int DurationMinutes,
    string MeetingLink,
    string Status
);

public sealed record DashboardSummaryDto(
    int AvailableMentors,
    int ActiveRequests,
    int SkillMatches,
    int LearningStreak,
    int ScheduledSessions,
    IReadOnlyList<MentorDto> RecommendedMentors,
    IReadOnlyList<HelpRequestDto> RecentActivity,
    IReadOnlyList<string> FocusSkills,
    IReadOnlyList<DashboardSessionDto> NextSessions
);
