/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { UserRole } from './userRole.enum';

/**
 * Represents the authenticated user inside SkillMatch.
 *
 * @remarks
 * This entity stores the minimum user data needed by the frontend after login:
 * identity, role and token. Later, the token will come from ASP.NET Core JWT.
 *
 * @example
 * const user = new AuthenticatedUser({
 *   fullName: 'Alexander Aliaga',
 *   role: UserRole.Student
 * });
 */
export class AuthenticatedUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  token: string;

  constructor(user: Partial<AuthenticatedUser> = {}) {
    this.id = user.id ?? 0;
    this.fullName = user.fullName ?? '';
    this.email = user.email ?? '';
    this.role = user.role ?? UserRole.Student;
    this.token = user.token ?? '';
  }
}
