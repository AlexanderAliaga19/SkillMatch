/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { AuthStore } from '../../../iam/application/authStore';

/**
 * Redirects authenticated users away from public auth pages.
 *
 * @remarks
 * This guard is used for routes like sign in and sign up. If the user already
 * has an active session, there is no reason to show the authentication pages
 * again, so the app redirects to the dashboard.
 *
 * @example
 * {
 *   path: 'sign-in',
 *   canActivate: [authRedirectGuard],
 *   component: SignInPage
 * }
 */
export const authRedirectGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  return authStore.restoreSessionFromBackend().pipe(
    map(isAuthenticated => isAuthenticated ? router.createUrlTree(['/dashboard']) : true)
  );
};
