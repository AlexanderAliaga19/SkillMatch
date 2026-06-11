/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

/**
 * User roles supported by SkillMatch.
 *
 * @remarks
 * These roles will be used later for route guards, dashboard permissions and
 * backend authorization with JWT claims.
 *
 * @example
 * const role = UserRole.Student;
 */
export enum UserRole {
  Student = 'Student',
  Mentor = 'Mentor',
  Admin = 'Admin',
  Guest = 'Guest'
}
