/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Domain.Model;

public class MentorProfile
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = string.Empty;
    public decimal Rating { get; set; }
    public int SessionsCompleted { get; set; }
    public List<string> Skills { get; set; } = [];
    public List<AvailabilitySlot> Availability { get; set; } = [];
}
