/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Mappers;
using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Services;

public sealed class ReviewService(
    IHelpRequestRepository requests,
    IMentorRepository mentors,
    IUserRepository users,
    IReviewRepository reviews,
    IMentoringSessionRepository sessions)
{
    public async Task<HelpRequestDto?> SubmitAsync(
        int helpRequestId,
        int studentUserId,
        CreateReviewDto review,
        CancellationToken cancellationToken = default)
    {
        var request = await requests.FindByIdAsync(helpRequestId, cancellationToken);

        if (request is null || request.StudentUserId != studentUserId)
        {
            return null;
        }

        if (request.Status != RequestStatus.Completed || !request.MentorProfileId.HasValue)
        {
            throw new InvalidOperationException("Only completed requests with an assigned mentor can be reviewed.");
        }

        if (review.Rating is < 1 or > 5)
        {
            throw new InvalidOperationException("Rating must be between 1 and 5.");
        }

        var existingReview = await reviews.FindByHelpRequestIdAsync(helpRequestId, cancellationToken);

        if (existingReview is not null)
        {
            throw new InvalidOperationException("This request already has a review.");
        }

        var mentor = await mentors.FindByIdAsync(request.MentorProfileId.Value, cancellationToken);

        if (mentor is null)
        {
            return null;
        }

        var savedReview = await reviews.AddAsync(
            new Review
            {
                HelpRequestId = request.Id,
                MentorProfileId = mentor.Id,
                StudentUserId = studentUserId,
                Rating = review.Rating,
                Comment = review.Comment.Trim()
            },
            cancellationToken
        );

        var mentorReviews = await reviews.ListByMentorAsync(mentor.Id, cancellationToken);
        mentor.Rating = Math.Round((decimal)mentorReviews.Average(item => item.Rating), 2);
        mentor = await mentors.UpdateAsync(mentor, cancellationToken) ?? mentor;

        var student = await users.FindByIdAsync(studentUserId, cancellationToken);
        var session = await sessions.FindByHelpRequestIdAsync(request.Id, cancellationToken);

        return SkillMatchMapper.ToDto(request, mentor, student, savedReview, session);
    }
}
