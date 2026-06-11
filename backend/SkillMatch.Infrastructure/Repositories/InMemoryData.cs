/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class InMemoryData
{
    private int userId = 1;
    private int mentorId = 4;
    private int studentProfileId = 1;
    private int requestId = 1;
    private int reviewId = 0;
    private int sessionId = 0;

    public List<User> Users { get; } =
    [
        new()
        {
            Id = 1,
            FullName = "SkillMatch Student",
            Email = "student@skillmatch.com",
            PasswordHash = "demo",
            Role = UserRole.Student
        }
    ];

    public List<MentorProfile> Mentors { get; } =
    [
        new()
        {
            Id = 1,
            UserId = 101,
            FullName = "Camila Torres",
            Title = "Angular Mentor",
            Bio = "Frontend mentor focused on Angular, TypeScript and UI architecture.",
            AvatarUrl = "",
            Rating = 4.9m,
            SessionsCompleted = 48,
            Skills = ["Angular", "Frontend", "TypeScript", "RxJS"],
            Availability =
            [
                new() { MentorProfileId = 1, DayOfWeek = DayOfWeek.Monday, StartTime = new TimeOnly(19, 0), EndTime = new TimeOnly(22, 0) },
                new() { MentorProfileId = 1, DayOfWeek = DayOfWeek.Saturday, StartTime = new TimeOnly(10, 0), EndTime = new TimeOnly(13, 0) }
            ]
        },
        new()
        {
            Id = 2,
            UserId = 102,
            FullName = "Mateo Rivera",
            Title = "ASP.NET Core Mentor",
            Bio = "Backend mentor for APIs, C#, JWT and clean architecture.",
            AvatarUrl = "",
            Rating = 4.8m,
            SessionsCompleted = 42,
            Skills = ["ASP.NET Core", "Backend", "API", "C#", "JWT"],
            Availability =
            [
                new() { MentorProfileId = 2, DayOfWeek = DayOfWeek.Tuesday, StartTime = new TimeOnly(18, 30), EndTime = new TimeOnly(21, 30) },
                new() { MentorProfileId = 2, DayOfWeek = DayOfWeek.Saturday, StartTime = new TimeOnly(9, 0), EndTime = new TimeOnly(12, 0) }
            ]
        },
        new()
        {
            Id = 3,
            UserId = 103,
            FullName = "Lucía Mendoza",
            Title = "Database Mentor",
            Bio = "Database mentor for SQL, queries, modeling and MongoDB basics.",
            AvatarUrl = "",
            Rating = 4.7m,
            SessionsCompleted = 37,
            Skills = ["SQL", "Database", "MongoDB", "Query"],
            Availability =
            [
                new() { MentorProfileId = 3, DayOfWeek = DayOfWeek.Wednesday, StartTime = new TimeOnly(20, 0), EndTime = new TimeOnly(22, 0) },
                new() { MentorProfileId = 3, DayOfWeek = DayOfWeek.Sunday, StartTime = new TimeOnly(11, 0), EndTime = new TimeOnly(14, 0) }
            ]
        },
        new()
        {
            Id = 4,
            UserId = 104,
            FullName = "Diego Salazar",
            Title = "UX/UI Mentor",
            Bio = "Design mentor for Figma, wireframes, UX flows and interface polish.",
            AvatarUrl = "",
            Rating = 4.8m,
            SessionsCompleted = 33,
            Skills = ["UX", "UI", "Figma", "Wireframe", "Design"],
            Availability =
            [
                new() { MentorProfileId = 4, DayOfWeek = DayOfWeek.Thursday, StartTime = new TimeOnly(19, 0), EndTime = new TimeOnly(21, 0) },
                new() { MentorProfileId = 4, DayOfWeek = DayOfWeek.Saturday, StartTime = new TimeOnly(15, 0), EndTime = new TimeOnly(18, 0) }
            ]
        }
    ];

    public List<StudentProfile> StudentProfiles { get; } =
    [
        new()
        {
            Id = 1,
            UserId = 1,
            AcademicRole = "Student",
            Goals = """
                [
                  {
                    "icon": "architecture",
                    "title": "Frontend architecture",
                    "description": "Build cleaner Angular features with reusable components."
                  },
                  {
                    "icon": "security",
                    "title": "Backend fundamentals",
                    "description": "Connect SkillMatch with APIs, JWT and database persistence."
                  },
                  {
                    "icon": "storage",
                    "title": "Database practice",
                    "description": "Model requests, mentors and progress using real SQL data."
                  }
                ]
                """,
            SkillsToImprove = ["Angular", "TypeScript", "ASP.NET Core", "SQL", "UX/UI", "API"]
        }
    ];

    public List<HelpRequest> Requests { get; } =
    [
        new()
        {
            Id = 1,
            StudentUserId = 1,
            MentorProfileId = 1,
            Title = "I need help with Angular routing",
            Course = "Frontend Development",
            Skill = "Angular",
            Description = "I need help understanding protected routes and lazy loading.",
            Urgency = UrgencyLevel.Medium,
            Status = RequestStatus.Matched,
            CreatedAt = DateTime.UtcNow.AddDays(-2)
        }
    ];

    public List<Review> Reviews { get; } = [];
    public List<MentoringSession> Sessions { get; } = [];

    public int NextUserId()
    {
        userId = Math.Max(userId, Users.Count);
        userId += 1;
        return userId;
    }

    public int NextStudentProfileId()
    {
        studentProfileId = Math.Max(studentProfileId, StudentProfiles.Count);
        studentProfileId += 1;
        return studentProfileId;
    }

    public int NextMentorId()
    {
        mentorId = Math.Max(mentorId, Mentors.Count);
        mentorId += 1;
        return mentorId;
    }

    public int NextRequestId()
    {
        requestId = Math.Max(requestId, Requests.Count);
        requestId += 1;
        return requestId;
    }

    public int NextReviewId()
    {
        reviewId = Math.Max(reviewId, Reviews.Count);
        reviewId += 1;
        return reviewId;
    }

    public int NextSessionId()
    {
        sessionId = Math.Max(sessionId, Sessions.Count);
        sessionId += 1;
        return sessionId;
    }
}
