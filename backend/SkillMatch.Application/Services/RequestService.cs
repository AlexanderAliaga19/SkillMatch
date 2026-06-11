/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Mappers;
using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Services;

public sealed class RequestService(
    IHelpRequestRepository requests,
    IMentorRepository mentors,
    IUserRepository users,
    IReviewRepository reviews,
    IMentoringSessionRepository sessions)
{
    public async Task<IReadOnlyList<HelpRequestDto>> ListForUserAsync(
        int userId,
        string role,
        CancellationToken cancellationToken = default)
    {
        if (IsAdmin(role))
        {
            var allRequests = await requests.ListAsync(cancellationToken);
            return await MapRequestsAsync(allRequests, cancellationToken);
        }

        if (IsMentor(role))
        {
            var mentorProfile = await mentors.FindByUserIdAsync(userId, cancellationToken);

            if (mentorProfile is null)
            {
                return [];
            }

            var assignedRequests = await requests.ListByMentorAsync(mentorProfile.Id, cancellationToken);
            return await MapRequestsAsync(assignedRequests, cancellationToken);
        }

        return await ListAsync(userId, cancellationToken);
    }

    public async Task<IReadOnlyList<HelpRequestDto>> ListAsync(
        int studentUserId,
        CancellationToken cancellationToken = default)
    {
        var helpRequests = await requests.ListByStudentAsync(studentUserId, cancellationToken);
        return await MapRequestsAsync(helpRequests, cancellationToken);
    }

    public async Task<HelpRequestDto?> FindByIdAsync(
        int id,
        int studentUserId,
        string role,
        CancellationToken cancellationToken = default)
    {
        var request = await requests.FindByIdAsync(id, cancellationToken);

        if (request is null || (!IsAdmin(role) && !await CanAccessRequestAsync(request, studentUserId, cancellationToken)))
        {
            return null;
        }

        var mentor = request.MentorProfileId.HasValue
            ? await mentors.FindByIdAsync(request.MentorProfileId.Value, cancellationToken)
            : null;
        var student = await users.FindByIdAsync(request.StudentUserId, cancellationToken);
        var review = await reviews.FindByHelpRequestIdAsync(request.Id, cancellationToken);
        var session = await sessions.FindByHelpRequestIdAsync(request.Id, cancellationToken);

        return SkillMatchMapper.ToDto(request, mentor, student, review, session);
    }

    public async Task<HelpRequestDto> CreateAsync(
        int studentUserId,
        CreateHelpRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var selectedMentor = request.MentorProfileId.HasValue
            ? await mentors.FindByIdAsync(request.MentorProfileId.Value, cancellationToken)
            : null;

        if (request.MentorProfileId.HasValue && selectedMentor is null)
        {
            throw new InvalidOperationException("Selected mentor profile does not exist.");
        }

        if (selectedMentor?.UserId == studentUserId)
        {
            throw new InvalidOperationException("Students cannot request their own mentor profile.");
        }

        var helpRequest = new HelpRequest
        {
            StudentUserId = studentUserId,
            MentorProfileId = request.MentorProfileId,
            Title = request.Title.Trim(),
            Course = request.Course.Trim(),
            Skill = request.Skill.Trim(),
            Description = request.Description.Trim(),
            Urgency = ParseUrgency(request.Urgency),
            Status = request.MentorProfileId.HasValue ? RequestStatus.Matched : RequestStatus.Pending
        };

        var savedRequest = await requests.AddAsync(helpRequest, cancellationToken);
        var student = await users.FindByIdAsync(savedRequest.StudentUserId, cancellationToken);
        var review = await reviews.FindByHelpRequestIdAsync(savedRequest.Id, cancellationToken);
        var session = await sessions.FindByHelpRequestIdAsync(savedRequest.Id, cancellationToken);

        return SkillMatchMapper.ToDto(savedRequest, selectedMentor, student, review, session);
    }

    public async Task<HelpRequestDto?> UpdateAsync(
        int id,
        int studentUserId,
        UpdateHelpRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var existingRequest = await requests.FindByIdAsync(id, cancellationToken);

        if (existingRequest is null || existingRequest.StudentUserId != studentUserId)
        {
            return null;
        }

        if (existingRequest.Status is RequestStatus.InProgress or RequestStatus.Completed)
        {
            throw new InvalidOperationException("Only pending or matched requests can be edited.");
        }

        existingRequest.Title = request.Title.Trim();
        existingRequest.Course = request.Course.Trim();
        existingRequest.Skill = request.Skill.Trim();
        existingRequest.Description = request.Description.Trim();
        existingRequest.Urgency = ParseUrgency(request.Urgency);
        existingRequest.UpdatedAt = DateTime.UtcNow;

        var savedRequest = await requests.UpdateAsync(existingRequest, cancellationToken);
        var mentor = savedRequest?.MentorProfileId.HasValue == true
            ? await mentors.FindByIdAsync(savedRequest.MentorProfileId.Value, cancellationToken)
            : null;
        var student = savedRequest is null
            ? null
            : await users.FindByIdAsync(savedRequest.StudentUserId, cancellationToken);
        var review = savedRequest is null
            ? null
            : await reviews.FindByHelpRequestIdAsync(savedRequest.Id, cancellationToken);
        var session = savedRequest is null
            ? null
            : await sessions.FindByHelpRequestIdAsync(savedRequest.Id, cancellationToken);

        return savedRequest is null ? null : SkillMatchMapper.ToDto(savedRequest, mentor, student, review, session);
    }

    public async Task<bool> DeleteAsync(
        int id,
        int studentUserId,
        CancellationToken cancellationToken = default)
    {
        var existingRequest = await requests.FindByIdAsync(id, cancellationToken);

        if (existingRequest is null || existingRequest.StudentUserId != studentUserId)
        {
            return false;
        }

        if (existingRequest.Status is RequestStatus.InProgress or RequestStatus.Completed)
        {
            throw new InvalidOperationException("Only pending or matched requests can be deleted.");
        }

        var session = await sessions.FindByHelpRequestIdAsync(id, cancellationToken);

        if (session?.Status == MentoringSessionStatus.Scheduled)
        {
            throw new InvalidOperationException("Requests with scheduled sessions cannot be deleted.");
        }

        return await requests.DeleteAsync(id, cancellationToken);
    }

    public async Task<HelpRequestDto?> AssignMentorAsync(
        int id,
        int studentUserId,
        CancellationToken cancellationToken = default)
    {
        var request = await requests.FindByIdAsync(id, cancellationToken);

        if (request is null || request.StudentUserId != studentUserId)
        {
            return null;
        }

        if (request.Status != RequestStatus.Pending || request.MentorProfileId.HasValue)
        {
            throw new InvalidOperationException("Only pending requests without a mentor can be matched.");
        }

        var mentor = await mentors.FindBestMatchAsync(request.Skill, cancellationToken);

        if (mentor is null)
        {
            var studentWithoutMentor = await users.FindByIdAsync(request.StudentUserId, cancellationToken);
            var reviewWithoutMentor = await reviews.FindByHelpRequestIdAsync(request.Id, cancellationToken);
            var sessionWithoutMentor = await sessions.FindByHelpRequestIdAsync(request.Id, cancellationToken);
            return SkillMatchMapper.ToDto(request, null, studentWithoutMentor, reviewWithoutMentor, sessionWithoutMentor);
        }

        request.MentorProfileId = mentor.Id;
        request.Status = RequestStatus.Matched;
        request.UpdatedAt = DateTime.UtcNow;

        var savedRequest = await requests.UpdateAsync(request, cancellationToken);
        var student = savedRequest is null
            ? null
            : await users.FindByIdAsync(savedRequest.StudentUserId, cancellationToken);
        var review = savedRequest is null
            ? null
            : await reviews.FindByHelpRequestIdAsync(savedRequest.Id, cancellationToken);
        var session = savedRequest is null
            ? null
            : await sessions.FindByHelpRequestIdAsync(savedRequest.Id, cancellationToken);

        return savedRequest is null ? null : SkillMatchMapper.ToDto(savedRequest, mentor, student, review, session);
    }

    public Task<HelpRequestDto?> MarkInProgressAsync(
        int id,
        int userId,
        string role,
        CancellationToken cancellationToken = default)
    {
        return UpdateStatusAsync(id, userId, role, RequestStatus.InProgress, cancellationToken);
    }

    public Task<HelpRequestDto?> CompleteAsync(
        int id,
        int userId,
        string role,
        CancellationToken cancellationToken = default)
    {
        return UpdateStatusAsync(id, userId, role, RequestStatus.Completed, cancellationToken);
    }

    private async Task<HelpRequestDto?> UpdateStatusAsync(
        int id,
        int userId,
        string role,
        RequestStatus status,
        CancellationToken cancellationToken)
    {
        var request = await requests.FindByIdAsync(id, cancellationToken);

        if (request is null || !await CanAccessRequestAsync(request, userId, cancellationToken))
        {
            return null;
        }

        if (IsMentor(role) && !request.MentorProfileId.HasValue)
        {
            return null;
        }

        if (!CanMoveToStatus(request.Status, status))
        {
            throw new InvalidOperationException($"Request cannot move from {request.Status} to {status}.");
        }

        var previousStatus = request.Status;
        var session = await sessions.FindByHelpRequestIdAsync(request.Id, cancellationToken);

        if (status == RequestStatus.InProgress
            && session?.Status != MentoringSessionStatus.Scheduled)
        {
            throw new InvalidOperationException("Schedule a mentoring session before starting the request.");
        }

        request.Status = status;
        request.UpdatedAt = DateTime.UtcNow;

        var savedRequest = await requests.UpdateAsync(request, cancellationToken);
        var mentor = savedRequest?.MentorProfileId.HasValue == true
            ? await mentors.FindByIdAsync(savedRequest.MentorProfileId.Value, cancellationToken)
            : null;

        if (mentor is not null && previousStatus != RequestStatus.Completed && status == RequestStatus.Completed)
        {
            mentor.SessionsCompleted += 1;
            mentor = await mentors.UpdateAsync(mentor, cancellationToken) ?? mentor;
        }

        if (session is not null && status == RequestStatus.Completed)
        {
            session.Status = MentoringSessionStatus.Completed;
            session.UpdatedAt = DateTime.UtcNow;
            session = await sessions.UpdateAsync(session, cancellationToken) ?? session;
        }

        var student = savedRequest is null
            ? null
            : await users.FindByIdAsync(savedRequest.StudentUserId, cancellationToken);
        var review = savedRequest is null
            ? null
            : await reviews.FindByHelpRequestIdAsync(savedRequest.Id, cancellationToken);

        return savedRequest is null ? null : SkillMatchMapper.ToDto(savedRequest, mentor, student, review, session);
    }

    private async Task<IReadOnlyList<HelpRequestDto>> MapRequestsAsync(
        IReadOnlyList<HelpRequest> helpRequests,
        CancellationToken cancellationToken)
    {
        var mappedRequests = new List<HelpRequestDto>();

        foreach (var request in helpRequests)
        {
            var mentor = request.MentorProfileId.HasValue
                ? await mentors.FindByIdAsync(request.MentorProfileId.Value, cancellationToken)
                : null;
            var student = await users.FindByIdAsync(request.StudentUserId, cancellationToken);
            var review = await reviews.FindByHelpRequestIdAsync(request.Id, cancellationToken);
            var session = await sessions.FindByHelpRequestIdAsync(request.Id, cancellationToken);

            mappedRequests.Add(SkillMatchMapper.ToDto(request, mentor, student, review, session));
        }

        return mappedRequests;
    }

    private static UrgencyLevel ParseUrgency(string urgency)
    {
        return Enum.TryParse<UrgencyLevel>(urgency, ignoreCase: true, out var parsedUrgency)
            ? parsedUrgency
            : UrgencyLevel.Medium;
    }

    private async Task<bool> CanAccessRequestAsync(
        HelpRequest request,
        int userId,
        CancellationToken cancellationToken)
    {
        if (request.StudentUserId == userId)
        {
            return true;
        }

        if (!request.MentorProfileId.HasValue)
        {
            return false;
        }

        var mentorProfile = await mentors.FindByUserIdAsync(userId, cancellationToken);

        return mentorProfile?.Id == request.MentorProfileId.Value;
    }

    private static bool IsMentor(string role)
    {
        return string.Equals(role, UserRole.Mentor.ToString(), StringComparison.OrdinalIgnoreCase);
    }

    private static bool IsAdmin(string role)
    {
        return string.Equals(role, UserRole.Admin.ToString(), StringComparison.OrdinalIgnoreCase);
    }

    private static bool CanMoveToStatus(RequestStatus currentStatus, RequestStatus nextStatus)
    {
        return currentStatus == RequestStatus.Matched && nextStatus == RequestStatus.InProgress
            || currentStatus == RequestStatus.InProgress && nextStatus == RequestStatus.Completed;
    }
}
