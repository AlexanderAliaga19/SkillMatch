/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Injectable, inject } from '@angular/core';

import { UserProfile } from '../domain/model/userProfile.entity';
import { TokenStorage } from '../../iam/infrastructure/tokenStorage';

/**
 * Temporary localStorage persistence for the profile bounded context.
 *
 * @remarks
 * This keeps profile edits working until the ASP.NET Core backend is connected.
 */
@Injectable({
  providedIn: 'root'
})
export class ProfileStorage {
  private readonly tokenStorage = inject(TokenStorage);
  private readonly baseStorageKey = 'skillmatch.profile';

  getProfile(): UserProfile | undefined {
    const storedProfile = localStorage.getItem(this.storageKey);

    if (!storedProfile) {
      return undefined;
    }

    try {
      return new UserProfile(JSON.parse(storedProfile));
    } catch {
      localStorage.removeItem(this.storageKey);
      return undefined;
    }
  }

  saveProfile(profile: UserProfile): void {
    localStorage.setItem(this.storageKey, JSON.stringify(profile));
  }

  private get storageKey(): string {
    const user = this.tokenStorage.getUser();
    const userKey = user?.id ? user.id.toString() : user?.email || 'guest';

    return `${this.baseStorageKey}.${userKey}`;
  }
}
