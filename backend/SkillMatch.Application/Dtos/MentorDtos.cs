/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Application.Dtos;

public sealed record MentorDto(
    int Id,
    int UserId,
    string FullName,
    string Title,
    string Bio,
    string AvatarUrl,
    decimal Rating,
    int SessionsCompleted,
    IReadOnlyList<string> Skills,
    IReadOnlyList<ProfileAvailabilitySlotDto> AvailabilitySlots
);
