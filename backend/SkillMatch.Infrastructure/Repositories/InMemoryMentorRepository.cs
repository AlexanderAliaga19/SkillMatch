/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class InMemoryMentorRepository(InMemoryData data) : IMentorRepository
{
    public Task<IReadOnlyList<MentorProfile>> ListAsync(CancellationToken cancellationToken = default)
    {
        return Task.FromResult<IReadOnlyList<MentorProfile>>(data.Mentors);
    }

    public Task<MentorProfile?> FindByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return Task.FromResult(data.Mentors.FirstOrDefault(mentor => mentor.Id == id));
    }

    public Task<MentorProfile?> FindByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return Task.FromResult(data.Mentors.FirstOrDefault(mentor => mentor.UserId == userId));
    }

    public Task<MentorProfile?> FindBestMatchAsync(string skill, CancellationToken cancellationToken = default)
    {
        var normalizedSkill = skill.Trim().ToLowerInvariant();
        var mentor = data.Mentors
            .OrderByDescending(mentor => GetSkillMatchScore(normalizedSkill, mentor))
            .ThenByDescending(mentor => mentor.Rating)
            .FirstOrDefault();

        return Task.FromResult(mentor);
    }

    private static int GetSkillMatchScore(string normalizedSkill, MentorProfile mentor)
    {
        var mentorSkills = mentor.Skills
            .Select(skill => skill.Trim().ToLowerInvariant())
            .Where(skill => !string.IsNullOrWhiteSpace(skill))
            .ToList();

        if (mentorSkills.Any(mentorSkill =>
            normalizedSkill.Contains(mentorSkill) ||
            mentorSkill.Contains(normalizedSkill)))
        {
            return 3;
        }

        if (IsFrontendSkill(normalizedSkill) && mentorSkills.Any(IsFrontendSkill))
        {
            return 2;
        }

        if (IsBackendSkill(normalizedSkill) && mentorSkills.Any(IsBackendSkill))
        {
            return 2;
        }

        if (IsDatabaseSkill(normalizedSkill) && mentorSkills.Any(IsDatabaseSkill))
        {
            return 2;
        }

        if (IsDesignSkill(normalizedSkill) && mentorSkills.Any(IsDesignSkill))
        {
            return 2;
        }

        return 0;
    }

    private static bool IsFrontendSkill(string skill)
    {
        return skill.Contains("angular")
            || skill.Contains("react")
            || skill.Contains("vue")
            || skill.Contains("svelte")
            || skill.Contains("next")
            || skill.Contains("nuxt")
            || skill.Contains("frontend")
            || skill.Contains("typescript")
            || skill.Contains("javascript")
            || skill.Contains("rxjs")
            || skill.Contains("tailwind")
            || skill.Contains("bootstrap")
            || skill.Contains("html")
            || skill.Contains("css")
            || skill.Contains("scss")
            || skill.Contains("vite")
            || skill.Contains("testing");
    }

    private static bool IsBackendSkill(string skill)
    {
        return skill.Contains("asp.net")
            || skill.Contains("backend")
            || skill.Contains("api")
            || skill.Contains("rest")
            || skill.Contains("c#")
            || skill.Contains("entity framework")
            || skill.Contains("jwt")
            || skill.Contains("java")
            || skill.Contains("spring")
            || skill.Contains("node")
            || skill.Contains("express")
            || skill.Contains("nestjs")
            || skill.Contains("python")
            || skill.Contains("django")
            || skill.Contains("fastapi")
            || skill.Contains("php")
            || skill.Contains("laravel")
            || skill.Contains("go")
            || skill.Contains("docker")
            || skill.Contains("clean architecture")
            || skill.Contains("microservice");
    }

    private static bool IsDatabaseSkill(string skill)
    {
        return skill.Contains("sql")
            || skill.Contains("database")
            || skill.Contains("mysql")
            || skill.Contains("postgres")
            || skill.Contains("mongo")
            || skill.Contains("query");
    }

    private static bool IsDesignSkill(string skill)
    {
        return skill.Contains("ux")
            || skill.Contains("ui")
            || skill.Contains("figma")
            || skill.Contains("wireframe")
            || skill.Contains("design");
    }

    public Task<MentorProfile> AddAsync(MentorProfile mentor, CancellationToken cancellationToken = default)
    {
        mentor.Id = data.NextMentorId();
        data.Mentors.Add(mentor);

        return Task.FromResult(mentor);
    }

    public Task<MentorProfile?> UpdateAsync(MentorProfile mentor, CancellationToken cancellationToken = default)
    {
        var existingMentor = data.Mentors.FirstOrDefault(item => item.Id == mentor.Id);

        if (existingMentor is null)
        {
            return Task.FromResult<MentorProfile?>(null);
        }

        existingMentor.UserId = mentor.UserId;
        existingMentor.FullName = mentor.FullName;
        existingMentor.Title = mentor.Title;
        existingMentor.Bio = mentor.Bio;
        existingMentor.AvatarUrl = mentor.AvatarUrl;
        existingMentor.Rating = mentor.Rating;
        existingMentor.SessionsCompleted = mentor.SessionsCompleted;
        existingMentor.Skills = mentor.Skills;
        existingMentor.Availability = mentor.Availability
            .Select(slot => new AvailabilitySlot
            {
                Id = slot.Id,
                MentorProfileId = existingMentor.Id,
                DayOfWeek = slot.DayOfWeek,
                StartTime = slot.StartTime,
                EndTime = slot.EndTime
            })
            .ToList();

        return Task.FromResult<MentorProfile?>(existingMentor);
    }
}
