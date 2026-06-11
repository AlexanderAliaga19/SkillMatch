/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, inject, Injectable, signal } from '@angular/core';

import { MentorsStore } from '../../mentoring/application/mentorsStore';
import { RequestsStore } from '../../requests/application/requestsStore';
import { DashboardApi, DashboardData, DashboardSession } from '../infrastructure/dashboardApi';
import { TokenStorage } from '../../iam/infrastructure/tokenStorage';
import { AuthStore } from '../../iam/application/authStore';
import { UserRole } from '../../iam/domain/model/userRole.enum';

/**
 * Dashboard activity item used by the dashboard page.
 *
 * @remarks
 * All activity rows use the same shape to avoid template union errors.
 */
interface DashboardActivity {
  icon: string;
  titleKey: string;
  descriptionKey: string;
  timeKey: string;
}

/**
 * Application store for the dashboard bounded context.
 *
 * @remarks
 * Builds dashboard data from other application stores. This keeps the dashboard
 * connected to the current mentor catalog and request state instead of using
 * only static UI data.
 *
 * @example
 * readonly summaryCards = this.dashboardStore.summaryCards;
 */
@Injectable({
  providedIn: 'root'
})
export class DashboardStore {
  private readonly dashboardApi = inject(DashboardApi);
  private readonly mentorsStore = inject(MentorsStore);
  private readonly requestsStore = inject(RequestsStore);
  private readonly tokenStorage = inject(TokenStorage);
  private readonly authStore = inject(AuthStore);
  private loadedUserKey: string | null = null;
  private readonly dashboardDataSignal = signal<DashboardData | null>(null);

  readonly isMentor = computed(() => this.authStore.currentRole() === UserRole.Mentor);
  readonly isAdmin = computed(() => this.authStore.currentRole() === UserRole.Admin);

  readonly summaryCards = computed(() => {
    const dashboardData = this.dashboardDataSignal();
    const availableMentors = dashboardData?.availableMentors ?? this.mentorsStore.mentors().length;
    const activeRequests = dashboardData?.activeRequests ?? this.activeRequestsCount();
    const skillMatches = dashboardData?.skillMatches ?? this.matchedRequestsCount();
    const learningStreak = dashboardData?.learningStreak ?? this.completedRequestsCount();
    const scheduledSessions = dashboardData?.scheduledSessions ?? this.scheduledSessionsCount();

    if (this.isMentor()) {
      return [
        {
          labelKey: 'app.dashboard.summary.assignedRequests',
          value: skillMatches.toString(),
          changeKey: skillMatches > 0
            ? 'app.dashboard.summary.assignedQueue'
            : 'app.dashboard.summary.noAssignedRequests',
          icon: 'assignment_ind',
          tone: 'purple'
        },
        {
          labelKey: 'app.dashboard.summary.scheduledSessions',
          value: scheduledSessions.toString(),
          changeKey: scheduledSessions > 0
            ? 'app.dashboard.summary.nextSessionReady'
            : 'app.dashboard.summary.noScheduledSessions',
          icon: 'event_available',
          tone: 'blue'
        },
        {
          labelKey: 'app.dashboard.summary.completedSessions',
          value: learningStreak.toString(),
          changeKey: learningStreak > 0
            ? 'app.dashboard.summary.completedSupport'
            : 'app.dashboard.summary.startMentoring',
          icon: 'verified',
          tone: 'pink'
        },
        {
          labelKey: 'app.dashboard.summary.focusSkills',
          value: this.focusSkills().length.toString(),
          changeKey: this.focusSkills().length > 0
            ? 'app.dashboard.summary.profileReady'
            : 'app.dashboard.summary.noFocusSkills',
          icon: 'psychology',
          tone: 'orange'
        }
      ];
    }

    if (this.isAdmin()) {
      return [
        {
          labelKey: 'app.dashboard.summary.availableMentors',
          value: availableMentors.toString(),
          changeKey: 'app.dashboard.summary.catalogReady',
          icon: 'groups',
          tone: 'purple'
        },
        {
          labelKey: 'app.dashboard.summary.adminActiveRequests',
          value: activeRequests.toString(),
          changeKey: activeRequests > 0
            ? 'app.dashboard.summary.adminQueue'
            : 'app.dashboard.summary.noActiveRequests',
          icon: 'assignment',
          tone: 'blue'
        },
        {
          labelKey: 'app.dashboard.summary.scheduledSessions',
          value: scheduledSessions.toString(),
          changeKey: scheduledSessions > 0
            ? 'app.dashboard.summary.nextSessionReady'
            : 'app.dashboard.summary.noScheduledSessions',
          icon: 'event_available',
          tone: 'pink'
        },
        {
          labelKey: 'app.dashboard.summary.adminMatches',
          value: skillMatches.toString(),
          changeKey: skillMatches > 0
            ? 'app.dashboard.summary.matchesFound'
            : 'app.dashboard.summary.noSkillMatches',
          icon: 'hub',
          tone: 'orange'
        }
      ];
    }

    return [
      {
        labelKey: 'app.dashboard.summary.availableMentors',
        value: availableMentors.toString(),
        changeKey: 'app.dashboard.summary.catalogReady',
        icon: 'groups',
        tone: 'purple'
      },
      {
        labelKey: 'app.dashboard.summary.activeRequests',
        value: activeRequests.toString(),
        changeKey: activeRequests > 0
          ? 'app.dashboard.summary.activeNow'
          : 'app.dashboard.summary.noActiveRequests',
        icon: 'assignment',
        tone: 'blue'
      },
      {
        labelKey: 'app.dashboard.summary.scheduledSessions',
        value: scheduledSessions.toString(),
        changeKey: scheduledSessions > 0
          ? 'app.dashboard.summary.nextSessionReady'
          : 'app.dashboard.summary.noScheduledSessions',
        icon: 'event_available',
        tone: 'pink'
      },
      {
        labelKey: 'app.dashboard.summary.learningStreak',
        value: learningStreak.toString(),
        changeKey: learningStreak > 0
          ? 'app.dashboard.summary.keepGoing'
          : 'app.dashboard.summary.startStreak',
        icon: 'local_fire_department',
        tone: 'orange'
      }
    ];
  });

