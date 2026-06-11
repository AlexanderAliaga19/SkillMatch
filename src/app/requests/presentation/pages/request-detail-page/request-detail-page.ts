/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';

import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { RequestsStore } from '../../../application/requestsStore';
import { HelpRequest } from '../../../domain/model/helpRequest.entity';
import { MentorsStore } from '../../../../mentoring/application/mentorsStore';
import { Mentor, MentorAvailabilitySlot } from '../../../../mentoring/domain/model/mentor.entity';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';
import { AuthStore } from '../../../../iam/application/authStore';
import { UserRole } from '../../../../iam/domain/model/userRole.enum';

/**
 * Request detail page for SkillMatch.
 *
 * @remarks
 * Displays full information about an academic help request and allows the user
 * to update the request status while the backend is not connected yet.
 *
 * @example
 * <app-request-detail-page />
 */
@Component({
  selector: 'app-request-detail-page',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButton,
    MatCard,
    MatCardContent,
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './request-detail-page.html',
  styleUrl: './request-detail-page.css'
})
export class RequestDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly requestsStore = inject(RequestsStore);
  private readonly mentorsStore = inject(MentorsStore);
  private readonly feedbackStore = inject(FeedbackStore);
  private readonly authStore = inject(AuthStore);

  private readonly requestIdSignal = signal(0);
  readonly matchingState = signal<'idle' | 'matching' | 'matched'>('idle');
  readonly matchingStepIndex = signal(0);
  readonly reviewRating = signal(5);
  readonly isSubmittingReview = signal(false);
  readonly isSavingSession = signal(false);
  readonly sessionErrorKey = signal<string | null>(null);
  private readonly sessionFormHydrated = signal(false);
  readonly reviewComment = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(12)]
  });

  readonly sessionForm = new FormGroup({
    scheduledAt: new FormControl(this.getDefaultSessionDateTime(), {
      nonNullable: true,
      validators: [Validators.required]
    }),
    durationMinutes: new FormControl(60, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(30), Validators.max(180)]
    }),
    meetingLink: new FormControl('', {
      nonNullable: true
    }),
    notes: new FormControl('', {
      nonNullable: true
    })
  });

  private readonly sessionFormEffect = effect(() => {
    const session = this.request()?.session;

    if (!session || this.sessionFormHydrated()) {
      return;
    }

    this.sessionForm.patchValue({
      scheduledAt: this.toLocalInputValue(session.scheduledAt),
      durationMinutes: session.durationMinutes,
      meetingLink: session.meetingLink,
      notes: session.notes
    });
    this.sessionFormHydrated.set(true);
  });

  private readonly suggestedSessionEffect = effect(() => {
    const request = this.request();
    const mentor = this.assignedMentor();
    const firstSlot = mentor?.availabilitySlots[0];

    if (!request || request.session || this.sessionFormHydrated() || !firstSlot || !this.isStudent() || !this.isMatched()) {
      return;
    }

    this.applySuggestedSlot(firstSlot);
    this.sessionFormHydrated.set(true);
  });

  readonly request = computed<HelpRequest | undefined>(() => {
    return this.requestsStore.getRequestById(this.requestIdSignal());
  });

  readonly assignedMentor = computed<Mentor | undefined>(() => {
    const request = this.request();

    if (!request || request.mentorKey === 'app.requests.mentorNames.notAssigned') {
      return undefined;
    }

    if (request.mentorProfileId) {
      return this.mentorsStore.getMentorById(request.mentorProfileId);
    }

    const mentorName = this.getMentorNameByKey(request.mentorKey);

    return this.mentorsStore.getMentorByName(mentorName);
  });

  readonly hasAssignedMentor = computed(() => {
    return Boolean(this.assignedMentor());
  });

  readonly isAssignedToCurrentMentor = computed(() => {
    const mentor = this.assignedMentor();
    const currentUser = this.authStore.currentUser();

    return Boolean(mentor && currentUser && (
      (mentor.userId > 0 && mentor.userId === currentUser.id)
      || mentor.name === currentUser.fullName
    ));
  });

  readonly canFindMentor = computed(() => {
    return this.isStudent()
      && this.isPending()
      && !this.hasAssignedMentor()
      && this.matchingState() !== 'matching';
  });

  readonly isMentor = computed(() => {
    return this.authStore.currentRole() === UserRole.Mentor;
  });

  readonly isStudent = computed(() => {
    return this.authStore.currentRole() === UserRole.Student;
  });

  readonly isAdmin = computed(() => {
    return this.authStore.currentRole() === UserRole.Admin;
  });

  readonly isPending = computed(() => {
    return this.request()?.statusKey === 'app.requests.status.pending';
  });

  readonly heroEyebrowKey = computed(() => {
    if (this.isAdmin()) {
      return 'app.requests.detail.hero.adminEyebrow';
    }

    return this.isMentor() ? 'app.requests.detail.hero.mentorEyebrow' : 'app.requests.detail.hero.eyebrow';
  });

  readonly heroDescriptionKey = computed(() => {
    if (this.isAdmin()) {
      return 'app.requests.detail.hero.adminDescription';
    }

    return this.isMentor() ? 'app.requests.detail.hero.mentorDescription' : 'app.requests.detail.hero.description';
  });

  readonly isMatched = computed(() => {
    return this.request()?.statusKey === 'app.requests.status.matched';
  });

  readonly isInProgress = computed(() => {
    return this.request()?.statusKey === 'app.requests.status.inProgress';
  });

  readonly isCompleted = computed(() => {
    return this.request()?.statusKey === 'app.requests.status.completed';
  });

  readonly canEdit = computed(() => {
    return this.isStudent() && (this.isPending() || this.isMatched());
  });

  readonly canScheduleSession = computed(() => {
    const session = this.request()?.session;

    return this.isStudent()
      && this.hasAssignedMentor()
      && this.isMatched()
      && (!session || session.status === 'Cancelled');
  });

  readonly canRescheduleSession = computed(() => {
    const session = this.request()?.session;

    return this.isStudent()
      && this.hasAssignedMentor()
      && !this.isCompleted()
      && session?.status === 'Scheduled';
  });

  readonly canStartSession = computed(() => {
    return this.isMentor()
      && this.isAssignedToCurrentMentor()
      && this.isMatched()
      && this.request()?.session?.status === 'Scheduled';
  });

  readonly canCompleteSession = computed(() => {
    return this.isMentor() && this.isAssignedToCurrentMentor() && this.isInProgress();
  });

  readonly isAwaitingStudentSchedule = computed(() => {
    const session = this.request()?.session;

    return this.isMentor()
      && this.isAssignedToCurrentMentor()
      && this.isMatched()
      && this.hasAssignedMentor()
      && (!session || session.status === 'Cancelled');
  });

  readonly canShowMentorWorkflow = computed(() => {
    return this.isMentor()
      && this.isAssignedToCurrentMentor()
      && this.hasAssignedMentor()
      && (this.isMatched() || this.isInProgress() || this.isCompleted());
  });

  readonly mentorWorkflowTitleKey = computed(() => {
    if (this.isCompleted()) {
      return 'app.requests.detail.workflow.completedTitle';
    }

    if (this.isInProgress()) {
      return 'app.requests.detail.workflow.activeTitle';
    }

    if (this.canStartSession()) {
      return 'app.requests.detail.workflow.readyTitle';
    }

    return 'app.requests.detail.workflow.waitingTitle';
  });

  readonly mentorWorkflowDescriptionKey = computed(() => {
    if (this.isCompleted()) {
      return 'app.requests.detail.workflow.completedDescription';
    }

    if (this.isInProgress()) {
      return 'app.requests.detail.workflow.activeDescription';
    }

    if (this.canStartSession()) {
      return 'app.requests.detail.workflow.readyDescription';
    }

    return 'app.requests.detail.workflow.waitingDescription';
  });

  readonly mentorNextActionIcon = computed(() => {
    if (this.isCompleted()) {
      return 'verified';
    }

    if (this.canCompleteSession()) {
      return 'task_alt';
    }

    if (this.canStartSession()) {
      return 'play_circle';
    }

    if (this.isAwaitingStudentSchedule()) {
      return 'hourglass_empty';
    }

    return 'assignment';
  });

  readonly mentorNextActionTone = computed(() => {
    if (this.isCompleted()) {
      return 'completed';
    }

    if (this.canCompleteSession()) {
      return 'active';
    }

    if (this.canStartSession()) {
      return 'ready';
    }

    if (this.isAwaitingStudentSchedule()) {
      return 'waiting';
    }

    return 'neutral';
  });

  readonly mentorNextActionTitleKey = computed(() => {
    if (this.isCompleted()) {
      return 'app.requests.detail.mentorNextAction.completedTitle';
    }

    if (this.canCompleteSession()) {
      return 'app.requests.detail.mentorNextAction.activeTitle';
    }

    if (this.canStartSession()) {
      return 'app.requests.detail.mentorNextAction.readyTitle';
    }

    if (this.isAwaitingStudentSchedule()) {
      return 'app.requests.detail.mentorNextAction.waitingTitle';
    }

    return 'app.requests.detail.mentorNextAction.reviewTitle';
  });

  readonly mentorNextActionDescriptionKey = computed(() => {
    if (this.isCompleted()) {
      return 'app.requests.detail.mentorNextAction.completedDescription';
    }

    if (this.canCompleteSession()) {
      return 'app.requests.detail.mentorNextAction.activeDescription';
    }

    if (this.canStartSession()) {
      return 'app.requests.detail.mentorNextAction.readyDescription';
    }

    if (this.isAwaitingStudentSchedule()) {
      return 'app.requests.detail.mentorNextAction.waitingDescription';
    }

    return 'app.requests.detail.mentorNextAction.reviewDescription';
  });

  readonly sessionStateTitleKey = computed(() => {
    const request = this.request();

    if (request?.session?.status === 'Completed') {
      return 'app.requests.detail.session.completedTitle';
    }

    if (this.isInProgress()) {
      return 'app.requests.detail.session.activeTitle';
    }

    return 'app.requests.detail.session.upcomingTitle';
  });

  readonly sessionStateDescriptionKey = computed(() => {
    const request = this.request();

    if (request?.session?.status === 'Completed') {
      return 'app.requests.detail.session.completedDescription';
    }

    if (this.isInProgress()) {
      return 'app.requests.detail.session.activeDescription';
    }

    return 'app.requests.detail.session.upcomingDescription';
  });

  readonly sessionStateClass = computed(() => {
    const request = this.request();

    if (request?.session?.status === 'Completed') {
      return 'completed';
    }

    if (this.isInProgress()) {
      return 'active';
    }

    return 'upcoming';
  });

  readonly canDelete = computed(() => {
    const request = this.request();

    return Boolean(request)
      && this.isStudent()
      && (this.isPending() || this.isMatched())
      && request?.session?.status !== 'Scheduled';
  });

  readonly canReview = computed(() => {
    const request = this.request();

    return Boolean(request)
      && this.isStudent()
      && this.isCompleted()
      && !request?.review
      && this.hasAssignedMentor();
  });

  readonly hasScheduledSession = computed(() => {
    return this.request()?.session?.status === 'Scheduled';
  });

  readonly canShowStudentWorkflow = computed(() => {
    return this.isStudent()
      && (this.isPending() || this.isMatched() || this.isInProgress() || this.isCompleted());
  });

  readonly studentWorkflowTitleKey = computed(() => {
    if (this.isCompleted() && this.request()?.review) {
      return 'app.requests.detail.studentWorkflow.reviewedTitle';
    }

    if (this.canReview()) {
      return 'app.requests.detail.studentWorkflow.reviewTitle';
    }

    if (this.isInProgress()) {
      return 'app.requests.detail.studentWorkflow.activeTitle';
    }

    if (this.hasScheduledSession()) {
      return 'app.requests.detail.studentWorkflow.readyTitle';
    }

    if (this.canScheduleSession()) {
      return 'app.requests.detail.studentWorkflow.scheduleTitle';
    }

    if (this.isPending()) {
      return 'app.requests.detail.studentWorkflow.matchTitle';
    }

    return 'app.requests.detail.studentWorkflow.waitingTitle';
  });

  readonly studentWorkflowDescriptionKey = computed(() => {
    if (this.isCompleted() && this.request()?.review) {
      return 'app.requests.detail.studentWorkflow.reviewedDescription';
    }

    if (this.canReview()) {
      return 'app.requests.detail.studentWorkflow.reviewDescription';
    }

    if (this.isInProgress()) {
      return 'app.requests.detail.studentWorkflow.activeDescription';
    }

    if (this.hasScheduledSession()) {
      return 'app.requests.detail.studentWorkflow.readyDescription';
    }

    if (this.canScheduleSession()) {
      return 'app.requests.detail.studentWorkflow.scheduleDescription';
    }

    if (this.isPending()) {
      return 'app.requests.detail.studentWorkflow.matchDescription';
    }

    return 'app.requests.detail.studentWorkflow.waitingDescription';
  });

  readonly timelineItems = [
    {
      icon: 'add_task',
      titleKey: 'app.requests.detail.timeline.created',
      descriptionKey: 'app.requests.detail.timeline.createdDescription'
    },
    {
      icon: 'hub',
      titleKey: 'app.requests.detail.timeline.matching',
      descriptionKey: 'app.requests.detail.timeline.matchingDescription'
    },
    {
      icon: 'school',
      titleKey: 'app.requests.detail.timeline.mentorAssigned',
      descriptionKey: 'app.requests.detail.timeline.mentorAssignedDescription'
    }
  ];

  get nextSteps() {
    if (this.isAdmin()) {
      return [
        'app.requests.detail.nextSteps.adminAuditStatus',
        'app.requests.detail.nextSteps.adminCheckSession',
        'app.requests.detail.nextSteps.adminReviewMentor'
      ];
    }

    if (this.isMentor()) {
      return [
        'app.requests.detail.nextSteps.mentorReviewContext',
        'app.requests.detail.nextSteps.mentorStartSession',
        'app.requests.detail.nextSteps.mentorCloseLoop'
      ];
    }

    return [
      'app.requests.detail.nextSteps.prepareContext',
      'app.requests.detail.nextSteps.shareCode',
      'app.requests.detail.nextSteps.defineGoal'
    ];
  }

  readonly matchingSteps = [
    {
      icon: 'psychology',
      labelKey: 'app.requests.detail.matching.steps.skill'
    },
    {
      icon: 'event_available',
      labelKey: 'app.requests.detail.matching.steps.availability'
    },
    {
      icon: 'verified',
      labelKey: 'app.requests.detail.matching.steps.compatibility'
    }
  ];

  ngOnInit(): void {
    this.requestsStore.loadRequests();
    this.mentorsStore.loadMentors();

    this.requestIdSignal.set(Number(this.route.snapshot.paramMap.get('id')));
  }

  assignMentor(): void {
    if (!this.canFindMentor()) {
      return;
    }

    this.matchingState.set('matching');
    this.matchingStepIndex.set(0);

    window.setTimeout(() => this.matchingStepIndex.set(1), 420);
    window.setTimeout(() => this.matchingStepIndex.set(2), 860);
    window.setTimeout(() => {
      this.requestsStore.assignMentor(this.requestIdSignal());
      this.matchingState.set('matched');
      this.feedbackStore.show('app.feedback.mentorAssigned', 'hub', 'success');
    }, 1250);
  }

  markInProgress(): void {
    if (!this.canStartSession()) {
      this.feedbackStore.show('app.feedback.sessionRequired', 'event', 'info');
      return;
    }

    this.requestsStore.markInProgress(this.requestIdSignal());
    this.feedbackStore.show('app.feedback.requestInProgress', 'rocket_launch', 'info');
  }

  submitSession(): void {
    const request = this.request();
    this.sessionErrorKey.set(null);

    if (!(this.canScheduleSession() || this.canRescheduleSession())) {
      const errorKey = this.getSchedulingUnavailableKey();

      this.sessionErrorKey.set(errorKey);
      this.feedbackStore.show(errorKey, 'event_busy', 'warning');
      return;
    }

    if (!request || this.sessionForm.invalid) {
      this.sessionForm.markAllAsTouched();
      this.sessionErrorKey.set('app.requests.detail.session.form.invalid');
      this.feedbackStore.show('app.feedback.sessionFormInvalid', 'error', 'warning');
      return;
    }

    const validationErrorKey = this.getSessionValidationErrorKey();

    if (validationErrorKey) {
      this.sessionErrorKey.set(validationErrorKey);
      this.feedbackStore.show(validationErrorKey, 'event_busy', 'warning');
      return;
    }

    this.isSavingSession.set(true);
    this.requestsStore.scheduleSession(request.id, {
      scheduledAt: this.getScheduledAtPayload(),
      durationMinutes: this.sessionForm.controls.durationMinutes.value,
      meetingLink: this.sessionForm.controls.meetingLink.value.trim(),
      notes: this.sessionForm.controls.notes.value.trim()
    })
      .pipe(finalize(() => this.isSavingSession.set(false)))
      .subscribe({
        next: () => {
          this.sessionFormHydrated.set(false);
          this.feedbackStore.show('app.feedback.sessionScheduled', 'event_available', 'success');
        },
        error: error => {
          const errorKey = this.getSessionErrorKey(error);

          this.sessionErrorKey.set(errorKey);
          this.feedbackStore.show(errorKey, 'event_busy', 'warning');
        }
      });
  }

  cancelSession(): void {
    const request = this.request();

    if (!request?.session || !this.canRescheduleSession()) {
      return;
    }

    this.isSavingSession.set(true);
    this.requestsStore.cancelSession(request.id)
      .pipe(finalize(() => this.isSavingSession.set(false)))
      .subscribe({
        next: () => {
          this.sessionFormHydrated.set(false);
          this.feedbackStore.show('app.feedback.sessionCancelled', 'event_busy', 'info');
        },
        error: () => {
          this.feedbackStore.show('app.feedback.sessionCancelFailed', 'event_busy', 'warning');
        }
      });
  }

  scrollToSection(sectionId: string): void {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  completeRequest(): void {
    if (!this.canCompleteSession()) {
      return;
    }

    this.requestsStore.completeRequest(this.requestIdSignal());
    this.feedbackStore.show('app.feedback.requestCompleted', 'verified', 'success');
  }

  selectReviewRating(rating: number): void {
    this.reviewRating.set(rating);
  }

  submitReview(): void {
    const request = this.request();

    if (!request || !this.canReview()) {
      return;
    }

    if (this.reviewComment.invalid) {
      this.reviewComment.markAsTouched();
      this.feedbackStore.show('app.feedback.reviewFormInvalid', 'rate_review', 'warning');
      return;
    }

    this.isSubmittingReview.set(true);
    this.requestsStore.submitReview(request.id, this.reviewRating(), this.reviewComment.value)
      .pipe(finalize(() => this.isSubmittingReview.set(false)))
      .subscribe(() => {
        this.mentorsStore.reloadMentors();
        this.feedbackStore.show('app.feedback.reviewSubmitted', 'star', 'success');
      });
  }

  deleteRequest(): void {
    if (!this.canDelete()) {
      return;
    }

    this.requestsStore.deleteRequest(this.requestIdSignal()).subscribe(() => {
      this.feedbackStore.show('app.feedback.requestDeleted', 'delete', 'info');
      this.router.navigateByUrl('/requests');
    });
  }

  private getMentorNameByKey(mentorKey: string): string {
    const mentorMap: Record<string, string> = {
      'app.requests.mentorNames.camila': 'Camila Torres',
      'app.requests.mentorNames.mateo': 'Mateo Rivera',
      'app.requests.mentorNames.lucia': 'Lucía Mendoza',
      'app.requests.mentorNames.diego': 'Diego Salazar'
    };

    return mentorMap[mentorKey] ?? mentorKey;
  }

  private getSessionErrorKey(error: unknown): string {
    const errorBody = (error as { error?: unknown })?.error;
    const message = typeof errorBody === 'string'
      ? errorBody.toLowerCase()
      : (
        (errorBody as { message?: string; title?: string })?.message
        ?? (errorBody as { message?: string; title?: string })?.title
        ?? (error as { message?: string })?.message
        ?? ''
      ).toLowerCase();

    if (message.includes('availability')) {
      return 'app.feedback.sessionAvailabilityFailed';
    }

    if (message.includes('overlap') || message.includes('another scheduled session')) {
      return 'app.feedback.sessionConflictFailed';
    }

    if (message.includes('future')) {
      return 'app.feedback.sessionFutureFailed';
    }

    if (message.includes('only matched') || message.includes('assigned mentor')) {
      return 'app.feedback.sessionStateFailed';
    }

    if (message.includes('forbid') || message.includes('forbidden') || message.includes('unauthorized')) {
      return 'app.feedback.sessionPermissionFailed';
    }

    return 'app.feedback.sessionScheduleFailed';
  }

  private getSessionValidationErrorKey(): string | null {
    const scheduledAtValue = this.sessionForm.controls.scheduledAt.value;
    const durationMinutes = this.sessionForm.controls.durationMinutes.value;
    const scheduledAt = new Date(scheduledAtValue);

    if (Number.isNaN(scheduledAt.getTime()) || !durationMinutes) {
      return 'app.requests.detail.session.form.invalid';
    }

    if (durationMinutes < 30 || durationMinutes > 180) {
      return 'app.requests.detail.session.form.durationInvalid';
    }

    if (scheduledAt.getTime() <= Date.now() + 60000) {
      return 'app.feedback.sessionFutureFailed';
    }

    return null;
  }

  private getScheduledAtPayload(): string {
    const scheduledAt = this.sessionForm.controls.scheduledAt.value;

    return scheduledAt.length === 16 ? `${scheduledAt}:00` : scheduledAt;
  }

  private getSchedulingUnavailableKey(): string {
    if (!this.isStudent()) {
      return 'app.feedback.sessionPermissionFailed';
    }

    if (!this.hasAssignedMentor()) {
      return 'app.feedback.sessionStateFailed';
    }

    if (!this.isMatched()) {
      return 'app.feedback.sessionStateFailed';
    }

    return 'app.feedback.sessionScheduleFailed';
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
      weekday: 'short',
      month: 'short',
      day: 'numeric',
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

  applySuggestedSlot(slot: MentorAvailabilitySlot): void {
    this.sessionForm.patchValue({
      scheduledAt: this.toLocalInputValue(this.getNextSlotDate(slot).toISOString()),
      durationMinutes: this.getSlotDuration(slot)
    });
    this.sessionErrorKey.set(null);
  }

  getDayLabelKey(day: string): string {
    return `app.profile.days.${day.toLowerCase()}`;
  }

  getSessionStatusKey(status: string): string {
    const statusMap: Record<string, string> = {
      Scheduled: 'app.requests.detail.session.status.scheduled',
      Completed: 'app.requests.detail.session.status.completed',
      Cancelled: 'app.requests.detail.session.status.cancelled'
    };

    return statusMap[status] ?? 'app.requests.detail.session.status.scheduled';
  }

  private getDefaultSessionDateTime(): string {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(19, 0, 0, 0);

    return this.toLocalInputValue(date.toISOString());
  }

  private toLocalInputValue(dateValue: string): string {
    const date = new Date(dateValue);
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  private getNextSlotDate(slot: MentorAvailabilitySlot): Date {
    const date = new Date();
    const targetDay = this.getDayIndex(slot.day);
    const currentDay = date.getDay();
    const daysUntilSlot = (targetDay - currentDay + 7) % 7 || 7;
    const [hours, minutes] = slot.startTime.split(':').map(value => Number(value));

    date.setDate(date.getDate() + daysUntilSlot);
    date.setHours(hours, minutes, 0, 0);

    return date;
  }

  private getSlotDuration(slot: MentorAvailabilitySlot): number {
    const [startHours, startMinutes] = slot.startTime.split(':').map(value => Number(value));
    const [endHours, endMinutes] = slot.endTime.split(':').map(value => Number(value));
    const duration = (endHours * 60 + endMinutes) - (startHours * 60 + startMinutes);

    return Math.min(120, Math.max(30, duration));
  }

  private getDayIndex(day: string): number {
    const dayMap: Record<string, number> = {
      Sunday: 0,
      Monday: 1,
      Tuesday: 2,
      Wednesday: 3,
      Thursday: 4,
      Friday: 5,
      Saturday: 6
    };

    return dayMap[day] ?? 1;
  }
}
