/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Application.Dtos;

public sealed record AdminUserDto(
    int Id,
    string FullName,
    string Email,
    string Role,
    bool IsSuspended,
    DateTime CreatedAt
);

public sealed record AdminRequestSummaryDto(
    int Id,
    string Title,
    string StudentName,
    string MentorName,
    string Skill,
    string Status,
    DateTime CreatedAt
);

public sealed record AdminDashboardDto(
    int TotalUsers,
    int TotalStudents,
    int TotalMentors,
    int TotalAdmins,
    int TotalRequests,
    int ScheduledSessions,
    int CompletedSessions,
    int TotalReviews,
    decimal AverageMentorRating,
    IReadOnlyList<AdminUserDto> RecentUsers,
    IReadOnlyList<AdminRequestSummaryDto> RecentRequests
);

public sealed record AdminChangeUserRoleDto(string Role);
