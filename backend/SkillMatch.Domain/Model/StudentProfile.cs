/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Domain.Model;

public class StudentProfile
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string AcademicRole { get; set; } = "Student";
    public string Goals { get; set; } = string.Empty;
    public List<string> SkillsToImprove { get; set; } = [];
}
