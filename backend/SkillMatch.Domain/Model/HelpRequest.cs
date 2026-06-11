/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Domain.Model;

public class HelpRequest
{
    public int Id { get; set; }
    public int StudentUserId { get; set; }
    public int? MentorProfileId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Course { get; set; } = string.Empty;
    public string Skill { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public UrgencyLevel Urgency { get; set; } = UrgencyLevel.Medium;
    public RequestStatus Status { get; set; } = RequestStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
