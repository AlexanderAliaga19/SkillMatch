/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

import { catchError, throwError } from 'rxjs';

import { AuthStore } from '../../../iam/application/authStore';
import { FeedbackStore } from '../../application/feedbackStore';

/**
 * Handles expired or revoked sessions globally.
 *
 * @remarks
 * When any API call answers 401 while the user believes they are signed in,
 * this interceptor signs them out, explains why with a toast and sends them
 * back to the sign in page, instead of leaving the page silently broken.
 * Sign in / sign up endpoints are excluded so their own form errors still work.
 */
export const sessionExpiredInterceptor: HttpInterceptorFn = (request, next) => {
  const authStore = inject(AuthStore);
  const feedbackStore = inject(FeedbackStore);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      const isAuthEndpoint = request.url.includes('/auth/sign-');

      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !isAuthEndpoint &&
        authStore.isAuthenticated()
      ) {
        authStore.signOut();
        feedbackStore.show('app.feedback.sessionExpired', 'lock_clock', 'warning');
        void router.navigateByUrl('/sign-in');
      }

      return throwError(() => error);
    })
  );
};
