/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Domain.Model;

public class MentoringSession
{
    public int Id { get; set; }
    public int HelpRequestId { get; set; }
    public int MentorProfileId { get; set; }
    public int StudentUserId { get; set; }
    public DateTime ScheduledAt { get; set; }
    public int DurationMinutes { get; set; } = 60;
    public string MeetingLink { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public MentoringSessionStatus Status { get; set; } = MentoringSessionStatus.Scheduled;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
