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

import { DashboardStore } from '../../../application/dashboardStore';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';

/**
 * Dashboard page for SkillMatch.
 *
 * @remarks
 * Displays the main workspace overview using dashboard data calculated from
 * mentoring and requests application stores.
 *
 * @example
 * <app-dashboard-page />
 */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    RouterLink,
    MatButton,
    MatCard,
    MatCardContent,
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css'
})
export class DashboardPage implements OnInit {
  private readonly dashboardStore = inject(DashboardStore);
  private readonly feedbackStore = inject(FeedbackStore);
  readonly isLoading = signal(true);
  readonly isRefreshing = signal(false);

  get summaryCards() {
    return this.dashboardStore.summaryCards();
  }

  get isMentor() {
    return this.dashboardStore.isMentor();
  }

  get isAdmin() {
    return this.dashboardStore.isAdmin();
  }

  get heroEyebrowKey() {
    if (this.isAdmin) {
      return 'app.dashboard.hero.adminEyebrow';
    }

    return this.isMentor ? 'app.dashboard.hero.mentorEyebrow' : 'app.dashboard.hero.eyebrow';
  }

  get heroTitleKey() {
    if (this.isAdmin) {
      return 'app.dashboard.hero.adminTitle';
    }

    return this.isMentor ? 'app.dashboard.hero.mentorTitle' : 'app.dashboard.hero.title';
  }

  get heroDescriptionKey() {
    if (this.isAdmin) {
      return 'app.dashboard.hero.adminDescription';
    }

    return this.isMentor ? 'app.dashboard.hero.mentorDescription' : 'app.dashboard.hero.description';
  }

  get primaryActionLabelKey() {
    if (this.isAdmin) {
      return 'app.dashboard.hero.openAdmin';
    }

    return this.isMentor ? 'app.dashboard.hero.viewAssigned' : 'app.dashboard.hero.findMentor';
  }

  get primaryActionRoute() {
    if (this.isAdmin) {
      return '/admin';
    }

    return this.isMentor ? '/requests' : '/mentors';
  }

  get primaryActionIcon() {
    if (this.isAdmin) {
      return 'admin_panel_settings';
    }

    return this.isMentor ? 'assignment' : 'search';
  }

  get secondaryActionLabelKey() {
    if (this.isAdmin) {
      return 'app.dashboard.hero.reviewRequests';
    }

    return this.isMentor ? 'app.dashboard.hero.updateProfile' : 'app.dashboard.hero.createRequest';
  }

  get secondaryActionRoute() {
    if (this.isAdmin) {
      return '/requests';
    }

    return this.isMentor ? '/profile' : '/requests/new';
  }

  get secondaryActionIcon() {
    if (this.isAdmin) {
      return 'fact_check';
    }

    return this.isMentor ? 'person' : 'add';
  }

  get actionTitleKey() {
    if (this.isAdmin) {
      return 'app.dashboard.adminAction.title';
    }

    return this.isMentor ? 'app.dashboard.mentorAction.title' : 'app.dashboard.action.title';
  }

  get actionDescriptionKey() {
    if (this.isAdmin) {
      return 'app.dashboard.adminAction.description';
    }

    return this.isMentor ? 'app.dashboard.mentorAction.description' : 'app.dashboard.action.description';
  }

  get actionButtonKey() {
    if (this.isAdmin) {
      return 'app.dashboard.adminAction.button';
    }

    return this.isMentor ? 'app.dashboard.mentorAction.button' : 'app.dashboard.action.button';
  }

  get actionRoute() {
    if (this.isAdmin) {
      return '/admin';
    }

    return this.isMentor ? '/requests' : '/requests/new';
  }

  get actionIcon() {
    if (this.isAdmin) {
      return 'admin_panel_settings';
    }

    return this.isMentor ? 'assignment' : 'rocket_launch';
  }

  get recommendedMentors() {
    return this.dashboardStore.recommendedMentors();
  }

  get recentActivities() {
    return this.dashboardStore.recentActivities();
  }

  get focusSkills() {
    return this.dashboardStore.focusSkills();
  }

  get nextSessions() {
    return this.dashboardStore.nextSessions();
  }

  get sessionsEmptyActionLabelKey() {
    if (this.isAdmin) {
      return 'app.dashboard.sessions.emptyAdminAction';
    }

    return this.isMentor
      ? 'app.dashboard.sessions.emptyMentorAction'
      : 'app.dashboard.sessions.emptyStudentAction';
  }

  get sessionsEmptyActionRoute() {
    if (this.isAdmin) {
      return '/admin';
    }

    return this.isMentor ? '/requests' : '/requests/new';
  }

  get sessionsEmptyActionIcon() {
    if (this.isAdmin) {
      return 'admin_panel_settings';
    }

    return this.isMentor ? 'assignment' : 'event_available';
  }

  get activityEmptyActionLabelKey() {
    if (this.isAdmin) {
      return 'app.dashboard.activity.emptyAdminAction';
    }

    return this.isMentor
      ? 'app.dashboard.activity.emptyMentorAction'
      : 'app.dashboard.activity.emptyStudentAction';
  }

  get activityEmptyActionRoute() {
    if (this.isAdmin) {
      return '/admin';
    }

    return this.isMentor ? '/requests' : '/requests/new';
  }

  get activityEmptyActionIcon() {
    if (this.isAdmin) {
      return 'query_stats';
    }

    return this.isMentor ? 'assignment_ind' : 'add_task';
  }

  get learningProgressPercent() {
    return this.dashboardStore.learningProgressPercent();
  }

  get learningProgressDegrees() {
    return `${Math.round((this.learningProgressPercent / 100) * 360)}deg`;
  }

  ngOnInit(): void {
    this.dashboardStore.loadDashboard();
    window.setTimeout(() => this.isLoading.set(false), 520);
  }

  refreshActivity(): void {
    if (this.isRefreshing()) {
      return;
    }

    this.isRefreshing.set(true);
    this.dashboardStore.loadDashboard();

    window.setTimeout(() => {
      this.isRefreshing.set(false);
      this.feedbackStore.show('app.feedback.dashboardRefreshed', 'refresh', 'info');
    }, 700);
  }

  formatSessionDate(scheduledAt: string): string {
    return new Intl.DateTimeFormat(navigator.language || 'en', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(scheduledAt));
  }
}
