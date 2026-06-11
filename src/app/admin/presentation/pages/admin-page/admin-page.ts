/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';

import { TranslatePipe } from '@ngx-translate/core';

import { AdminStore } from '../../../application/adminStore';
import { AdminRequestSummary, AdminUserSummary } from '../../../domain/model/adminDashboard.entity';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';
import { AuthStore } from '../../../../iam/application/authStore';

@Component({
  selector: 'app-admin-page',
  imports: [
    RouterLink,
    MatButton,
    MatCard,
    MatCardContent,
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.css'
})
export class AdminPage implements OnInit {
  private readonly adminStore = inject(AdminStore);
  private readonly feedbackStore = inject(FeedbackStore);
  private readonly authStore = inject(AuthStore);

  readonly userRoleFilters = ['All', 'Student', 'Mentor', 'Admin'];
  readonly editableRoles = ['Student', 'Mentor', 'Admin'];
  readonly requestStatusFilters = ['All', 'Pending', 'Matched', 'InProgress', 'Completed'];
  readonly selectedUserRole = signal('All');
  readonly selectedRequestStatus = signal('All');
  readonly userSearchTerm = signal('');
  readonly requestSearchTerm = signal('');
  readonly busyActionKey = signal('');
  readonly dashboard = this.adminStore.dashboard;
  readonly isLoading = this.adminStore.isLoading;
  readonly hasError = this.adminStore.hasError;

  ngOnInit(): void {
    this.adminStore.loadDashboard();
  }

  refresh(): void {
    this.adminStore.loadDashboard();
  }

  selectUserRole(role: string): void {
    this.selectedUserRole.set(role);
  }

  selectRequestStatus(status: string): void {
    this.selectedRequestStatus.set(status);
  }

  updateUserSearch(event: Event): void {
    this.userSearchTerm.set(this.getInputValue(event));
  }

  updateRequestSearch(event: Event): void {
    this.requestSearchTerm.set(this.getInputValue(event));
  }

  clearUserFilters(): void {
    const hadFilters = this.selectedUserRole() !== 'All' || this.userSearchTerm().trim().length > 0;

    this.selectedUserRole.set('All');
    this.userSearchTerm.set('');

    if (hadFilters) {
      this.feedbackStore.show('app.feedback.filtersCleared', 'filter_alt_off', 'info');
    }
  }

  clearRequestFilters(): void {
    const hadFilters = this.selectedRequestStatus() !== 'All' || this.requestSearchTerm().trim().length > 0;

    this.selectedRequestStatus.set('All');
    this.requestSearchTerm.set('');

    if (hadFilters) {
      this.feedbackStore.show('app.feedback.filtersCleared', 'filter_alt_off', 'info');
    }
  }

  filteredUsers(): AdminUserSummary[] {
    const dashboard = this.dashboard();
    const selectedRole = this.selectedUserRole();
    const searchTerm = this.userSearchTerm().trim().toLowerCase();

    if (!dashboard) {
      return [];
    }

    const users = selectedRole === 'All'
      ? dashboard.recentUsers
      : dashboard.recentUsers.filter(user => user.role === selectedRole);

    if (!searchTerm) {
      return users;
    }

    return users.filter(user => {
      return user.fullName.toLowerCase().includes(searchTerm)
        || user.email.toLowerCase().includes(searchTerm)
        || user.role.toLowerCase().includes(searchTerm);
    });
  }

  filteredRequests(): AdminRequestSummary[] {
    const dashboard = this.dashboard();
    const selectedStatus = this.selectedRequestStatus();
    const searchTerm = this.requestSearchTerm().trim().toLowerCase();

    if (!dashboard) {
      return [];
    }

    const requests = selectedStatus === 'All'
      ? dashboard.recentRequests
      : dashboard.recentRequests.filter(request => request.status === selectedStatus);

    if (!searchTerm) {
      return requests;
    }

    return requests.filter(request => {
      return request.title.toLowerCase().includes(searchTerm)
        || request.studentName.toLowerCase().includes(searchTerm)
        || request.mentorName.toLowerCase().includes(searchTerm)
        || request.skill.toLowerCase().includes(searchTerm)
        || request.status.toLowerCase().includes(searchTerm);
    });
  }

  exportUsers(): void {
    const rows = this.filteredUsers().map(user => [
      user.id,
      user.fullName,
      user.email,
      user.role,
      this.formatDate(user.createdAt)
    ]);

    this.downloadCsv('skillmatch-users.csv', ['Id', 'Full name', 'Email', 'Role', 'Created'], rows);
    this.feedbackStore.show('app.feedback.adminExported', 'download', 'success');
  }

  exportRequests(): void {
    const rows = this.filteredRequests().map(request => [
      request.id,
      request.title,
      request.studentName,
      request.mentorName,
      request.skill,
      request.status,
      this.formatDate(request.createdAt)
    ]);

    this.downloadCsv(
      'skillmatch-requests.csv',
      ['Id', 'Title', 'Student', 'Mentor', 'Skill', 'Status', 'Created'],
      rows
    );
    this.feedbackStore.show('app.feedback.adminExported', 'download', 'success');
  }

  toggleUserSuspension(user: AdminUserSummary): void {
    const actionKey = `suspension-${user.id}`;

    if (this.isCurrentUser(user)) {
      this.feedbackStore.show('app.feedback.adminSelfActionBlocked', 'admin_panel_settings', 'warning');
      return;
    }

    if (this.busyActionKey()) {
      return;
    }

    this.busyActionKey.set(actionKey);
    const action = user.isSuspended
      ? this.adminStore.activateUser(user.id)
      : this.adminStore.suspendUser(user.id);

    action.subscribe({
      next: () => {
        this.busyActionKey.set('');
        this.feedbackStore.show(
          user.isSuspended ? 'app.feedback.adminUserActivated' : 'app.feedback.adminUserSuspended',
          user.isSuspended ? 'person_check' : 'block',
          user.isSuspended ? 'success' : 'warning'
        );
      },
      error: () => {
        this.busyActionKey.set('');
        this.feedbackStore.show('app.feedback.adminActionFailed', 'warning', 'warning');
      }
    });
  }

  changeUserRole(user: AdminUserSummary, nextRole: string): void {
    const actionKey = `role-${user.id}`;

    if (this.isCurrentUser(user)) {
      this.feedbackStore.show('app.feedback.adminSelfActionBlocked', 'admin_panel_settings', 'warning');
      return;
    }

    if (!nextRole || nextRole === user.role || this.busyActionKey()) {
      return;
    }

    this.busyActionKey.set(actionKey);
    this.adminStore.changeUserRole(user.id, nextRole).subscribe({
      next: () => {
        this.busyActionKey.set('');
        this.feedbackStore.show('app.feedback.adminRoleChanged', 'manage_accounts', 'success');
      },
      error: () => {
        this.busyActionKey.set('');
        this.feedbackStore.show('app.feedback.adminActionFailed', 'warning', 'warning');
      }
    });
  }

  deleteAdminRequest(request: AdminRequestSummary): void {
    const actionKey = `delete-request-${request.id}`;

    if (this.busyActionKey()) {
      return;
    }

    this.busyActionKey.set(actionKey);
    this.adminStore.deleteRequest(request.id).subscribe({
      next: () => {
        this.busyActionKey.set('');
        this.feedbackStore.show('app.feedback.adminRequestDeleted', 'delete', 'info');
      },
      error: () => {
        this.busyActionKey.set('');
        this.feedbackStore.show('app.feedback.adminActionFailed', 'warning', 'warning');
      }
    });
  }

  formatDate(dateValue: string): string {
    return new Intl.DateTimeFormat(navigator.language || 'en', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateValue));
  }

  getUserInitials(user: AdminUserSummary): string {
    return user.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(namePart => namePart[0]?.toUpperCase())
      .join('');
  }

  getStatusKey(request: AdminRequestSummary): string {
    const statusMap: Record<string, string> = {
      Pending: 'app.requests.status.pending',
      Matched: 'app.requests.status.matched',
      InProgress: 'app.requests.status.inProgress',
      Completed: 'app.requests.status.completed'
    };

    return statusMap[request.status] ?? request.status;
  }

  getUserStatusKey(user: AdminUserSummary): string {
    return user.isSuspended ? 'app.admin.users.suspended' : 'app.admin.users.active';
  }

  isCurrentUser(user: AdminUserSummary): boolean {
    const currentUser = this.authStore.currentUser();

    return Boolean(currentUser && (currentUser.id === user.id || currentUser.email === user.email));
  }

  getRoleFilterLabelKey(role: string): string {
    const roleMap: Record<string, string> = {
      All: 'app.admin.filters.allRoles',
      Student: 'app.admin.filters.students',
      Mentor: 'app.admin.filters.mentors',
      Admin: 'app.admin.filters.admins'
    };

    return roleMap[role] ?? role;
  }

  getStatusFilterLabelKey(status: string): string {
    const statusMap: Record<string, string> = {
      All: 'app.admin.filters.allStatuses',
      Pending: 'app.requests.filters.pending',
      Matched: 'app.requests.filters.matched',
      InProgress: 'app.requests.filters.inProgress',
      Completed: 'app.requests.filters.completed'
    };

    return statusMap[status] ?? status;
  }

  private getInputValue(event: Event): string {
    return event.target instanceof HTMLInputElement ? event.target.value : '';
  }

  private downloadCsv(fileName: string, headers: string[], rows: Array<Array<string | number>>): void {
    const csv = [
      headers,
      ...rows
    ]
      .map(row => row.map(value => this.escapeCsvValue(value)).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    window.URL.revokeObjectURL(url);
  }

  private escapeCsvValue(value: string | number): string {
    const text = String(value).replace(/"/g, '""');

    return `"${text}"`;
  }
}
