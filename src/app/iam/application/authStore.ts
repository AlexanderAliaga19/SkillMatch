/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, inject, Injectable, signal } from '@angular/core';

import { catchError, finalize, map, Observable, of, shareReplay, tap } from 'rxjs';

import { AuthCredentials } from '../domain/model/authCredentials.entity';
import { AuthenticatedUser } from '../domain/model/authenticatedUser.entity';
import { UserRole } from '../domain/model/userRole.enum';

import { AuthApi } from '../infrastructure/authApi';
import { TokenStorage } from '../infrastructure/tokenStorage';

/**
 * Application store for the IAM bounded context.
 *
 * @remarks
 * Keeps authentication state using Angular Signals. This store handles sign in,
 * sign up, sign out, current user, token storage and session restoration.
 *
 * @example
 * this.authStore.signIn(credentials).subscribe();
 */
@Injectable({
  providedIn: 'root'
})
export class AuthStore {
  private static readonly SESSION_REVALIDATE_MS = 60_000;

  private readonly authApi = inject(AuthApi);
  private readonly tokenStorage = inject(TokenStorage);

  private readonly currentUserSignal = signal<AuthenticatedUser | null>(null);
  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  private sessionValidation$?: Observable<boolean>;
  private lastValidatedAt = 0;

  readonly currentUser = computed(() => this.currentUserSignal());
  readonly isLoading = computed(() => this.loadingSignal());
  readonly error = computed(() => this.errorSignal());
  readonly isAuthenticated = computed(() => Boolean(this.currentUserSignal()?.token));
  readonly currentRole = computed(() => this.currentUserSignal()?.role ?? UserRole.Guest);

  signIn(credentials: AuthCredentials): Observable<AuthenticatedUser> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.authApi.signIn(credentials).pipe(
      tap(user => {
        this.currentUserSignal.set(user);
        this.tokenStorage.saveToken(user.token);
        this.tokenStorage.saveUser(user);
        this.lastValidatedAt = Date.now();
      }),
      finalize(() => this.loadingSignal.set(false))
    );
  }

  signUp(fullName: string, email: string, password: string, role = 'Student'): Observable<AuthenticatedUser> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.authApi.signUp(fullName, email, password, role).pipe(
      tap(user => {
        this.currentUserSignal.set(user);
        this.tokenStorage.saveToken(user.token);
        this.tokenStorage.saveUser(user);
        this.lastValidatedAt = Date.now();
      }),
      finalize(() => this.loadingSignal.set(false))
    );
  }

  restoreSession(): void {
    const token = this.tokenStorage.getToken();

    if (!token || this.currentUserSignal()) {
      return;
    }

    const storedUser = this.tokenStorage.getUser();

    if (!storedUser) {
      this.tokenStorage.clearToken();
      this.currentUserSignal.set(null);
      return;
    }

    this.currentUserSignal.set(new AuthenticatedUser({ ...storedUser, token }));
  }

  restoreSessionFromBackend(): Observable<boolean> {
    const token = this.tokenStorage.getToken();

    if (!token) {
      this.signOut();
      return of(false);
    }

    const storedUser = this.tokenStorage.getUser();

    if (storedUser && !this.currentUserSignal()) {
      this.currentUserSignal.set(new AuthenticatedUser({ ...storedUser, token }));
    }

    // A recently validated session navigates instantly instead of waiting for /auth/me.
    if (this.currentUserSignal() && Date.now() - this.lastValidatedAt < AuthStore.SESSION_REVALIDATE_MS) {
      return of(true);
    }

    // Concurrent guards (auth + role) share a single in-flight validation request.
    this.sessionValidation$ ??= this.authApi.getCurrentUser().pipe(
      tap(user => {
        this.currentUserSignal.set(user);
        this.tokenStorage.saveUser(user);
        this.lastValidatedAt = Date.now();
      }),
      map(() => true),
      catchError(() => {
        this.signOut();
        return of(false);
      }),
      finalize(() => {
        this.sessionValidation$ = undefined;
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    return this.sessionValidation$;
  }

  setError(errorKey: string): void {
    this.errorSignal.set(errorKey);
  }

  signOut(): void {
    this.currentUserSignal.set(null);
    this.tokenStorage.clearToken();
    this.errorSignal.set(null);
    this.lastValidatedAt = 0;
    this.sessionValidation$ = undefined;
  }
}
