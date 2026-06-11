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
[Route("api/dashboard")]
public sealed class DashboardController(DashboardService dashboardService) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<ActionResult<DashboardSummaryDto>> GetSummary(CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        var summary = await dashboardService.GetSummaryAsync(userId, role, cancellationToken);
        return Ok(summary);
    }
}