  readonly nextSessions = computed<DashboardSession[]>(() => {
    const dashboardSessions = this.dashboardDataSignal()?.nextSessions;

    if (dashboardSessions?.length) {
      return dashboardSessions;
    }

    return this.requestsStore.requests()
      .filter(request => request.session?.status === 'Scheduled')
      .map(request => ({
        id: request.session?.id ?? 0,
        helpRequestId: request.id,
        requestTitle: request.titleKey,
        skill: request.skill,
        mentorName: request.mentorKey,
        studentName: request.studentName,
        scheduledAt: request.session?.scheduledAt ?? '',
        durationMinutes: request.session?.durationMinutes ?? 0,
        meetingLink: request.session?.meetingLink ?? '',
        status: request.session?.status ?? 'Scheduled'
      }))
      .filter(session => new Date(session.scheduledAt).getTime() >= Date.now() - 300000)
      .sort((firstSession, secondSession) => new Date(firstSession.scheduledAt).getTime() - new Date(secondSession.scheduledAt).getTime())
      .slice(0, 3);
  });

  readonly recommendedMentors = computed(() => {
    const dashboardMentors = this.dashboardDataSignal()?.recommendedMentors;

    if (dashboardMentors?.length) {
      return dashboardMentors;
    }

    const mentors = this.mentorsStore.mentors();

    return mentors
      .slice()
      .sort((firstMentor, secondMentor) => this.toMatchNumber(secondMentor.match) - this.toMatchNumber(firstMentor.match))
      .slice(0, 3);
  });

