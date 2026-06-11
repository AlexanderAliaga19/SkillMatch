/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../shared/infrastructure/apiConfig';
import { AdminDashboard } from '../domain/model/adminDashboard.entity';

@Injectable({
  providedIn: 'root'
})
export class AdminApi {
  private readonly http = inject(HttpClient);

  getSummary(): Observable<AdminDashboard> {
    return this.http.get<AdminDashboard>(`${API_BASE_URL}/admin/summary`);
  }

  suspendUser(userId: number): Observable<AdminDashboard> {
    return this.http.post<AdminDashboard>(`${API_BASE_URL}/admin/users/${userId}/suspend`, {});
  }

  activateUser(userId: number): Observable<AdminDashboard> {
    return this.http.post<AdminDashboard>(`${API_BASE_URL}/admin/users/${userId}/activate`, {});
  }

  changeUserRole(userId: number, role: string): Observable<AdminDashboard> {
    return this.http.put<AdminDashboard>(`${API_BASE_URL}/admin/users/${userId}/role`, { role });
  }

  deleteRequest(requestId: number): Observable<AdminDashboard> {
    return this.http.delete<AdminDashboard>(`${API_BASE_URL}/admin/requests/${requestId}`);
  }
}
