/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

namespace SkillMatch.Application.Dtos;

public sealed record SignInRequestDto(string Email, string Password);

public sealed record SignUpRequestDto(string FullName, string Email, string Password, string Role);

public sealed record AuthenticatedUserDto(int Id, string FullName, string Email, string Role);

public sealed record AuthResponseDto(string Token, AuthenticatedUserDto User);
