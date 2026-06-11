/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace SkillMatch.Api.Controllers;

internal static class ControllerUserExtensions
{
    public static int GetCurrentUserId(this ControllerBase controller)
    {
        var userIdClaim = controller.User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? controller.User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (int.TryParse(userIdClaim, out var userId))
        {
            return userId;
        }

        var hasBearerToken = controller.Request.Headers.Authorization.Any(header =>
            header?.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) == true);

        return hasBearerToken ? 0 : 1;
    }

    public static string GetCurrentUserRole(this ControllerBase controller)
    {
        return controller.User.FindFirstValue(ClaimTypes.Role) ?? "Student";
    }
}
