/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Abstractions;

public interface IReviewRepository
{
    Task<IReadOnlyList<Review>> ListAsync(CancellationToken cancellationToken = default);
    Task<Review?> FindByHelpRequestIdAsync(int helpRequestId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Review>> ListByMentorAsync(int mentorProfileId, CancellationToken cancellationToken = default);
    Task<Review> AddAsync(Review review, CancellationToken cancellationToken = default);
}
