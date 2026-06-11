/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Application.Dtos;

public sealed record ProfileGoalDto(
    string Icon,
    string Title,
    string Description
);

public sealed record ProfileAvailabilitySlotDto(
    string Day,
    string StartTime,
    string EndTime
);

public sealed record UserProfileDto(
    int Id,
    int UserId,
    string FullName,
    string Initials,
    string Role,
    string Level,
    string DescriptionKey,
    string AvailabilityKey,
    string AvailabilityModeKey,
    IReadOnlyList<string> Skills,
    IReadOnlyList<ProfileGoalDto> Goals,
    IReadOnlyList<ProfileAvailabilitySlotDto> AvailabilitySlots
);

public sealed record UpdateUserProfileDto(
    string FullName,
    string Role,
    string Description,
    IReadOnlyList<string> Skills,
    IReadOnlyList<ProfileGoalDto> Goals,
    IReadOnlyList<ProfileAvailabilitySlotDto> AvailabilitySlots
);
