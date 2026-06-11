/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, inject, Injectable } from '@angular/core';

import { RequestsStore } from '../../requests/application/requestsStore';
import { AuthStore } from '../../iam/application/authStore';
import { UserRole } from '../../iam/domain/model/userRole.enum';

export interface WorkspaceNotification {
  icon: string;
  titleKey: string;
  descriptionKey: string;
  route: string;
  tone: 'purple' | 'blue' | 'green' | 'orange';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationStore {
  private readonly requestsStore = inject(RequestsStore);
  private readonly authStore = inject(AuthStore);

  readonly notifications = computed<WorkspaceNotification[]>(() => {
    const requests = this.requestsStore.requests();
    const currentRole = this.authStore.currentRole();
    const isStudent = currentRole === UserRole.Student;
    const isAdmin = currentRole === UserRole.Admin;
    const scheduledRequest = requests.find(request => request.session?.status === 'Scheduled');
    const completedWithoutReview = requests.find(request => {
      return isStudent
        && request.statusKey === 'app.requests.status.completed'
        && !request.review;
    });
    const needsSession = requests.find(request => {
      return isStudent
        && request.statusKey === 'app.requests.status.matched'
        && (!request.session || request.session.status === 'Cancelled');
    });
    const pendingAdminRequest = requests.find(request => request.statusKey === 'app.requests.status.pending');
    const inProgressRequest = requests.find(request => request.statusKey === 'app.requests.status.inProgress');
    const notifications: WorkspaceNotification[] = [];

    if (isAdmin && pendingAdminRequest) {
      notifications.push({
        icon: 'admin_panel_settings',
        titleKey: 'app.notifications.admin.title',
        descriptionKey: 'app.notifications.admin.description',
        route: '/admin',
        tone: 'orange'
      });
    }

    if (scheduledRequest) {
      notifications.push({
        icon: 'event_available',
        titleKey: 'app.notifications.session.title',
        descriptionKey: 'app.notifications.session.description',
        route: `/requests/${scheduledRequest.id}`,
        tone: 'blue'
      });
    }

    if (completedWithoutReview) {
      notifications.push({
        icon: 'star',
        titleKey: 'app.notifications.review.title',
        descriptionKey: 'app.notifications.review.description',
        route: `/requests/${completedWithoutReview.id}`,
        tone: 'green'
      });
    }

    if (needsSession) {
      notifications.push({
        icon: 'schedule',
        titleKey: 'app.notifications.schedule.title',
        descriptionKey: 'app.notifications.schedule.description',
        route: `/requests/${needsSession.id}`,
        tone: 'orange'
      });
    }

    if (inProgressRequest) {
      notifications.push({
        icon: 'rocket_launch',
        titleKey: 'app.notifications.progress.title',
        descriptionKey: 'app.notifications.progress.description',
        route: `/requests/${inProgressRequest.id}`,
        tone: 'purple'
      });
    }

    return notifications.slice(0, 4);
  });

  readonly unreadCount = computed(() => this.notifications().length);
}
