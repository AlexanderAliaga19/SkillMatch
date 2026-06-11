/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.AspNetCore.Mvc;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Services;

namespace SkillMatch.Api.Controllers;

[ApiController]
[Route("api/mentors")]
public sealed class MentorsController(MentorService mentorService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<MentorDto>>> List(CancellationToken cancellationToken)
    {
        var mentors = await mentorService.ListAsync(cancellationToken);
        return Ok(mentors);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MentorDto>> FindById(int id, CancellationToken cancellationToken)
    {
        var mentor = await mentorService.FindByIdAsync(id, cancellationToken);
        return mentor is null ? NotFound() : Ok(mentor);
    }
}
