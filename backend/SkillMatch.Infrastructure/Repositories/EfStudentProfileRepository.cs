/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.EntityFrameworkCore;
using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;
using SkillMatch.Infrastructure.Persistence;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class EfStudentProfileRepository(SkillMatchDbContext dbContext) : IStudentProfileRepository
{
    public Task<StudentProfile?> FindByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return dbContext.StudentProfiles
            .AsNoTracking()
            .FirstOrDefaultAsync(profile => profile.UserId == userId, cancellationToken);
    }

    public async Task<StudentProfile> UpsertAsync(
        StudentProfile profile,
        CancellationToken cancellationToken = default)
    {
        var existingProfile = await dbContext.StudentProfiles
            .FirstOrDefaultAsync(currentProfile => currentProfile.UserId == profile.UserId, cancellationToken);

        if (existingProfile is null)
        {
            dbContext.StudentProfiles.Add(profile);
            await dbContext.SaveChangesAsync(cancellationToken);

            return profile;
        }

        existingProfile.AcademicRole = profile.AcademicRole;
        existingProfile.Goals = profile.Goals;
        existingProfile.SkillsToImprove = profile.SkillsToImprove;

        await dbContext.SaveChangesAsync(cancellationToken);

        return existingProfile;
    }
}
