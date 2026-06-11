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
[Authorize(Roles = "Admin")]
[Route("api/admin")]
public sealed class AdminController(AdminService adminService) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<ActionResult<AdminDashboardDto>> GetSummary(CancellationToken cancellationToken)
    {
        return Ok(await adminService.GetDashboardAsync(cancellationToken));
    }

    [HttpPost("users/{id:int}/suspend")]
    public async Task<ActionResult<AdminDashboardDto>> SuspendUser(int id, CancellationToken cancellationToken)
    {
        return await RunAdminActionAsync(() =>
            adminService.SetUserSuspensionAsync(id, true, this.GetCurrentUserId(), cancellationToken));
    }

    [HttpPost("users/{id:int}/activate")]
    public async Task<ActionResult<AdminDashboardDto>> ActivateUser(int id, CancellationToken cancellationToken)
    {
        return await RunAdminActionAsync(() =>
            adminService.SetUserSuspensionAsync(id, false, this.GetCurrentUserId(), cancellationToken));
    }

    [HttpPut("users/{id:int}/role")]
    public async Task<ActionResult<AdminDashboardDto>> ChangeUserRole(
        int id,
        [FromBody] AdminChangeUserRoleDto request,
        CancellationToken cancellationToken)
    {
        return await RunAdminActionAsync(() =>
            adminService.ChangeUserRoleAsync(id, request.Role, this.GetCurrentUserId(), cancellationToken));
    }

    [HttpDelete("requests/{id:int}")]
    public async Task<ActionResult<AdminDashboardDto>> DeleteRequest(int id, CancellationToken cancellationToken)
    {
        return await RunAdminActionAsync(() =>
            adminService.DeleteRequestAsync(id, cancellationToken));
    }

    private static async Task<ActionResult<AdminDashboardDto>> RunAdminActionAsync(
        Func<Task<AdminDashboardDto>> action)
    {
        try
        {
            return await action();
        }
        catch (InvalidOperationException exception)
        {
            return new BadRequestObjectResult(new { message = exception.Message });
        }
    }
}
