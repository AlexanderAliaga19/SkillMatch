/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.EntityFrameworkCore;
using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Persistence;

public sealed class SkillMatchDbInitializer(
    SkillMatchDbContext dbContext,
    IPasswordHasher passwordHasher)
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        await dbContext.Database.EnsureCreatedAsync(cancellationToken);
        await EnsureUserStatusColumnAsync(cancellationToken);
        await EnsureAvailabilitySlotsTableAsync(cancellationToken);
        await EnsureReviewsTableAsync(cancellationToken);
        await EnsureMentoringSessionsTableAsync(cancellationToken);

        await EnsureDemoUsersAsync(cancellationToken);

        if (!await dbContext.MentorProfiles.AnyAsync(cancellationToken))
        {
            dbContext.MentorProfiles.AddRange(
                new MentorProfile
                {
                    UserId = 101,
                    FullName = "Camila Torres",
                    Title = "Angular Mentor",
                    Bio = "Frontend mentor focused on Angular, TypeScript and UI architecture.",
                    AvatarUrl = "",
                    Rating = 4.9m,
                    SessionsCompleted = 48,
                    Skills = ["Angular", "Frontend", "TypeScript", "RxJS"]
                },
                new MentorProfile
                {
                    UserId = 102,
                    FullName = "Mateo Rivera",
                    Title = "ASP.NET Core Mentor",
                    Bio = "Backend mentor for APIs, C#, JWT and clean architecture.",
                    AvatarUrl = "",
                    Rating = 4.8m,
                    SessionsCompleted = 42,
                    Skills = ["ASP.NET Core", "Backend", "API", "C#", "JWT"]
                },
                new MentorProfile
                {
                    UserId = 103,
                    FullName = "Lucía Mendoza",
                    Title = "Database Mentor",
                    Bio = "Database mentor for SQL, queries, modeling and MongoDB basics.",
                    AvatarUrl = "",
                    Rating = 4.7m,
                    SessionsCompleted = 37,
                    Skills = ["SQL", "Database", "MongoDB", "Query"]
                },
                new MentorProfile
                {
                    UserId = 104,
                    FullName = "Diego Salazar",
                    Title = "UX/UI Mentor",
                    Bio = "Design mentor for Figma, wireframes, UX flows and interface polish.",
                    AvatarUrl = "",
                    Rating = 4.8m,
                    SessionsCompleted = 33,
                    Skills = ["UX", "UI", "Figma", "Wireframe", "Design"]
                }
            );
        }

        await dbContext.SaveChangesAsync(cancellationToken);
        await EnsureDemoMentorProfileAsync(cancellationToken);
        await RepairSeedTextAsync(cancellationToken);

        var student = await dbContext.Users
            .AsNoTracking()
            .FirstAsync(user => user.Email == "student@skillmatch.com", cancellationToken);

        if (!await dbContext.StudentProfiles.AnyAsync(profile => profile.UserId == student.Id, cancellationToken))
        {
            dbContext.StudentProfiles.Add(new StudentProfile
            {
                UserId = student.Id,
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
            });

            await dbContext.SaveChangesAsync(cancellationToken);
        }

        if (!await dbContext.HelpRequests.AnyAsync(cancellationToken))
        {
            var demoStudent = await dbContext.Users
                .AsNoTracking()
                .FirstAsync(user => user.Email == "student@skillmatch.com", cancellationToken);
            var camila = await dbContext.MentorProfiles
                .AsNoTracking()
                .FirstAsync(mentor => mentor.FullName == "Camila Torres", cancellationToken);

            dbContext.HelpRequests.Add(new HelpRequest
            {
                StudentUserId = demoStudent.Id,
                MentorProfileId = camila.Id,
                Title = "I need help with Angular routing",
                Course = "Frontend Development",
                Skill = "Angular",
                Description = "I need help understanding protected routes and lazy loading.",
                Urgency = UrgencyLevel.Medium,
                Status = RequestStatus.Matched,
                CreatedAt = DateTime.UtcNow.AddDays(-2)
            });

            await dbContext.SaveChangesAsync(cancellationToken);
        }

        if (!await dbContext.AvailabilitySlots.AnyAsync(cancellationToken))
        {
            var mentors = await dbContext.MentorProfiles.ToListAsync(cancellationToken);

            foreach (var mentor in mentors)
            {
                mentor.Availability =
                [
                    new AvailabilitySlot
                    {
                        MentorProfileId = mentor.Id,
                        DayOfWeek = DayOfWeek.Monday,
                        StartTime = new TimeOnly(19, 0),
                        EndTime = new TimeOnly(22, 0)
                    },
                    new AvailabilitySlot
                    {
                        MentorProfileId = mentor.Id,
                        DayOfWeek = DayOfWeek.Saturday,
                        StartTime = new TimeOnly(10, 0),
                        EndTime = new TimeOnly(13, 0)
                    }
                ];
            }

            await dbContext.SaveChangesAsync(cancellationToken);
        }
    }

    private async Task EnsureUserStatusColumnAsync(CancellationToken cancellationToken)
    {
        if (!dbContext.Database.IsRelational())
        {
            return;
        }

        var existingColumnCount = await dbContext.Database
            .SqlQueryRaw<int>(
                """
                SELECT COUNT(*) AS `Value`
                FROM information_schema.columns
                WHERE table_schema = DATABASE()
                  AND table_name = 'Users'
                  AND column_name = 'IsSuspended'
                """
            )
            .SingleAsync(cancellationToken);

        if (existingColumnCount > 0)
        {
            return;
        }

        await dbContext.Database.ExecuteSqlRawAsync(
            "ALTER TABLE `Users` ADD COLUMN `IsSuspended` tinyint(1) NOT NULL DEFAULT 0;",
            cancellationToken
        );
    }

    private async Task EnsureAvailabilitySlotsTableAsync(CancellationToken cancellationToken)
    {
        if (!dbContext.Database.IsRelational())
        {
            return;
        }

        await dbContext.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS `AvailabilitySlots` (
              `Id` int NOT NULL AUTO_INCREMENT,
              `MentorProfileId` int NOT NULL,
              `DayOfWeek` int NOT NULL,
              `StartTime` time(6) NOT NULL,
              `EndTime` time(6) NOT NULL,
              PRIMARY KEY (`Id`),
              CONSTRAINT `FK_AvailabilitySlots_MentorProfiles_MentorProfileId`
                FOREIGN KEY (`MentorProfileId`) REFERENCES `MentorProfiles` (`Id`) ON DELETE CASCADE
            );
            """,
            cancellationToken
        );
    }

    private async Task EnsureReviewsTableAsync(CancellationToken cancellationToken)
    {
        if (!dbContext.Database.IsRelational())
        {
            return;
        }

        await dbContext.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS `Reviews` (
              `Id` int NOT NULL AUTO_INCREMENT,
              `HelpRequestId` int NOT NULL,
              `MentorProfileId` int NOT NULL,
              `StudentUserId` int NOT NULL,
              `Rating` int NOT NULL,
              `Comment` longtext NOT NULL,
              `CreatedAt` datetime(6) NOT NULL,
              PRIMARY KEY (`Id`),
              UNIQUE KEY `IX_Reviews_HelpRequestId` (`HelpRequestId`)
            );
            """,
            cancellationToken
        );
    }

    private async Task EnsureMentoringSessionsTableAsync(CancellationToken cancellationToken)
    {
        if (!dbContext.Database.IsRelational())
        {
            return;
        }

        await dbContext.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS `MentoringSessions` (
              `Id` int NOT NULL AUTO_INCREMENT,
              `HelpRequestId` int NOT NULL,
              `MentorProfileId` int NOT NULL,
              `StudentUserId` int NOT NULL,
              `ScheduledAt` datetime(6) NOT NULL,
              `DurationMinutes` int NOT NULL,
              `MeetingLink` longtext NOT NULL,
              `Notes` longtext NOT NULL,
              `Status` int NOT NULL,
              `CreatedAt` datetime(6) NOT NULL,
              `UpdatedAt` datetime(6) NULL,
              PRIMARY KEY (`Id`),
              UNIQUE KEY `IX_MentoringSessions_HelpRequestId` (`HelpRequestId`)
            );
            """,
            cancellationToken
        );
    }

    private async Task EnsureDemoUsersAsync(CancellationToken cancellationToken)
    {
        await EnsureUserAsync(
            "SkillMatch Student",
            "student@skillmatch.com",
            "student123",
            UserRole.Student,
            cancellationToken);

        await EnsureUserAsync(
            "SkillMatch Mentor Demo",
            "mentor@skillmatch.com",
            "mentor123",
            UserRole.Mentor,
            cancellationToken);

        await EnsureUserAsync(
            "SkillMatch Admin",
            "admin@skillmatch.com",
            "admin123",
            UserRole.Admin,
            cancellationToken);

        await dbContext.SaveChangesAsync(cancellationToken);
    }

    private async Task EnsureUserAsync(
        string fullName,
        string email,
        string password,
        UserRole role,
        CancellationToken cancellationToken)
    {
        if (await dbContext.Users.AnyAsync(user => user.Email == email, cancellationToken))
        {
            return;
        }

        dbContext.Users.Add(new User
        {
            FullName = fullName,
            Email = email,
            PasswordHash = passwordHasher.Hash(password),
            Role = role
        });
    }

    private async Task EnsureDemoMentorProfileAsync(CancellationToken cancellationToken)
    {
        var mentorUser = await dbContext.Users
            .AsNoTracking()
            .FirstAsync(user => user.Email == "mentor@skillmatch.com", cancellationToken);

        if (await dbContext.MentorProfiles.AnyAsync(mentor => mentor.UserId == mentorUser.Id, cancellationToken))
        {
            return;
        }

        dbContext.MentorProfiles.Add(new MentorProfile
        {
            UserId = mentorUser.Id,
            FullName = mentorUser.FullName,
            Title = "SkillMatch Mentor",
            Bio = "Demo mentor profile for testing mentor requests, availability and sessions.",
            AvatarUrl = string.Empty,
            Rating = 4.6m,
            SessionsCompleted = 12,
            Skills = ["Angular", "TypeScript", "ASP.NET Core", "API"],
            Availability =
            [
                new AvailabilitySlot
                {
                    DayOfWeek = DayOfWeek.Tuesday,
                    StartTime = new TimeOnly(18, 0),
                    EndTime = new TimeOnly(21, 0)
                },
                new AvailabilitySlot
                {
                    DayOfWeek = DayOfWeek.Thursday,
                    StartTime = new TimeOnly(19, 0),
                    EndTime = new TimeOnly(22, 0)
                }
            ]
        });

        await dbContext.SaveChangesAsync(cancellationToken);
    }

    private async Task RepairSeedTextAsync(CancellationToken cancellationToken)
    {
        var lucia = await dbContext.MentorProfiles
            .FirstOrDefaultAsync(
                mentor => mentor.FullName.Contains("Luc") && mentor.FullName.EndsWith("Mendoza"),
                cancellationToken);

        if (lucia is null)
        {
            return;
        }

        lucia.FullName = "Lucía Mendoza";
        await dbContext.SaveChangesAsync(cancellationToken);
    }
}
