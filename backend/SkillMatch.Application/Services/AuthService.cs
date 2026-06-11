/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using SkillMatch.Application.Abstractions;
using SkillMatch.Application.Dtos;
using SkillMatch.Application.Mappers;
using SkillMatch.Domain.Model;

namespace SkillMatch.Application.Services;

public sealed class AuthService(
    IUserRepository users,
    IStudentProfileRepository profiles,
    IMentorRepository mentors,
    IPasswordHasher passwordHasher,
    ITokenService tokenService)
{
    public async Task<AuthResponseDto?> SignInAsync(SignInRequestDto request, CancellationToken cancellationToken = default)
    {
        var user = await users.FindByEmailAsync(request.Email, cancellationToken);

        if (user is null || user.IsSuspended || !passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            return null;
        }

        return new AuthResponseDto(tokenService.CreateToken(user), SkillMatchMapper.ToDto(user));
    }

    public async Task<AuthResponseDto?> SignUpAsync(SignUpRequestDto request, CancellationToken cancellationToken = default)
    {
        var existingUser = await users.FindByEmailAsync(request.Email, cancellationToken);

        if (existingUser is not null)
        {
            return null;
        }

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            PasswordHash = passwordHasher.Hash(request.Password),
            Role = ParseRole(request.Role)
        };

        var savedUser = await users.AddAsync(user, cancellationToken);

        if (savedUser.Role == UserRole.Mentor)
        {
            await mentors.AddAsync(CreateDefaultMentorProfile(savedUser), cancellationToken);
        }
        else if (savedUser.Role == UserRole.Student)
        {
            await profiles.UpsertAsync(CreateDefaultProfile(savedUser.Id), cancellationToken);
        }

        return new AuthResponseDto(tokenService.CreateToken(savedUser), SkillMatchMapper.ToDto(savedUser));
    }

    public async Task<AuthenticatedUserDto?> GetCurrentUserAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var user = await users.FindByIdAsync(userId, cancellationToken);

        return user is null ? null : SkillMatchMapper.ToDto(user);
    }

    private static StudentProfile CreateDefaultProfile(int userId)
    {
        return new StudentProfile
        {
            UserId = userId,
            AcademicRole = "Student",
            Goals = """
                [
                  {
                    "icon": "architecture",
                    "title": "Frontend architecture",
                    "description": "Build cleaner Angular features with reusable components."
                  },
                  {
                    "icon": "security",
                    "title": "Backend fundamentals",
                    "description": "Connect SkillMatch with APIs, JWT and database persistence."
                  },
                  {
                    "icon": "storage",
                    "title": "Database practice",
                    "description": "Model requests, mentors and progress using real SQL data."
                  }
                ]
                """,
            SkillsToImprove = ["Angular", "TypeScript", "ASP.NET Core", "SQL", "UX/UI", "API"]
        };
    }

    private static MentorProfile CreateDefaultMentorProfile(User user)
    {
        return new MentorProfile
        {
            UserId = user.Id,
            FullName = user.FullName,
            Title = "SkillMatch Mentor",
            Bio = "Academic mentor ready to support students with focused learning sessions.",
            AvatarUrl = string.Empty,
            Rating = 4.5m,
            SessionsCompleted = 0,
            Skills = ["Angular", "Frontend", "API"],
            Availability =
            [
                new AvailabilitySlot
                {
                    DayOfWeek = DayOfWeek.Monday,
                    StartTime = new TimeOnly(19, 0),
                    EndTime = new TimeOnly(22, 0)
                },
                new AvailabilitySlot
                {
                    DayOfWeek = DayOfWeek.Saturday,
                    StartTime = new TimeOnly(10, 0),
                    EndTime = new TimeOnly(13, 0)
                }
            ]
        };
    }

    private static UserRole ParseRole(string role)
    {
        return Enum.TryParse<UserRole>(role, ignoreCase: true, out var parsedRole)
            ? parsedRole
            : UserRole.Student;
    }
}
