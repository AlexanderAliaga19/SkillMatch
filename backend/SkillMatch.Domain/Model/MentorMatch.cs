/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Domain.Model;

public class MentorMatch
{
    public int Id { get; set; }
    public int HelpRequestId { get; set; }
    public int MentorProfileId { get; set; }
    public int MatchScore { get; set; }
    public string Reason { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
