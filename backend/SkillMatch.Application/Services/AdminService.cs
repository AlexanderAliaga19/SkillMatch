/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Dtos;
using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Services;

public sealed class AdminService(
    IUserRepository users,
    IMentorRepository mentors,
    IStudentProfileRepository profiles,
    IHelpRequestRepository requests,
    IReviewRepository reviews,
    IMentoringSessionRepository sessions)
{
    public async Task<AdminDashboardDto> GetDashboardAsync(CancellationToken cancellationToken = default)
    {
        var allUsers = await users.ListAsync(cancellationToken);
        var allMentors = await mentors.ListAsync(cancellationToken);
        var allRequests = await requests.ListAsync(cancellationToken);
        var allReviews = await reviews.ListAsync(cancellationToken);
        var allSessions = await sessions.ListAsync(cancellationToken);

        var mentorById = allMentors.ToDictionary(mentor => mentor.Id);
        var userById = allUsers.ToDictionary(user => user.Id);

        var recentRequests = allRequests
            .OrderByDescending(request => request.UpdatedAt ?? request.CreatedAt)
            .Take(6)
            .Select(request => ToRequestSummary(request, mentorById, userById))
            .ToList();

        var recentUsers = allUsers
            .OrderByDescending(user => user.CreatedAt)
            .Take(6)
            .Select(user => new AdminUserDto(
                user.Id,
                user.FullName,
                user.Email,
                user.Role.ToString(),
                user.IsSuspended,
                user.CreatedAt))
            .ToList();

        var averageRating = allMentors.Count == 0
            ? 0
            : Math.Round(allMentors.Average(mentor => mentor.Rating), 2);

        return new AdminDashboardDto(
            allUsers.Count,
            allUsers.Count(user => user.Role == UserRole.Student),
            allMentors.Count,
            allUsers.Count(user => user.Role == UserRole.Admin),
            allRequests.Count,
            allSessions.Count(session => session.Status == MentoringSessionStatus.Scheduled),
            allSessions.Count(session => session.Status == MentoringSessionStatus.Completed),
            allReviews.Count,
            averageRating,
            recentUsers,
            recentRequests);
    }

    public async Task<AdminDashboardDto> SetUserSuspensionAsync(
        int targetUserId,
        bool isSuspended,
        int currentAdminId,
        CancellationToken cancellationToken = default)
    {
        var targetUser = await users.FindByIdAsync(targetUserId, cancellationToken);

        if (targetUser is null)
        {
            throw new InvalidOperationException("User not found.");
        }

        if (targetUser.Id == currentAdminId)
        {
            throw new InvalidOperationException("Admins cannot suspend their own account.");
        }

        if (targetUser.Role == UserRole.Admin && isSuspended)
        {
            await EnsureAnotherActiveAdminAsync(targetUser.Id, cancellationToken);
        }

        targetUser.IsSuspended = isSuspended;
        await users.UpdateAsync(targetUser, cancellationToken);

        return await GetDashboardAsync(cancellationToken);
    }

    public async Task<AdminDashboardDto> ChangeUserRoleAsync(
        int targetUserId,
        string role,
        int currentAdminId,
        CancellationToken cancellationToken = default)
    {
        var targetUser = await users.FindByIdAsync(targetUserId, cancellationToken);

        if (targetUser is null)
        {
            throw new InvalidOperationException("User not found.");
        }

        var nextRole = ParseRole(role);

        if (targetUser.Id == currentAdminId && nextRole != UserRole.Admin)
        {
            throw new InvalidOperationException("Admins cannot remove their own admin role.");
        }

        if (targetUser.Role == UserRole.Admin && nextRole != UserRole.Admin)
        {
            await EnsureAnotherActiveAdminAsync(targetUser.Id, cancellationToken);
        }

        targetUser.Role = nextRole;
        await users.UpdateAsync(targetUser, cancellationToken);
        await EnsureRoleProfileAsync(targetUser, cancellationToken);

        return await GetDashboardAsync(cancellationToken);
    }

    public async Task<AdminDashboardDto> DeleteRequestAsync(
        int requestId,
        CancellationToken cancellationToken = default)
    {
        var deleted = await requests.DeleteAsync(requestId, cancellationToken);

        if (!deleted)
        {
            throw new InvalidOperationException("Request not found.");
        }

        return await GetDashboardAsync(cancellationToken);
    }

    private static AdminRequestSummaryDto ToRequestSummary(
        HelpRequest request,
        IReadOnlyDictionary<int, MentorProfile> mentors,
        IReadOnlyDictionary<int, User> users)
    {
        var studentName = users.TryGetValue(request.StudentUserId, out var student)
            ? student.FullName
            : $"Student #{request.StudentUserId}";

        var mentorName = request.MentorProfileId.HasValue
            && mentors.TryGetValue(request.MentorProfileId.Value, out var mentor)
            ? mentor.FullName
            : "Not assigned";

        return new AdminRequestSummaryDto(
            request.Id,
            request.Title,
            studentName,
            mentorName,
            request.Skill,
            request.Status.ToString(),
            request.CreatedAt);
    }

    private async Task EnsureAnotherActiveAdminAsync(int excludedUserId, CancellationToken cancellationToken)
    {
        var allUsers = await users.ListAsync(cancellationToken);
        var hasAnotherActiveAdmin = allUsers.Any(user =>
            user.Id != excludedUserId
            && user.Role == UserRole.Admin
            && !user.IsSuspended);

        if (!hasAnotherActiveAdmin)
        {
            throw new InvalidOperationException("At least one active admin account is required.");
        }
    }

    private async Task EnsureRoleProfileAsync(User user, CancellationToken cancellationToken)
    {
        if (user.Role == UserRole.Mentor
            && await mentors.FindByUserIdAsync(user.Id, cancellationToken) is null)
        {
            await mentors.AddAsync(CreateDefaultMentorProfile(user), cancellationToken);
        }

        if (user.Role == UserRole.Student
            && await profiles.FindByUserIdAsync(user.Id, cancellationToken) is null)
        {
            await profiles.UpsertAsync(CreateDefaultStudentProfile(user.Id), cancellationToken);
        }
    }

    private static UserRole ParseRole(string role)
    {
        return Enum.TryParse<UserRole>(role, ignoreCase: true, out var parsedRole)
            ? parsedRole
            : throw new InvalidOperationException("Invalid user role.");
    }

    private static StudentProfile CreateDefaultStudentProfile(int userId)
    {
        return new StudentProfile
        {
            UserId = userId,
            AcademicRole = "Student",
            Goals = """
                [
                  {
                    "icon": "architecture",
                    "title": "Frontend architecture",
                    "description": "Build cleaner Angular features with reusable components."
                  }
                ]
                """,
            SkillsToImprove = ["Angular", "TypeScript", "ASP.NET Core"]
        };
    }

    private static MentorProfile CreateDefaultMentorProfile(User user)
    {
        return new MentorProfile
        {
            UserId = user.Id,
            FullName = user.FullName,
            Title = "SkillMatch Mentor",
            Bio = "Academic mentor ready to support students with focused learning sessions.",
            AvatarUrl = string.Empty,
            Rating = 4.5m,
            SessionsCompleted = 0,
            Skills = ["Angular", "Frontend", "API"],
            Availability =
            [
                new AvailabilitySlot
                {
                    DayOfWeek = DayOfWeek.Monday,
                    StartTime = new TimeOnly(19, 0),
                    EndTime = new TimeOnly(22, 0)
                },
                new AvailabilitySlot
                {
                    DayOfWeek = DayOfWeek.Saturday,
                    StartTime = new TimeOnly(10, 0),
                    EndTime = new TimeOnly(13, 0)
                }
            ]
        };
    }
}
