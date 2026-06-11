/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class InMemoryStudentProfileRepository(InMemoryData data) : IStudentProfileRepository
{
    public Task<StudentProfile?> FindByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return Task.FromResult(data.StudentProfiles.FirstOrDefault(profile => profile.UserId == userId));
    }

    public Task<StudentProfile> UpsertAsync(
        StudentProfile profile,
        CancellationToken cancellationToken = default)
    {
        var existingProfile = data.StudentProfiles.FirstOrDefault(currentProfile =>
            currentProfile.UserId == profile.UserId);

        if (existingProfile is null)
        {
            profile.Id = data.NextStudentProfileId();
            data.StudentProfiles.Add(profile);

            return Task.FromResult(profile);
        }

        existingProfile.AcademicRole = profile.AcademicRole;
        existingProfile.Goals = profile.Goals;
        existingProfile.SkillsToImprove = profile.SkillsToImprove;

        return Task.FromResult(existingProfile);
    }
}
