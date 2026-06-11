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

import { RequestsStore } from '../../../application/requestsStore';
import { HelpRequest } from '../../../domain/model/helpRequest.entity';
import { MentorsStore } from '../../../../mentoring/application/mentorsStore';
import { Mentor } from '../../../../mentoring/domain/model/mentor.entity';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';
import { AuthStore } from '../../../../iam/application/authStore';
import { UserRole } from '../../../../iam/domain/model/userRole.enum';

interface MentorCalendarDay {
  dateKey: string;
  dayLabel: string;
  sessions: HelpRequest[];
}

interface MentorQueueItem {
  request: HelpRequest;
  icon: string;
  tone: string;
  titleKey: string;
  descriptionKey: string;
}

/**
 * Requests page for SkillMatch.
 *
 * @remarks
 * Displays academic help requests using the requests application store.
 * It supports real filter interaction with Angular Signals.
 *
 * @example
 * <app-requests-page />
 */
@Component({
  selector: 'app-requests-page',
  imports: [
    RouterLink,
    MatButton,
    MatCard,
    MatCardContent,
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './requests-page.html',
  styleUrl: './requests-page.css'
})
export class RequestsPage implements OnInit {
  private readonly requestsStore = inject(RequestsStore);
  private readonly mentorsStore = inject(MentorsStore);
  private readonly feedbackStore = inject(FeedbackStore);
  private readonly authStore = inject(AuthStore);
  readonly isLoading = signal(true);

  get summaryCards() {
    return this.requestsStore.summaryCards();
  }

  get filters() {
    return this.requestsStore.filters();
  }

  get requests() {
    return this.requestsStore.filteredRequests();
  }

  get allRequests() {
    return this.requestsStore.requests();
  }

  get activeRequestsCount() {
    return this.requestsStore.activeRequestsCount();
  }

  get mentorAssignedCount() {
    return this.allRequests.filter(request => request.statusKey === 'app.requests.status.matched').length;
  }

  get mentorInProgressCount() {
    return this.allRequests.filter(request => request.statusKey === 'app.requests.status.inProgress').length;
  }

  get mentorCompletedCount() {
    return this.allRequests.filter(request => request.statusKey === 'app.requests.status.completed').length;
  }

  get mentorWaitingCount() {
    return this.allRequests.filter(request => this.isRequestAssignedToCurrentMentor(request) && this.mentorNeedsStudentSchedule(request)).length;
  }

  get mentorReadyCount() {
    return this.allRequests.filter(request => this.isRequestAssignedToCurrentMentor(request) && this.canStartSession(request)).length;
  }

  get mentorActiveCount() {
    return this.allRequests.filter(request => this.isRequestAssignedToCurrentMentor(request) && this.canCompleteSession(request)).length;
  }

  get mentorPriorityQueue(): MentorQueueItem[] {
    return this.allRequests
      .filter(request => this.isRequestAssignedToCurrentMentor(request)
        && (request.statusKey === 'app.requests.status.matched'
          || request.statusKey === 'app.requests.status.inProgress'))
      .sort((firstRequest, secondRequest) => {
        return this.getMentorQueuePriority(firstRequest) - this.getMentorQueuePriority(secondRequest);
      })
      .slice(0, 4)
      .map(request => ({
        request,
        icon: this.getMentorQueueIcon(request),
        tone: this.getMentorQueueTone(request),
        titleKey: this.getMentorQueueTitleKey(request),
        descriptionKey: this.getMentorQueueDescriptionKey(request)
      }));
  }

  get nextMentorSessions() {
    return this.allRequests
      .filter(request => request.session?.status === 'Scheduled')
      .filter(request => new Date(request.session?.scheduledAt ?? '').getTime() >= Date.now() - 300000)
      .sort((firstRequest, secondRequest) => {
        return new Date(firstRequest.session?.scheduledAt ?? '').getTime()
          - new Date(secondRequest.session?.scheduledAt ?? '').getTime();
      })
      .slice(0, 3);
  }

  get mentorCalendarDays(): MentorCalendarDay[] {
    const groupedSessions = new Map<string, HelpRequest[]>();

    this.allRequests
      .filter(request => request.session?.status === 'Scheduled')
      .filter(request => new Date(request.session?.scheduledAt ?? '').getTime() >= Date.now() - 300000)
      .sort((firstRequest, secondRequest) => {
        return new Date(firstRequest.session?.scheduledAt ?? '').getTime()
          - new Date(secondRequest.session?.scheduledAt ?? '').getTime();
      })
      .forEach(request => {
        const date = new Date(request.session?.scheduledAt ?? '');
        const dateKey = date.toISOString().slice(0, 10);
        const currentSessions = groupedSessions.get(dateKey) ?? [];

        groupedSessions.set(dateKey, [...currentSessions, request]);
      });

    return Array.from(groupedSessions.entries()).slice(0, 4).map(([dateKey, sessions]) => ({
      dateKey,
      dayLabel: this.formatCalendarDay(sessions[0].session?.scheduledAt ?? dateKey),
      sessions
    }));
  }

  get mentorSessionHistory() {
    return this.allRequests
      .filter(request => request.session?.status === 'Completed' || request.session?.status === 'Cancelled')
      .sort((firstRequest, secondRequest) => {
        return new Date(secondRequest.session?.updatedAt ?? secondRequest.session?.scheduledAt ?? '').getTime()
          - new Date(firstRequest.session?.updatedAt ?? firstRequest.session?.scheduledAt ?? '').getTime();
      })
      .slice(0, 4);
  }

  get isMentor() {
    return this.authStore.currentRole() === UserRole.Mentor;
  }

  get isStudent() {
    return this.authStore.currentRole() === UserRole.Student;
  }

  get isAdmin() {
    return this.authStore.currentRole() === UserRole.Admin;
  }

  get heroEyebrowKey() {
    if (this.isAdmin) {
      return 'app.requests.hero.adminEyebrow';
    }

    return this.isMentor ? 'app.requests.hero.mentorEyebrow' : 'app.requests.hero.eyebrow';
  }

  get heroTitleKey() {
    if (this.isAdmin) {
      return 'app.requests.hero.adminTitle';
    }

    return this.isMentor ? 'app.requests.hero.mentorTitle' : 'app.requests.hero.title';
  }

  get heroDescriptionKey() {
    if (this.isAdmin) {
      return 'app.requests.hero.adminDescription';
    }

    return this.isMentor ? 'app.requests.hero.mentorDescription' : 'app.requests.hero.description';
  }

  get insightsEyebrowKey() {
    if (this.isAdmin) {
      return 'app.requests.adminInsights.eyebrow';
    }

    return this.isMentor ? 'app.requests.mentorInsights.eyebrow' : 'app.requests.insights.eyebrow';
  }

  get insightsTitleKey() {
    if (this.isAdmin) {
      return 'app.requests.adminInsights.title';
    }

    return this.isMentor ? 'app.requests.mentorInsights.title' : 'app.requests.insights.title';
  }

  get insightsDescriptionKey() {
    if (this.isAdmin) {
      return 'app.requests.adminInsights.description';
    }

    return this.isMentor ? 'app.requests.mentorInsights.description' : 'app.requests.insights.description';
  }

  get insightsTipDescriptionKey() {
    if (this.isAdmin) {
      return 'app.requests.adminInsights.tipDescription';
    }

    return this.isMentor ? 'app.requests.mentorInsights.tipDescription' : 'app.requests.insights.tipDescription';
  }

  ngOnInit(): void {
    this.requestsStore.loadRequests();
    this.mentorsStore.loadMentors();
    window.setTimeout(() => this.isLoading.set(false), 560);
  }

  selectFilter(filterKey: string): void {
    this.requestsStore.selectFilter(filterKey);
  }

  canFindMentor(request: HelpRequest): boolean {
    return this.isStudent
      && request.statusKey === 'app.requests.status.pending'
      && request.mentorKey === 'app.requests.mentorNames.notAssigned';
  }

  canEdit(request: HelpRequest): boolean {
    return this.isStudent
      && (request.statusKey === 'app.requests.status.pending'
        || request.statusKey === 'app.requests.status.matched');
  }

  canDelete(request: HelpRequest): boolean {
    return this.isStudent
      && (request.statusKey === 'app.requests.status.pending'
        || request.statusKey === 'app.requests.status.matched')
      && request.session?.status !== 'Scheduled';
  }

  assignMentor(request: HelpRequest): void {
    if (!this.canFindMentor(request)) {
      return;
    }

    this.requestsStore.assignMentor(request.id);
    this.feedbackStore.show('app.feedback.mentorAssigned', 'hub', 'success');
  }

  deleteRequest(request: HelpRequest): void {
    if (!this.canDelete(request)) {
      return;
    }

    this.requestsStore.deleteRequest(request.id).subscribe(() => {
      this.feedbackStore.show('app.feedback.requestDeleted', 'delete', 'info');
    });
  }

  canStartSession(request: HelpRequest): boolean {
    return this.isMentor
      && this.isRequestAssignedToCurrentMentor(request)
      && request.statusKey === 'app.requests.status.matched'
      && request.session?.status === 'Scheduled';
  }

  needsSessionSchedule(request: HelpRequest): boolean {
    return this.isStudent
      && request.statusKey === 'app.requests.status.matched'
      && (!request.session || request.session.status === 'Cancelled');
  }

  mentorNeedsStudentSchedule(request: HelpRequest): boolean {
    return this.isMentor
      && this.isRequestAssignedToCurrentMentor(request)
      && request.statusKey === 'app.requests.status.matched'
      && (!request.session || request.session.status === 'Cancelled');
  }

  canCompleteSession(request: HelpRequest): boolean {
    return this.isMentor
      && this.isRequestAssignedToCurrentMentor(request)
      && request.statusKey === 'app.requests.status.inProgress';
  }

  markInProgress(request: HelpRequest): void {
    if (!this.canStartSession(request)) {
      return;
    }

    this.requestsStore.markInProgress(request.id);
    this.feedbackStore.show('app.feedback.requestInProgress', 'rocket_launch', 'info');
  }

  completeRequest(request: HelpRequest): void {
    if (!this.canCompleteSession(request)) {
      return;
    }

    this.requestsStore.completeRequest(request.id);
    this.feedbackStore.show('app.feedback.requestCompleted', 'verified', 'success');
  }

  getStudentName(request: HelpRequest): string {
    return request.studentName || `Student #${request.studentUserId}`;
  }

  getStudentInitials(request: HelpRequest): string {
    return this.getStudentName(request)
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(namePart => namePart[0]?.toUpperCase())
      .join('');
  }

  formatSessionDate(scheduledAt: string): string {
    return new Intl.DateTimeFormat(navigator.language || 'en', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(scheduledAt));
  }

  formatFullSessionDate(scheduledAt: string): string {
    return new Intl.DateTimeFormat(navigator.language || 'en', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(scheduledAt));
  }

  isRequestAssignedToCurrentMentor(request: HelpRequest): boolean {
    const mentor = this.getAssignedMentor(request);
    const currentUser = this.authStore.currentUser();

    return Boolean(mentor && currentUser && (
      (mentor.userId > 0 && mentor.userId === currentUser.id)
      || mentor.name === currentUser.fullName
    ));
  }

  private getAssignedMentor(request: HelpRequest): Mentor | undefined {
    if (request.mentorProfileId) {
      return this.mentorsStore.getMentorById(request.mentorProfileId);
    }

    const mentorNameMap: Record<string, string> = {
      'app.requests.mentorNames.camila': 'Camila Torres',
      'app.requests.mentorNames.mateo': 'Mateo Rivera',
      'app.requests.mentorNames.lucia': 'Lucía Mendoza',
      'app.requests.mentorNames.diego': 'Diego Salazar'
    };

    const mentorName = mentorNameMap[request.mentorKey] ?? request.mentorKey;

    return this.mentorsStore.getMentorByName(mentorName);
  }

  formatSessionTime(scheduledAt: string): string {
    return new Intl.DateTimeFormat(navigator.language || 'en', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(scheduledAt));
  }

  getSessionCountdown(scheduledAt: string): string {
    const minutesUntilSession = Math.max(0, Math.round((new Date(scheduledAt).getTime() - Date.now()) / 60000));

    if (minutesUntilSession < 60) {
      return `${minutesUntilSession} min`;
    }

    const hours = Math.floor(minutesUntilSession / 60);
    const minutes = minutesUntilSession % 60;

    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  getSessionStatusKey(status: string): string {
    const statusMap: Record<string, string> = {
      Scheduled: 'app.requests.detail.session.status.scheduled',
      Completed: 'app.requests.detail.session.status.completed',
      Cancelled: 'app.requests.detail.session.status.cancelled'
    };

    return statusMap[status] ?? 'app.requests.detail.session.status.scheduled';
  }

  private formatCalendarDay(scheduledAt: string): string {
    return new Intl.DateTimeFormat(navigator.language || 'en', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(new Date(scheduledAt));
  }

  private getMentorQueuePriority(request: HelpRequest): number {
    if (this.canCompleteSession(request)) {
      return 0;
    }

    if (this.canStartSession(request)) {
      return 1;
    }

    if (this.mentorNeedsStudentSchedule(request)) {
      return 2;
    }

    return 3;
  }

  private getMentorQueueIcon(request: HelpRequest): string {
    if (this.canCompleteSession(request)) {
      return 'task_alt';
    }

    if (this.canStartSession(request)) {
      return 'play_circle';
    }

    if (this.mentorNeedsStudentSchedule(request)) {
      return 'hourglass_empty';
    }

    return 'assignment';
  }

  private getMentorQueueTone(request: HelpRequest): string {
    if (this.canCompleteSession(request)) {
      return 'active';
    }

    if (this.canStartSession(request)) {
      return 'ready';
    }

    if (this.mentorNeedsStudentSchedule(request)) {
      return 'waiting';
    }

    return 'neutral';
  }

  private getMentorQueueTitleKey(request: HelpRequest): string {
    if (this.canCompleteSession(request)) {
      return 'app.requests.mentorActionCenter.activeTitle';
    }

    if (this.canStartSession(request)) {
      return 'app.requests.mentorActionCenter.readyTitle';
    }

    if (this.mentorNeedsStudentSchedule(request)) {
      return 'app.requests.mentorActionCenter.waitingTitle';
    }

    return 'app.requests.mentorActionCenter.reviewTitle';
  }

  private getMentorQueueDescriptionKey(request: HelpRequest): string {
    if (this.canCompleteSession(request)) {
      return 'app.requests.mentorActionCenter.activeDescription';
    }

    if (this.canStartSession(request)) {
      return 'app.requests.mentorActionCenter.readyDescription';
    }

    if (this.mentorNeedsStudentSchedule(request)) {
      return 'app.requests.mentorActionCenter.waitingDescription';
    }

    return 'app.requests.mentorActionCenter.reviewDescription';
  }
}
