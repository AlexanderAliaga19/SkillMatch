/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Injectable, inject } from '@angular/core';

import { HelpRequest } from '../domain/model/helpRequest.entity';
import { TokenStorage } from '../../iam/infrastructure/tokenStorage';

/**
 * Storage service for locally created and updated help requests.
 *
 * @remarks
 * This service keeps requests in localStorage while the backend is not connected.
 * Later, this logic will be replaced by ASP.NET Core persistence.
 *
 * @example
 * this.requestStorage.saveRequests(requests);
 */
@Injectable({
  providedIn: 'root'
})
export class RequestStorage {
  private readonly tokenStorage = inject(TokenStorage);
  private readonly baseStorageKey = 'skillMatchCreatedRequests';

  getCreatedRequests(): HelpRequest[] {
    const rawRequests = localStorage.getItem(this.storageKey);

    if (!rawRequests) {
      return [];
    }

    try {
      const parsedRequests = JSON.parse(rawRequests) as Partial<HelpRequest>[];

      return parsedRequests.map(request => new HelpRequest(request));
    } catch {
      return [];
    }
  }

  saveCreatedRequest(request: HelpRequest): void {
    const currentRequests = this.getCreatedRequests();

    const updatedRequests = [
      request,
      ...currentRequests.filter(currentRequest => currentRequest.id !== request.id)
    ];

    localStorage.setItem(this.storageKey, JSON.stringify(updatedRequests));
  }

  saveRequests(requests: HelpRequest[]): void {
    const localRequests = requests.filter(request => request.id > 1000);

    localStorage.setItem(this.storageKey, JSON.stringify(localRequests));
  }

  clearCreatedRequests(): void {
    localStorage.removeItem(this.storageKey);
  }

  private get storageKey(): string {
    const user = this.tokenStorage.getUser();
    const userKey = user?.id ? user.id.toString() : user?.email || 'guest';

    return `${this.baseStorageKey}.${userKey}`;
  }
}
