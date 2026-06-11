/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.EntityFrameworkCore;
using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;
using SkillMatch.Infrastructure.Persistence;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class EfMentorRepository(SkillMatchDbContext dbContext) : IMentorRepository
{
    public async Task<IReadOnlyList<MentorProfile>> ListAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.MentorProfiles
            .AsNoTracking()
            .Include(mentor => mentor.Availability)
            .OrderByDescending(mentor => mentor.Rating)
            .ThenByDescending(mentor => mentor.SessionsCompleted)
            .ToListAsync(cancellationToken);
    }

    public Task<MentorProfile?> FindByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return dbContext.MentorProfiles
            .Include(mentor => mentor.Availability)
            .AsNoTracking()
            .FirstOrDefaultAsync(mentor => mentor.Id == id, cancellationToken);
    }

    public Task<MentorProfile?> FindByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return dbContext.MentorProfiles
            .Include(mentor => mentor.Availability)
            .AsNoTracking()
            .FirstOrDefaultAsync(mentor => mentor.UserId == userId, cancellationToken);
    }

    public async Task<MentorProfile?> FindBestMatchAsync(string skill, CancellationToken cancellationToken = default)
    {
        var normalizedSkill = skill.Trim().ToLowerInvariant();
        var mentors = await dbContext.MentorProfiles
            .Include(mentor => mentor.Availability)
            .AsNoTracking()
            .ToListAsync(cancellationToken);

        return mentors
            .OrderByDescending(mentor => GetSkillMatchScore(normalizedSkill, mentor))
            .ThenByDescending(mentor => mentor.Rating)
            .FirstOrDefault();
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

    public async Task<MentorProfile> AddAsync(MentorProfile mentor, CancellationToken cancellationToken = default)
    {
        dbContext.MentorProfiles.Add(mentor);
        await dbContext.SaveChangesAsync(cancellationToken);

        return mentor;
    }

    public async Task<MentorProfile?> UpdateAsync(MentorProfile mentor, CancellationToken cancellationToken = default)
    {
        var existingMentor = await dbContext.MentorProfiles
            .Include(item => item.Availability)
            .FirstOrDefaultAsync(item => item.Id == mentor.Id, cancellationToken);

        if (existingMentor is null)
        {
            return null;
        }

        existingMentor.UserId = mentor.UserId;
        existingMentor.FullName = mentor.FullName;
        existingMentor.Title = mentor.Title;
        existingMentor.Bio = mentor.Bio;
        existingMentor.AvatarUrl = mentor.AvatarUrl;
        existingMentor.Rating = mentor.Rating;
        existingMentor.SessionsCompleted = mentor.SessionsCompleted;
        existingMentor.Skills = mentor.Skills;

        dbContext.AvailabilitySlots.RemoveRange(existingMentor.Availability);
        existingMentor.Availability = mentor.Availability
            .Select(slot => new AvailabilitySlot
            {
                MentorProfileId = existingMentor.Id,
                DayOfWeek = slot.DayOfWeek,
                StartTime = slot.StartTime,
                EndTime = slot.EndTime
            })
            .ToList();

        await dbContext.SaveChangesAsync(cancellationToken);

        return existingMentor;
    }
}
