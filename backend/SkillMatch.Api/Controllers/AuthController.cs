/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Services;

namespace SkillMatch.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(AuthService authService) : ControllerBase
{
    [HttpPost("sign-in")]
    public async Task<ActionResult<AuthResponseDto>> SignIn(
        [FromBody] SignInRequestDto request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { message = "Email and password are required." });
        }

        var response = await authService.SignInAsync(request, cancellationToken);
        return response is null
            ? Unauthorized(new { message = "Invalid email or password." })
            : Ok(response);
    }

    [HttpPost("sign-up")]
    public async Task<ActionResult<AuthResponseDto>> SignUp(
        [FromBody] SignUpRequestDto request,
        CancellationToken cancellationToken)
    {
        if (!IsValidSignUpRequest(request, out var validationMessage))
        {
            return BadRequest(new { message = validationMessage });
        }

        var response = await authService.SignUpAsync(request, cancellationToken);
        return response is null ? Conflict(new { message = "Email is already registered." }) : Ok(response);
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<AuthenticatedUserDto>> Me(CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        var user = await authService.GetCurrentUserAsync(userId, cancellationToken);
        return user is null ? Unauthorized() : Ok(user);
    }

    private static bool IsValidSignUpRequest(SignUpRequestDto request, out string message)
    {
        if (string.IsNullOrWhiteSpace(request.FullName) || request.FullName.Trim().Length < 3)
        {
            message = "Full name must contain at least 3 characters.";
            return false;
        }

        if (string.IsNullOrWhiteSpace(request.Email) || !new EmailAddressAttribute().IsValid(request.Email))
        {
            message = "A valid email address is required.";
            return false;
        }

        if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
        {
            message = "Password must contain at least 6 characters.";
            return false;
        }

        message = string.Empty;
        return true;
    }
}
