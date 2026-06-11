/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Repositories;

internal sealed class InMemoryReviewRepository(InMemoryData data) : IReviewRepository
{
    public Task<IReadOnlyList<Review>> ListAsync(CancellationToken cancellationToken = default)
    {
        var reviews = data.Reviews
            .OrderByDescending(review => review.CreatedAt)
            .ToList();

        return Task.FromResult<IReadOnlyList<Review>>(reviews);
    }

    public Task<Review?> FindByHelpRequestIdAsync(int helpRequestId, CancellationToken cancellationToken = default)
    {
        return Task.FromResult(data.Reviews.FirstOrDefault(review => review.HelpRequestId == helpRequestId));
    }

    public Task<IReadOnlyList<Review>> ListByMentorAsync(
        int mentorProfileId,
        CancellationToken cancellationToken = default)
    {
        var mentorReviews = data.Reviews
            .Where(review => review.MentorProfileId == mentorProfileId)
            .OrderByDescending(review => review.CreatedAt)
            .ToList();

        return Task.FromResult<IReadOnlyList<Review>>(mentorReviews);
    }

    public Task<Review> AddAsync(Review review, CancellationToken cancellationToken = default)
    {
        review.Id = data.NextReviewId();
        review.CreatedAt = DateTime.UtcNow;
        data.Reviews.Add(review);

        return Task.FromResult(review);
    }
}
