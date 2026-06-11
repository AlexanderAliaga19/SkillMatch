/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, inject, Injectable, signal } from '@angular/core';

import { Observable, tap } from 'rxjs';

import { AdminDashboard } from '../domain/model/adminDashboard.entity';
import { AdminApi } from '../infrastructure/adminApi';

@Injectable({
  providedIn: 'root'
})
export class AdminStore {
  private readonly adminApi = inject(AdminApi);
  private readonly dashboardSignal = signal<AdminDashboard | null>(null);
  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal(false);

  readonly dashboard = computed(() => this.dashboardSignal());
  readonly isLoading = computed(() => this.loadingSignal());
  readonly hasError = computed(() => this.errorSignal());

  loadDashboard(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(false);

    this.adminApi.getSummary().subscribe({
      next: dashboard => {
        this.dashboardSignal.set(dashboard);
        this.loadingSignal.set(false);
      },
      error: () => {
        this.errorSignal.set(true);
        this.loadingSignal.set(false);
      }
    });
  }

  suspendUser(userId: number): Observable<AdminDashboard> {
    return this.adminApi.suspendUser(userId).pipe(
      tap(dashboard => this.dashboardSignal.set(dashboard))
    );
  }

  activateUser(userId: number): Observable<AdminDashboard> {
    return this.adminApi.activateUser(userId).pipe(
      tap(dashboard => this.dashboardSignal.set(dashboard))
    );
  }

  changeUserRole(userId: number, role: string): Observable<AdminDashboard> {
    return this.adminApi.changeUserRole(userId, role).pipe(
      tap(dashboard => this.dashboardSignal.set(dashboard))
    );
  }

  deleteRequest(requestId: number): Observable<AdminDashboard> {
    return this.adminApi.deleteRequest(requestId).pipe(
      tap(dashboard => this.dashboardSignal.set(dashboard))
    );
  }
}
