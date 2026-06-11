/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { map, Observable } from 'rxjs';

import { AuthCredentials } from '../domain/model/authCredentials.entity';
import { AuthenticatedUser } from '../domain/model/authenticatedUser.entity';
import { API_BASE_URL } from '../../shared/infrastructure/apiConfig';

import { AuthAssembler } from './authAssembler';
import { AuthenticatedUserResponse, AuthResponse } from './authResponse';
import { SignInRequest, SignUpRequest } from './authRequest';
import { TokenStorage } from './tokenStorage';

/**
 * Infrastructure service for authentication.
 *
 * @remarks
 * This fake API simulates authentication while the ASP.NET Core backend is not
 * connected yet. Later, this class can use HttpClient to call real endpoints
 * such as /api/auth/sign-in and /api/auth/sign-up.
 *
 * @example
 * this.authApi.signIn(credentials).subscribe(user => console.log(user));
 */
@Injectable({
  providedIn: 'root'
})
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly tokenStorage = inject(TokenStorage);

  /**
   * Signs in a user using fake authentication.
   *
   * @param credentials - Email and password entered by the user.
   * @returns An observable authenticated user.
   */
  signIn(credentials: AuthCredentials): Observable<AuthenticatedUser> {
    const request: SignInRequest = {
      email: credentials.email,
      password: credentials.password
    };

    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/sign-in`, request)
      .pipe(map(authResponse => AuthAssembler.toEntityFromResponse(authResponse)));
  }

  /**
   * Creates a fake account for SkillMatch.
   *
   * @param fullName - New user full name.
   * @param email - New user email.
   * @param password - New user password.
   * @returns An observable authenticated user.
   */
  signUp(fullName: string, email: string, password: string, role = 'Student'): Observable<AuthenticatedUser> {
    const request: SignUpRequest = {
      fullName,
      email,
      password,
      role
    };

    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/sign-up`, request)
      .pipe(map(authResponse => AuthAssembler.toEntityFromResponse(authResponse)));
  }

  getCurrentUser(): Observable<AuthenticatedUser> {
    const token = this.tokenStorage.getToken() ?? '';

    return this.http
      .get<AuthenticatedUserResponse>(`${API_BASE_URL}/auth/me`)
      .pipe(map(response => AuthAssembler.toEntityFromUserResponse(response, token)));
  }
}
