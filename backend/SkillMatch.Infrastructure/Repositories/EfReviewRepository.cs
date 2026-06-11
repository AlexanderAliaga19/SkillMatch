/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.EntityFrameworkCore;
using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;
using SkillMatch.Infrastructure.Persistence;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class EfReviewRepository(SkillMatchDbContext dbContext) : IReviewRepository
{
    public async Task<IReadOnlyList<Review>> ListAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.Reviews
            .AsNoTracking()
            .OrderByDescending(review => review.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<Review?> FindByHelpRequestIdAsync(int helpRequestId, CancellationToken cancellationToken = default)
    {
        return dbContext.Reviews
            .AsNoTracking()
            .FirstOrDefaultAsync(review => review.HelpRequestId == helpRequestId, cancellationToken);
    }

    public async Task<IReadOnlyList<Review>> ListByMentorAsync(
        int mentorProfileId,
        CancellationToken cancellationToken = default)
    {
        return await dbContext.Reviews
            .AsNoTracking()
            .Where(review => review.MentorProfileId == mentorProfileId)
            .OrderByDescending(review => review.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<Review> AddAsync(Review review, CancellationToken cancellationToken = default)
    {
        dbContext.Reviews.Add(review);
        await dbContext.SaveChangesAsync(cancellationToken);

        return review;
    }
}
