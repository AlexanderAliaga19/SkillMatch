/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

/**
 * Represents the credentials required to sign in to SkillMatch.
 *
 * @remarks
 * This entity is used by the IAM bounded context. Later, it can be mapped to a
 * real backend request body for JWT authentication.
 *
 * @example
 * const credentials = new AuthCredentials({
 *   email: 'student@skillmatch.com',
 *   password: '123456'
 * });
 */
export class AuthCredentials {
  email: string;
  password: string;

  constructor(credentials: Partial<AuthCredentials> = {}) {
    this.email = credentials.email ?? '';
    this.password = credentials.password ?? '';
  }
}
