/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { TokenStorage } from '../../../iam/infrastructure/tokenStorage';

/**
 * Adds the authentication token to outgoing HTTP requests.
 *
 * @remarks
 * This interceptor reads the token from TokenStorage and attaches it as a Bearer
 * token. It will become important when SkillMatch connects to the ASP.NET Core
 * backend with JWT authentication.
 *
 * @example
 * Authorization: Bearer token
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const tokenStorage = inject(TokenStorage);
  const token = tokenStorage.getToken();

  if (!token) {
    return next(request);
  }

  const authenticatedRequest = request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(authenticatedRequest);
};
