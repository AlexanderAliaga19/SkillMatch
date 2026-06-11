/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class InMemoryHelpRequestRepository(InMemoryData data) : IHelpRequestRepository
{
    public Task<IReadOnlyList<HelpRequest>> ListAsync(CancellationToken cancellationToken = default)
    {
        return Task.FromResult<IReadOnlyList<HelpRequest>>(data.Requests.OrderByDescending(request => request.CreatedAt).ToList());
    }

    public Task<IReadOnlyList<HelpRequest>> ListByStudentAsync(
        int studentUserId,
        CancellationToken cancellationToken = default)
    {
        var studentRequests = data.Requests
            .Where(request => request.StudentUserId == studentUserId)
            .OrderByDescending(request => request.CreatedAt)
            .ToList();

        return Task.FromResult<IReadOnlyList<HelpRequest>>(studentRequests);
    }

    public Task<IReadOnlyList<HelpRequest>> ListByMentorAsync(
        int mentorProfileId,
        CancellationToken cancellationToken = default)
    {
        var mentorRequests = data.Requests
            .Where(request => request.MentorProfileId == mentorProfileId)
            .OrderByDescending(request => request.CreatedAt)
            .ToList();

        return Task.FromResult<IReadOnlyList<HelpRequest>>(mentorRequests);
    }

    public Task<HelpRequest?> FindByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return Task.FromResult(data.Requests.FirstOrDefault(request => request.Id == id));
    }

    public Task<HelpRequest> AddAsync(HelpRequest request, CancellationToken cancellationToken = default)
    {
        request.Id = data.NextRequestId();
        request.CreatedAt = DateTime.UtcNow;
        data.Requests.Add(request);

        return Task.FromResult(request);
    }

    public Task<HelpRequest?> UpdateAsync(HelpRequest request, CancellationToken cancellationToken = default)
    {
        var existingRequest = data.Requests.FirstOrDefault(item => item.Id == request.Id);

        if (existingRequest is null)
        {
            return Task.FromResult<HelpRequest?>(null);
        }

        existingRequest.MentorProfileId = request.MentorProfileId;
        existingRequest.StudentUserId = request.StudentUserId;
        existingRequest.Title = request.Title;
        existingRequest.Course = request.Course;
        existingRequest.Skill = request.Skill;
        existingRequest.Description = request.Description;
        existingRequest.Urgency = request.Urgency;
        existingRequest.Status = request.Status;
        existingRequest.UpdatedAt = request.UpdatedAt ?? DateTime.UtcNow;

        return Task.FromResult<HelpRequest?>(existingRequest);
    }

    public Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var existingRequest = data.Requests.FirstOrDefault(request => request.Id == id);

        if (existingRequest is null)
        {
            return Task.FromResult(false);
        }

        data.Requests.Remove(existingRequest);

        return Task.FromResult(true);
    }
}
