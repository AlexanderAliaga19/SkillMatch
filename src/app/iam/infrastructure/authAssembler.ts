/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { AuthenticatedUser } from '../domain/model/authenticatedUser.entity';
import { UserRole } from '../domain/model/userRole.enum';

import { AuthenticatedUserResponse, AuthResponse } from './authResponse';

/**
 * Converts authentication API responses into domain entities.
 *
 * @remarks
 * This assembler keeps the raw backend response away from the rest of the app.
 * If the backend changes field names later, only this file should need updates.
 *
 * @example
 * const user = AuthAssembler.toEntityFromResponse(response);
 */
export class AuthAssembler {
  /**
   * Converts an authentication response into an authenticated user entity.
   *
   * @param response - Raw authentication response from the backend.
   * @returns An authenticated user entity.
   */
  static toEntityFromResponse(response: AuthResponse): AuthenticatedUser {
    return new AuthenticatedUser({
      id: response.user.id,
      fullName: response.user.fullName,
      email: response.user.email,
      role: this.toUserRole(response.user.role),
      token: response.token
    });
  }

  static toEntityFromUserResponse(response: AuthenticatedUserResponse, token: string): AuthenticatedUser {
    return new AuthenticatedUser({
      id: response.id,
      fullName: response.fullName,
      email: response.email,
      role: this.toUserRole(response.role),
      token
    });
  }

  private static toUserRole(role: string): UserRole {
    const normalizedRole = role?.toLowerCase();

    if (normalizedRole === 'mentor') {
      return UserRole.Mentor;
    }

    if (normalizedRole === 'admin') {
      return UserRole.Admin;
    }

    if (normalizedRole === 'guest') {
      return UserRole.Guest;
    }

    return UserRole.Student;
  }
}
