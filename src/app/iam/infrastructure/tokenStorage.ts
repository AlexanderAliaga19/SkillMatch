/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Injectable } from '@angular/core';
import { AuthenticatedUser } from '../domain/model/authenticatedUser.entity';

/**
 * Storage service for authentication tokens.
 *
 * @remarks
 * This class isolates browser storage usage from the rest of the app. Later, it
 * can be changed to sessionStorage, cookies or a more secure strategy without
 * touching AuthStore.
 *
 * @example
 * this.tokenStorage.saveToken(token);
 */
@Injectable({
  providedIn: 'root'
})
export class TokenStorage {
  private readonly tokenKey = 'skillMatchToken';
  private readonly userKey = 'skillMatchUser';

  /**
   * Saves the authentication token.
   *
   * @param token - JWT or fake token generated after login.
   */
  saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  saveUser(user: AuthenticatedUser): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  /**
   * Gets the stored authentication token.
   *
   * @returns The stored token or null when it does not exist.
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUser(): AuthenticatedUser | null {
    const storedUser = localStorage.getItem(this.userKey);

    if (!storedUser) {
      return null;
    }

    try {
      return new AuthenticatedUser(JSON.parse(storedUser) as Partial<AuthenticatedUser>);
    } catch {
      return null;
    }
  }

  /**
   * Removes the authentication token from storage.
   */
  clearToken(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }
}
