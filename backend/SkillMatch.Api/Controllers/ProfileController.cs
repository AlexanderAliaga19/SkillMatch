/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Services;

namespace SkillMatch.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/profile")]
public sealed class ProfileController(ProfileService profileService) : ControllerBase
{
    [HttpGet("me")]
    public async Task<ActionResult<UserProfileDto>> GetCurrentProfile(CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        var profile = await profileService.GetCurrentProfileAsync(userId, cancellationToken);
        return profile is null ? NotFound() : Ok(profile);
    }

    [HttpPut("me")]
    public async Task<ActionResult<UserProfileDto>> UpdateCurrentProfile(
        [FromBody] UpdateUserProfileDto request,
        CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        var profile = await profileService.UpdateCurrentProfileAsync(
            userId,
            request,
            cancellationToken
        );

        return profile is null ? NotFound() : Ok(profile);
    }
}
