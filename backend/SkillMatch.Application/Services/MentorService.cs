/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Mappers;

namespace SkillMatch.Application.Services;

public sealed class MentorService(IMentorRepository mentors)
{
    public async Task<IReadOnlyList<MentorDto>> ListAsync(CancellationToken cancellationToken = default)
    {
        var mentorProfiles = await mentors.ListAsync(cancellationToken);
        return mentorProfiles.Select(SkillMatchMapper.ToDto).ToList();
    }

    public async Task<MentorDto?> FindByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var mentor = await mentors.FindByIdAsync(id, cancellationToken);
        return mentor is null ? null : SkillMatchMapper.ToDto(mentor);
    }
}
