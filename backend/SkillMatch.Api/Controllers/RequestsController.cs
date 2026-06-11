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
[Route("api/requests")]
public sealed class RequestsController(
    RequestService requestService,
    ReviewService reviewService,
    SessionService sessionService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<HelpRequestDto>>> List(CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        var requests = await requestService.ListForUserAsync(userId, role, cancellationToken);
        return Ok(requests);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<HelpRequestDto>> FindById(int id, CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        var request = await requestService.FindByIdAsync(id, userId, role, cancellationToken);
        return request is null ? NotFound() : Ok(request);
    }

    [HttpPost]
    public async Task<ActionResult<HelpRequestDto>> Create(
        [FromBody] CreateHelpRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsStudent(role))
        {
            return Forbid();
        }

        try
        {
            var createdRequest = await requestService.CreateAsync(userId, request, cancellationToken);
            return CreatedAtAction(nameof(FindById), new { id = createdRequest.Id }, createdRequest);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<HelpRequestDto>> Update(
        int id,
        [FromBody] UpdateHelpRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsStudent(role))
        {
            return Forbid();
        }

        try
        {
            var updatedRequest = await requestService.UpdateAsync(id, userId, request, cancellationToken);
            return updatedRequest is null ? NotFound() : Ok(updatedRequest);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsStudent(role))
        {
            return Forbid();
        }

        try
        {
            var deleted = await requestService.DeleteAsync(id, userId, cancellationToken);
            return deleted ? NoContent() : NotFound();
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("{id:int}/assign-mentor")]
    public async Task<ActionResult<HelpRequestDto>> AssignMentor(int id, CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsStudent(role))
        {
            return Forbid();
        }

        try
        {
            var request = await requestService.AssignMentorAsync(id, userId, cancellationToken);
            return request is null ? NotFound() : Ok(request);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("{id:int}/mark-in-progress")]
    public async Task<ActionResult<HelpRequestDto>> MarkInProgress(int id, CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsMentor(role))
        {
            return Forbid();
        }

        try
        {
            var request = await requestService.MarkInProgressAsync(id, userId, role, cancellationToken);
            return request is null ? NotFound() : Ok(request);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("{id:int}/complete")]
    public async Task<ActionResult<HelpRequestDto>> Complete(int id, CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsMentor(role))
        {
            return Forbid();
        }

        try
        {
            var request = await requestService.CompleteAsync(id, userId, role, cancellationToken);
            return request is null ? NotFound() : Ok(request);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("{id:int}/review")]
    public async Task<ActionResult<HelpRequestDto>> Review(
        int id,
        [FromBody] CreateReviewDto review,
        CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsStudent(role))
        {
            return Forbid();
        }

        try
        {
            var request = await reviewService.SubmitAsync(id, userId, review, cancellationToken);
            return request is null ? NotFound() : Ok(request);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("{id:int}/session")]
    public async Task<ActionResult<HelpRequestDto>> ScheduleSession(
        int id,
        [FromBody] ScheduleMentoringSessionDto session,
        CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsStudent(role))
        {
            return Forbid();
        }

        try
        {
            var request = await sessionService.ScheduleAsync(id, userId, session, cancellationToken);
            return request is null ? NotFound() : Ok(request);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("{id:int}/session")]
    public Task<ActionResult<HelpRequestDto>> UpdateSession(
        int id,
        [FromBody] ScheduleMentoringSessionDto session,
        CancellationToken cancellationToken)
    {
        return ScheduleSession(id, session, cancellationToken);
    }

    [HttpPost("{id:int}/session/cancel")]
    public async Task<ActionResult<HelpRequestDto>> CancelSession(int id, CancellationToken cancellationToken)
    {
        var userId = this.GetCurrentUserId();
        var role = this.GetCurrentUserRole();

        if (userId <= 0)
        {
            return Unauthorized();
        }

        if (!IsStudent(role))
        {
            return Forbid();
        }

        try
        {
            var request = await sessionService.CancelAsync(id, userId, cancellationToken);
            return request is null ? NotFound() : Ok(request);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    private static bool IsStudent(string role)
    {
        return string.Equals(role, "Student", StringComparison.OrdinalIgnoreCase);
    }

    private static bool IsMentor(string role)
    {
        return string.Equals(role, "Mentor", StringComparison.OrdinalIgnoreCase);
    }
}
