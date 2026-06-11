/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Dtos;
using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Mappers;

public static class SkillMatchMapper
{
    public static AuthenticatedUserDto ToDto(User user)
    {
        return new AuthenticatedUserDto(user.Id, user.FullName, user.Email, user.Role.ToString());
    }

    public static MentorDto ToDto(MentorProfile mentor)
    {
        return new MentorDto(
            mentor.Id,
            mentor.UserId,
            mentor.FullName,
            mentor.Title,
            mentor.Bio,
            mentor.AvatarUrl,
            mentor.Rating,
            mentor.SessionsCompleted,
            mentor.Skills,
            mentor.Availability
                .OrderBy(slot => slot.DayOfWeek)
                .ThenBy(slot => slot.StartTime)
                .Select(slot => new ProfileAvailabilitySlotDto(
                    slot.DayOfWeek.ToString(),
                    slot.StartTime.ToString("HH:mm"),
                    slot.EndTime.ToString("HH:mm")
                ))
                .ToList()
        );
    }

    public static HelpRequestDto ToDto(
        HelpRequest request,
        MentorProfile? mentor,
        User? student = null,
        Review? review = null,
        MentoringSession? session = null)
    {
        return new HelpRequestDto(
            request.Id,
            request.StudentUserId,
            student?.FullName ?? $"Student #{request.StudentUserId}",
            student?.Email ?? string.Empty,
            request.MentorProfileId,
            request.Title,
            request.Course,
            request.Skill,
            request.Description,
            request.Urgency.ToString(),
            request.Status.ToString(),
            request.CreatedAt,
            request.UpdatedAt,
            mentor is null ? null : ToDto(mentor),
            review is null ? null : ToDto(review),
            session is null ? null : ToDto(session)
        );
    }

    public static ReviewDto ToDto(Review review)
    {
        return new ReviewDto(
            review.Id,
            review.HelpRequestId,
            review.MentorProfileId,
            review.StudentUserId,
            review.Rating,
            review.Comment,
            review.CreatedAt
        );
    }

    public static MentoringSessionDto ToDto(MentoringSession session)
    {
        return new MentoringSessionDto(
            session.Id,
            session.HelpRequestId,
            session.MentorProfileId,
            session.StudentUserId,
            session.ScheduledAt,
            session.DurationMinutes,
            session.MeetingLink,
            session.Notes,
            session.Status.ToString(),
            session.CreatedAt,
            session.UpdatedAt
        );
    }
}
