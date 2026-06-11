/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.EntityFrameworkCore;
using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;
using SkillMatch.Infrastructure.Persistence;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class EfHelpRequestRepository(SkillMatchDbContext dbContext) : IHelpRequestRepository
{
    public async Task<IReadOnlyList<HelpRequest>> ListAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.HelpRequests
            .AsNoTracking()
            .OrderByDescending(request => request.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<HelpRequest>> ListByStudentAsync(
        int studentUserId,
        CancellationToken cancellationToken = default)
    {
        return await dbContext.HelpRequests
            .AsNoTracking()
            .Where(request => request.StudentUserId == studentUserId)
            .OrderByDescending(request => request.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<HelpRequest>> ListByMentorAsync(
        int mentorProfileId,
        CancellationToken cancellationToken = default)
    {
        return await dbContext.HelpRequests
            .AsNoTracking()
            .Where(request => request.MentorProfileId == mentorProfileId)
            .OrderByDescending(request => request.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<HelpRequest?> FindByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return dbContext.HelpRequests
            .FirstOrDefaultAsync(request => request.Id == id, cancellationToken);
    }

    public async Task<HelpRequest> AddAsync(HelpRequest request, CancellationToken cancellationToken = default)
    {
        dbContext.HelpRequests.Add(request);
        await dbContext.SaveChangesAsync(cancellationToken);

        return request;
    }

    public async Task<HelpRequest?> UpdateAsync(HelpRequest request, CancellationToken cancellationToken = default)
    {
        var existingRequest = await dbContext.HelpRequests
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        if (existingRequest is null)
        {
            return null;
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

        await dbContext.SaveChangesAsync(cancellationToken);

        return existingRequest;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var existingRequest = await dbContext.HelpRequests
            .FirstOrDefaultAsync(request => request.Id == id, cancellationToken);

        if (existingRequest is null)
        {
            return false;
        }

        dbContext.HelpRequests.Remove(existingRequest);
        await dbContext.SaveChangesAsync(cancellationToken);

        return true;
    }
}
