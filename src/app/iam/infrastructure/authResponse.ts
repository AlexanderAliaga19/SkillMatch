/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

/**
 * Raw response returned by the authentication backend.
 *
 * @remarks
 * This model belongs to infrastructure because it represents the API contract.
 * The rest of the app should use AuthenticatedUser instead of this raw response.
 */
export interface AuthResponse {
  user: {
    id: number;
    fullName: string;
    email: string;
    role: string;
  };
  token: string;
}

export interface AuthenticatedUserResponse {
  id: number;
  fullName: string;
  email: string;
  role: string;
}
