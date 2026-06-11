/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Application.Dtos;

public sealed record CreateHelpRequestDto(
    int? MentorProfileId,
    string Title,
    string Course,
    string Skill,
    string Description,
    string Urgency
);

public sealed record UpdateHelpRequestDto(
    string Title,
    string Course,
    string Skill,
    string Description,
    string Urgency
);

public sealed record CreateReviewDto(
    int Rating,
    string Comment
);

public sealed record ReviewDto(
    int Id,
    int HelpRequestId,
    int MentorProfileId,
    int StudentUserId,
    int Rating,
    string Comment,
    DateTime CreatedAt
);

public sealed record ScheduleMentoringSessionDto(
    DateTime ScheduledAt,
    int DurationMinutes,
    string MeetingLink,
    string Notes
);

public sealed record MentoringSessionDto(
    int Id,
    int HelpRequestId,
    int MentorProfileId,
    int StudentUserId,
    DateTime ScheduledAt,
    int DurationMinutes,
    string MeetingLink,
    string Notes,
    string Status,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public sealed record HelpRequestDto(
    int Id,
    int StudentUserId,
    string StudentName,
    string StudentEmail,
    int? MentorProfileId,
    string Title,
    string Course,
    string Skill,
    string Description,
    string Urgency,
    string Status,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    MentorDto? Mentor,
    ReviewDto? Review,
    MentoringSessionDto? Session
);
