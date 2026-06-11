/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

/**
 * Request body used to sign in through the backend.
 *
 * @remarks
 * This interface represents the raw shape expected by an authentication API.
 * It stays in infrastructure because it belongs to the transport layer.
 */
export interface SignInRequest {
  email: string;
  password: string;
}

/**
 * Request body used to create a new account through the backend.
 *
 * @remarks
 * This interface can later be extended with role, university, profile picture or
 * any onboarding field needed by SkillMatch.
 */
export interface SignUpRequest {
  fullName: string;
  email: string;
  password: string;
  role: string;
}