  readonly recentActivities = computed<DashboardActivity[]>(() => {
    const requests = this.dashboardDataSignal()?.recentActivity ?? this.requestsStore.requests().slice(0, 3);

    if (requests.length === 0 && (this.isMentor() || this.isAdmin())) {
      return [];
    }

    if (requests.length === 0) {
      return [
        {
          icon: 'auto_awesome',
          titleKey: 'app.dashboard.activities.newMatch.title',
          descriptionKey: 'app.dashboard.activities.newMatch.description',
          timeKey: 'app.dashboard.activities.newMatch.time'
        },
        {
          icon: 'assignment',
          titleKey: 'app.dashboard.activities.requestUpdated.title',
          descriptionKey: 'app.dashboard.activities.requestUpdated.description',
          timeKey: 'app.dashboard.activities.requestUpdated.time'
        },
        {
          icon: 'trending_up',
          titleKey: 'app.dashboard.activities.skillProgress.title',
          descriptionKey: 'app.dashboard.activities.skillProgress.description',
          timeKey: 'app.dashboard.activities.skillProgress.time'
        }
      ];
    }

    return requests.map(request => ({
      icon: this.getActivityIconByStatus(request.statusKey),
      titleKey: request.titleKey,
      descriptionKey: request.descriptionKey,
      timeKey: request.createdKey
    }));
  });

  readonly focusSkills = computed(() => {
    const dashboardSkills = this.dashboardDataSignal()?.focusSkills;

    if (dashboardSkills?.length) {
      return dashboardSkills.slice(0, 4);
    }

    const requests = this.requestsStore.requests();

    const skills = requests
      .map(request => request.skill)
      .filter(skill => Boolean(skill));

    const uniqueSkills = Array.from(new Set(skills));

    if (uniqueSkills.length === 0) {
      return [
        'Angular',
        'TypeScript',
        'ASP.NET Core',
        'SQL Server'
      ];
    }

    return uniqueSkills.slice(0, 4);
  });

  readonly learningProgressPercent = computed(() => {
    const requests = this.requestsStore.requests();

    if (requests.length === 0) {
      return 0;
    }

    return Math.round((this.completedRequestsCount() / requests.length) * 100);
  });

  /**
   * Loads data needed by the dashboard.
   */
  loadDashboard(): void {
    const currentUserKey = this.getCurrentUserKey();

    if (this.loadedUserKey !== currentUserKey) {
      this.loadedUserKey = currentUserKey;
      this.dashboardDataSignal.set(null);
    }

    this.mentorsStore.loadMentors();
    this.requestsStore.loadRequests();

    this.dashboardApi.getSummary().subscribe({
      next: dashboardData => this.dashboardDataSignal.set(dashboardData),
      error: () => this.dashboardDataSignal.set(null)
    });
  }

  private activeRequestsCount(): number {
    return this.requestsStore.requests().filter(request => {
      return request.statusKey === 'app.requests.status.pending'
        || request.statusKey === 'app.requests.status.matched'
        || request.statusKey === 'app.requests.status.inProgress';
    }).length;
  }

  private matchedRequestsCount(): number {
    return this.requestsStore.requests().filter(request => {
      return request.statusKey === 'app.requests.status.matched'
        || request.statusKey === 'app.requests.status.inProgress'
        || request.statusKey === 'app.requests.status.completed';
    }).length;
  }

  private completedRequestsCount(): number {
    return this.requestsStore.requests().filter(request => {
      return request.statusKey === 'app.requests.status.completed';
    }).length;
  }

  private getActivityIconByStatus(statusKey: string): string {
    const iconMap: Record<string, string> = {
      'app.requests.status.pending': 'schedule',
      'app.requests.status.matched': 'hub',
      'app.requests.status.inProgress': 'rocket_launch',
      'app.requests.status.completed': 'verified'
    };

    return iconMap[statusKey] ?? 'assignment';
  }

  private scheduledSessionsCount(): number {
    return this.requestsStore.requests().filter(request => {
      return request.session?.status === 'Scheduled'
        && new Date(request.session.scheduledAt).getTime() >= Date.now() - 300000;
    }).length;
  }

  private toMatchNumber(match: string): number {
    return Number(match.replace('%', ''));
  }

  private getCurrentUserKey(): string {
    const currentUser = this.tokenStorage.getUser();

    return currentUser?.id ? currentUser.id.toString() : currentUser?.email || 'guest';
  }
}
