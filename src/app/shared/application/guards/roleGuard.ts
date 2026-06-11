/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { AuthStore } from '../../../iam/application/authStore';
import { UserRole } from '../../../iam/domain/model/userRole.enum';

/**
 * Restricts a route to one or more authenticated roles.
 *
 * @remarks
 * The route should provide `data.roles`. Users outside the allowed role list
 * are redirected to the dashboard.
 */
export const roleGuard: CanActivateFn = route => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as UserRole[] | undefined;

  if (!allowedRoles?.length) {
    return true;
  }

  return authStore.restoreSessionFromBackend().pipe(
    map(isAuthenticated => {
      if (!isAuthenticated) {
        return router.createUrlTree(['/sign-in']);
      }

      return allowedRoles.includes(authStore.currentRole())
        ? true
        : router.createUrlTree(['/dashboard']);
    })
  );
};
