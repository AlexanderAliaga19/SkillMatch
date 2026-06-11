/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { AuthStore } from '../../../iam/application/authStore';

/**
 * Protects internal SkillMatch routes.
 *
 * @remarks
 * Checks if there is an active authenticated session before entering private
 * pages. If the user is not authenticated, it redirects to the sign in page.
 *
 * @example
 * {
 *   path: '',
 *   canActivateChild: [authGuard],
 *   component: Layout
 * }
 */
export const authGuard: CanActivateChildFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  return authStore.restoreSessionFromBackend().pipe(
    map(isAuthenticated => isAuthenticated ? true : router.createUrlTree(['/sign-in']))
  );
};
