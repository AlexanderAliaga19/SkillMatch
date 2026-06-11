/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using System.Text.Json;
using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Dtos;
using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Services;

public sealed class ProfileService(
    IUserRepository users,
    IStudentProfileRepository profiles,
    IMentorRepository mentors)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<UserProfileDto?> GetCurrentProfileAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var user = await users.FindByIdAsync(userId, cancellationToken);

        if (user is null)
        {
            return null;
        }

        if (user.Role == UserRole.Mentor)
        {
            var mentorProfile = await mentors.FindByUserIdAsync(user.Id, cancellationToken)
                ?? await mentors.AddAsync(CreateDefaultMentorProfile(user), cancellationToken);

            return ToDto(user, mentorProfile);
        }

        var profile = await profiles.FindByUserIdAsync(user.Id, cancellationToken)
            ?? await profiles.UpsertAsync(CreateDefaultStudentProfile(user.Id), cancellationToken);

        return ToDto(user, profile);
    }

    public async Task<UserProfileDto?> UpdateCurrentProfileAsync(
        int userId,
        UpdateUserProfileDto request,
        CancellationToken cancellationToken = default)
    {
        var user = await users.FindByIdAsync(userId, cancellationToken);

        if (user is null)
        {
            return null;
        }

        user.FullName = NormalizeText(request.FullName, user.FullName);
        var savedUser = await users.UpdateAsync(user, cancellationToken);

        if (savedUser.Role == UserRole.Mentor)
        {
            var existingMentor = await mentors.FindByUserIdAsync(savedUser.Id, cancellationToken)
                ?? CreateDefaultMentorProfile(savedUser);

            existingMentor.FullName = savedUser.FullName;
            existingMentor.Title = NormalizeText(request.Role, existingMentor.Title);
            existingMentor.Skills = NormalizeSkills(request.Skills, existingMentor.Skills);
            existingMentor.Bio = NormalizeText(request.Description, existingMentor.Bio);
            existingMentor.Availability = NormalizeAvailability(request.AvailabilitySlots, existingMentor.Id);

            var savedMentor = existingMentor.Id == 0
                ? await mentors.AddAsync(existingMentor, cancellationToken)
                : await mentors.UpdateAsync(existingMentor, cancellationToken);

            return savedMentor is null ? null : ToDto(savedUser, savedMentor);
        }

        var existingProfile = await profiles.FindByUserIdAsync(user.Id, cancellationToken)
            ?? CreateDefaultStudentProfile(user.Id);

        existingProfile.AcademicRole = NormalizeText(request.Role, existingProfile.AcademicRole);
        existingProfile.SkillsToImprove = request.Skills
            .Select(skill => NormalizeText(skill, string.Empty))
            .Where(skill => !string.IsNullOrWhiteSpace(skill))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        existingProfile.Goals = JsonSerializer.Serialize(NormalizeGoals(request.Goals), JsonOptions);

        var savedProfile = await profiles.UpsertAsync(existingProfile, cancellationToken);

        return ToDto(savedUser, savedProfile);
    }

    private static StudentProfile CreateDefaultStudentProfile(int userId)
    {
        return new StudentProfile
        {
            UserId = userId,
            AcademicRole = "Student",
            Goals = JsonSerializer.Serialize(DefaultGoals(), JsonOptions),
            SkillsToImprove =
            [
                "Angular",
                "TypeScript",
                "ASP.NET Core",
                "SQL",
                "UX/UI",
                "API"
            ]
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
            Skills =
            [
                "Angular",
                "Frontend",
                "API"
            ],
            Availability = DefaultAvailability()
        };
    }

    private static UserProfileDto ToDto(User user, StudentProfile profile)
    {
        return new UserProfileDto(
            profile.Id,
            user.Id,
            user.FullName,
            BuildInitials(user.FullName),
            profile.AcademicRole,
            "Intermediate",
            "app.profile.hero.description",
            "app.profile.hero.availability",
            "app.profile.availability.modeValue",
            profile.SkillsToImprove,
            ParseGoals(profile.Goals),
            DefaultAvailabilitySlots()
        );
    }

    private static UserProfileDto ToDto(User user, MentorProfile profile)
    {
        return new UserProfileDto(
            profile.Id,
            user.Id,
            user.FullName,
            BuildInitials(user.FullName),
            profile.Title,
            profile.Rating >= 4.7m ? "Advanced" : "Intermediate",
            profile.Bio,
            "app.profile.hero.availability",
            "app.profile.availability.modeValue",
            profile.Skills,
            DefaultMentorGoals(),
            ToAvailabilityDtos(profile.Availability)
        );
    }

    private static IReadOnlyList<ProfileGoalDto> ParseGoals(string goalsJson)
    {
        if (string.IsNullOrWhiteSpace(goalsJson))
        {
            return DefaultGoals();
        }

        try
        {
            var goals = JsonSerializer.Deserialize<IReadOnlyList<ProfileGoalDto>>(goalsJson, JsonOptions);
            return goals is { Count: > 0 } ? goals : DefaultGoals();
        }
        catch (JsonException)
        {
            return DefaultGoals();
        }
    }

    private static IReadOnlyList<ProfileGoalDto> NormalizeGoals(IReadOnlyList<ProfileGoalDto> goals)
    {
        var normalizedGoals = goals
            .Where(goal => !string.IsNullOrWhiteSpace(goal.Title))
            .Select((goal, index) => new ProfileGoalDto(
                NormalizeText(goal.Icon, DefaultIcon(index)),
                NormalizeText(goal.Title, "Learning goal"),
                NormalizeText(goal.Description, "Keep improving with mentor support.")
            ))
            .ToList();

        return normalizedGoals.Count > 0 ? normalizedGoals : DefaultGoals();
    }

    private static IReadOnlyList<ProfileGoalDto> DefaultGoals()
    {
        return
        [
            new ProfileGoalDto(
                "architecture",
                "Frontend architecture",
                "Build cleaner Angular features with reusable components."
            ),
            new ProfileGoalDto(
                "security",
                "Backend fundamentals",
                "Connect SkillMatch with APIs, JWT and database persistence."
            ),
            new ProfileGoalDto(
                "storage",
                "Database practice",
                "Model requests, mentors and progress using real SQL data."
            )
        ];
    }

    private static IReadOnlyList<ProfileGoalDto> DefaultMentorGoals()
    {
        return
        [
            new ProfileGoalDto(
                "support_agent",
                "Better student context",
                "Review blockers and expected outcomes before each mentoring session."
            ),
            new ProfileGoalDto(
                "hub",
                "Skill-based matching",
                "Keep your skills updated so SkillMatch can route compatible requests."
            ),
            new ProfileGoalDto(
                "verified",
                "Reliable follow-through",
                "Move assigned requests through progress states when sessions advance."
            )
        ];
    }

    private static List<string> NormalizeSkills(IReadOnlyList<string> skills, IReadOnlyList<string> fallback)
    {
        var normalizedSkills = skills
            .Select(skill => NormalizeText(skill, string.Empty))
            .Where(skill => !string.IsNullOrWhiteSpace(skill))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        return normalizedSkills.Count > 0 ? normalizedSkills : fallback.ToList();
    }

    private static IReadOnlyList<ProfileAvailabilitySlotDto> DefaultAvailabilitySlots()
    {
        return ToAvailabilityDtos(DefaultAvailability());
    }

    private static List<AvailabilitySlot> DefaultAvailability()
    {
        return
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
        ];
    }

    private static IReadOnlyList<ProfileAvailabilitySlotDto> ToAvailabilityDtos(
        IReadOnlyList<AvailabilitySlot> availability)
    {
        var slots = availability.Count > 0 ? availability : DefaultAvailability();

        return slots
            .OrderBy(slot => slot.DayOfWeek)
            .ThenBy(slot => slot.StartTime)
            .Select(slot => new ProfileAvailabilitySlotDto(
                slot.DayOfWeek.ToString(),
                slot.StartTime.ToString("HH:mm"),
                slot.EndTime.ToString("HH:mm")
            ))
            .ToList();
    }

    private static List<AvailabilitySlot> NormalizeAvailability(
        IReadOnlyList<ProfileAvailabilitySlotDto> availabilitySlots,
        int mentorProfileId)
    {
        var normalizedSlots = availabilitySlots
            .Select(slot => ToAvailabilitySlot(slot, mentorProfileId))
            .Where(slot => slot is not null)
            .Cast<AvailabilitySlot>()
            .ToList();

        return normalizedSlots.Count > 0 ? normalizedSlots : DefaultAvailability();
    }

    private static AvailabilitySlot? ToAvailabilitySlot(
        ProfileAvailabilitySlotDto slot,
        int mentorProfileId)
    {
        if (!Enum.TryParse<DayOfWeek>(slot.Day, ignoreCase: true, out var dayOfWeek)
            || !TimeOnly.TryParse(slot.StartTime, out var startTime)
            || !TimeOnly.TryParse(slot.EndTime, out var endTime)
            || endTime <= startTime)
        {
            return null;
        }

        return new AvailabilitySlot
        {
            MentorProfileId = mentorProfileId,
            DayOfWeek = dayOfWeek,
            StartTime = startTime,
            EndTime = endTime
        };
    }

    private static string BuildInitials(string fullName)
    {
        var initials = string.Join(
            string.Empty,
            fullName
                .Trim()
                .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                .Take(2)
                .Select(namePart => char.ToUpperInvariant(namePart[0]))
        );

        return string.IsNullOrWhiteSpace(initials) ? "SM" : initials;
    }

    private static string DefaultIcon(int index)
    {
        var icons = new[] { "architecture", "security", "storage", "auto_awesome" };
        return icons[index % icons.Length];
    }

    private static string NormalizeText(string value, string fallback)
    {
        var normalizedValue = value.Trim();
        return string.IsNullOrWhiteSpace(normalizedValue) ? fallback : normalizedValue;
    }
}
