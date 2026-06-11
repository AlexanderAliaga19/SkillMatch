/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, inject, Injectable, signal } from '@angular/core';

import { catchError, Observable, of, tap } from 'rxjs';

import { HelpRequest } from '../domain/model/helpRequest.entity';
import { HelpRequestApi, ScheduleMentoringSessionRequest } from '../infrastructure/helpRequestApi';
import { RequestStorage } from '../infrastructure/requestStorage';
import { TokenStorage } from '../../iam/infrastructure/tokenStorage';

/**
 * Application store for the requests bounded context.
 *
 * @remarks
 * Keeps request state using Angular Signals. Created and updated requests are
 * saved in localStorage while the backend is not connected yet. It also includes
 * a simple skill-based matching rule to assign a compatible mentor.
 *
 * @example
 * readonly requests = this.requestsStore.filteredRequests;
 */
@Injectable({
  providedIn: 'root'
})
export class RequestsStore {
  private readonly helpRequestApi = inject(HelpRequestApi);
  private readonly requestStorage = inject(RequestStorage);
  private readonly tokenStorage = inject(TokenStorage);
  private loadedUserKey: string | null = null;

  private readonly requestsSignal = signal<HelpRequest[]>([]);
  private readonly selectedFilterSignal = signal('app.requests.filters.all');

  readonly requests = computed(() => this.requestsSignal());
  readonly selectedFilter = computed(() => this.selectedFilterSignal());

  readonly filteredRequests = computed(() => {
    const selectedFilter = this.selectedFilterSignal();

    if (selectedFilter === 'app.requests.filters.all') {
      return this.requestsSignal();
    }

    const statusKey = this.getStatusKeyByFilter(selectedFilter);

    return this.requestsSignal().filter(request => request.statusKey === statusKey);
  });

  readonly summaryCards = computed(() => [
    {
      labelKey: 'app.requests.summary.pending',
      value: this.countByStatus('app.requests.status.pending').toString(),
      icon: 'schedule',
      tone: 'orange'
    },
    {
      labelKey: 'app.requests.summary.matched',
      value: this.countByStatus('app.requests.status.matched').toString(),
      icon: 'hub',
      tone: 'purple'
    },
    {
      labelKey: 'app.requests.summary.inProgress',
      value: this.countByStatus('app.requests.status.inProgress').toString(),
      icon: 'rocket_launch',
      tone: 'blue'
    },
    {
      labelKey: 'app.requests.summary.completed',
      value: this.countByStatus('app.requests.status.completed').toString(),
      icon: 'verified',
      tone: 'green'
    }
  ]);

  readonly filters = computed(() => [
    {
      labelKey: 'app.requests.filters.all',
      active: this.selectedFilterSignal() === 'app.requests.filters.all'
    },
    {
      labelKey: 'app.requests.filters.pending',
      active: this.selectedFilterSignal() === 'app.requests.filters.pending'
    },
    {
      labelKey: 'app.requests.filters.matched',
      active: this.selectedFilterSignal() === 'app.requests.filters.matched'
    },
    {
      labelKey: 'app.requests.filters.inProgress',
      active: this.selectedFilterSignal() === 'app.requests.filters.inProgress'
    },
    {
      labelKey: 'app.requests.filters.completed',
      active: this.selectedFilterSignal() === 'app.requests.filters.completed'
    }
  ]);

  readonly activeRequestsCount = computed(() => {
    return this.requestsSignal().filter(request => {
      return request.statusKey === 'app.requests.status.pending'
        || request.statusKey === 'app.requests.status.matched'
        || request.statusKey === 'app.requests.status.inProgress';
    }).length;
  });

  loadRequests(): void {
    const currentUserKey = this.getCurrentUserKey();

    if (this.loadedUserKey === currentUserKey && this.requestsSignal().length > 0) {
      return;
    }

    if (this.loadedUserKey !== currentUserKey) {
      this.loadedUserKey = currentUserKey;
      this.requestsSignal.set([]);
      this.selectedFilterSignal.set('app.requests.filters.all');
    }

    this.helpRequestApi.getRequests().subscribe({
      next: requests => this.requestsSignal.set(requests),
      error: () => {
        const createdRequests = this.requestStorage.getCreatedRequests();

        this.requestsSignal.set(createdRequests);
      }
    });
  }

  createRequest(request: HelpRequest): Observable<HelpRequest> {
    const draftRequest = new HelpRequest({
      ...request,
      statusKey: request.mentorProfileId || (request.mentorKey && request.mentorKey !== 'app.requests.mentorNames.notAssigned')
        ? 'app.requests.status.matched'
        : 'app.requests.status.pending',
      mentorKey: request.mentorKey || 'app.requests.mentorNames.notAssigned',
      urgency: request.urgency || 'medium',
      createdKey: 'app.requests.dates.today',
      icon: this.getIconBySkill(request.skill),
      tone: this.getToneBySkill(request.skill)
    });

    return this.helpRequestApi.createRequest(draftRequest).pipe(
      tap(newRequest => {
        this.requestsSignal.set([
          newRequest,
          ...this.requestsSignal().filter(existingRequest => existingRequest.id !== newRequest.id)
        ]);
      }),
      catchError(() => {
        const fallbackRequest = new HelpRequest({
          ...draftRequest,
          id: Date.now()
        });

        this.requestsSignal.set([
          fallbackRequest,
          ...this.requestsSignal()
        ]);

        this.requestStorage.saveCreatedRequest(fallbackRequest);

        return of(fallbackRequest);
      })
    );
  }

  updateRequest(requestId: number, request: HelpRequest): Observable<HelpRequest> {
    const currentRequest = this.getRequestById(requestId);

    if (!currentRequest) {
      return of(request);
    }

    const draftRequest = new HelpRequest({
      ...currentRequest,
      ...request,
      id: requestId,
      icon: this.getIconBySkill(request.skill),
      tone: this.getToneBySkill(request.skill)
    });

    return this.helpRequestApi.updateRequest(requestId, draftRequest).pipe(
      tap(updatedRequest => this.replaceRequest(updatedRequest)),
      catchError(() => {
        this.replaceRequest(draftRequest);
        this.requestStorage.saveRequests(this.requestsSignal());

        return of(draftRequest);
      })
    );
  }

  deleteRequest(requestId: number): Observable<void> {
    return this.helpRequestApi.deleteRequest(requestId).pipe(
      tap(() => this.removeRequest(requestId)),
      catchError(() => {
        this.removeRequest(requestId);
        this.requestStorage.saveRequests(this.requestsSignal());

        return of(undefined);
      })
    );
  }

  selectFilter(filterKey: string): void {
    this.selectedFilterSignal.set(filterKey);
  }

  getRequestById(id: number): HelpRequest | undefined {
    return this.requestsSignal().find(request => request.id === id);
  }

  assignMentor(requestId: number): void {
    const request = this.getRequestById(requestId);

    if (!request) {
      return;
    }

    this.helpRequestApi.assignMentor(requestId).subscribe({
      next: updatedRequest => this.replaceRequest(updatedRequest),
      error: () => {
        this.updateRequestLocally(
          requestId,
          {
            statusKey: 'app.requests.status.matched',
            mentorKey: this.getMentorKeyBySkill(request.skill)
          }
        );
      }
    });
  }

  markInProgress(requestId: number): void {
    this.helpRequestApi.markInProgress(requestId).subscribe({
      next: updatedRequest => this.replaceRequest(updatedRequest),
      error: () => {
        this.updateRequestLocally(
          requestId,
          {
            statusKey: 'app.requests.status.inProgress'
          }
        );
      }
    });
  }

  completeRequest(requestId: number): void {
    this.helpRequestApi.completeRequest(requestId).subscribe({
      next: updatedRequest => this.replaceRequest(updatedRequest),
      error: () => {
        this.updateRequestLocally(
          requestId,
          {
            statusKey: 'app.requests.status.completed',
            session: this.getCompletedSession(requestId)
          }
        );
      }
    });
  }

  submitReview(requestId: number, rating: number, comment: string): Observable<HelpRequest> {
    return this.helpRequestApi.submitReview(requestId, rating, comment).pipe(
      tap(updatedRequest => this.replaceRequest(updatedRequest))
    );
  }

  scheduleSession(requestId: number, session: ScheduleMentoringSessionRequest): Observable<HelpRequest> {
    const currentRequest = this.getRequestById(requestId);
    const request$ = currentRequest?.session
      ? this.helpRequestApi.updateSession(requestId, session)
      : this.helpRequestApi.scheduleSession(requestId, session);

    return request$.pipe(
      tap(updatedRequest => this.replaceRequest(updatedRequest))
    );
  }

  cancelSession(requestId: number): Observable<HelpRequest> {
    return this.helpRequestApi.cancelSession(requestId).pipe(
      tap(updatedRequest => this.replaceRequest(updatedRequest))
    );
  }

  private replaceRequest(updatedRequest: HelpRequest): void {
    const updatedRequests = this.requestsSignal().map(request => {
      if (request.id !== updatedRequest.id) {
        return request;
      }

      return updatedRequest;
    });

    this.requestsSignal.set(updatedRequests);
  }

  private updateRequestLocally(requestId: number, changes: Partial<HelpRequest>): void {
    const updatedRequests = this.requestsSignal().map(request => {
      if (request.id !== requestId) {
        return request;
      }

      return new HelpRequest({
        ...request,
        ...changes
      });
    });

    this.requestsSignal.set(updatedRequests);
    this.requestStorage.saveRequests(updatedRequests);
  }

  private getCompletedSession(requestId: number) {
    const currentSession = this.getRequestById(requestId)?.session;

    if (!currentSession) {
      return null;
    }

    return {
      ...currentSession,
      status: 'Completed' as const,
      updatedAt: new Date().toISOString()
    };
  }

  private removeRequest(requestId: number): void {
    this.requestsSignal.set(this.requestsSignal().filter(request => request.id !== requestId));
  }

  private countByStatus(statusKey: string): number {
    return this.requestsSignal().filter(request => request.statusKey === statusKey).length;
  }

  private getStatusKeyByFilter(filterKey: string): string {
    const statusMap: Record<string, string> = {
      'app.requests.filters.pending': 'app.requests.status.pending',
      'app.requests.filters.matched': 'app.requests.status.matched',
      'app.requests.filters.inProgress': 'app.requests.status.inProgress',
      'app.requests.filters.completed': 'app.requests.status.completed'
    };

    return statusMap[filterKey] ?? '';
  }

  private getMentorKeyBySkill(skill: string): string {
    const normalizedSkill = skill.toLowerCase();

    if (
      normalizedSkill.includes('angular') ||
      normalizedSkill.includes('react') ||
      normalizedSkill.includes('vue') ||
      normalizedSkill.includes('svelte') ||
      normalizedSkill.includes('next') ||
      normalizedSkill.includes('nuxt') ||
      normalizedSkill.includes('frontend') ||
      normalizedSkill.includes('typescript') ||
      normalizedSkill.includes('javascript') ||
      normalizedSkill.includes('rxjs') ||
      normalizedSkill.includes('tailwind') ||
      normalizedSkill.includes('bootstrap') ||
      normalizedSkill.includes('html') ||
      normalizedSkill.includes('css') ||
      normalizedSkill.includes('scss') ||
      normalizedSkill.includes('vite') ||
      normalizedSkill.includes('testing')
    ) {
      return 'app.requests.mentorNames.camila';
    }

    if (
      normalizedSkill.includes('asp.net') ||
      normalizedSkill.includes('entity framework') ||
      normalizedSkill.includes('spring') ||
      normalizedSkill.includes('java') ||
      normalizedSkill.includes('node') ||
      normalizedSkill.includes('express') ||
      normalizedSkill.includes('nestjs') ||
      normalizedSkill.includes('python') ||
      normalizedSkill.includes('django') ||
      normalizedSkill.includes('fastapi') ||
      normalizedSkill.includes('php') ||
      normalizedSkill.includes('laravel') ||
      normalizedSkill.includes('go') ||
      normalizedSkill.includes('docker') ||
      normalizedSkill.includes('clean architecture') ||
      normalizedSkill.includes('microservice') ||
      normalizedSkill.includes('backend') ||
      normalizedSkill.includes('api') ||
      normalizedSkill.includes('rest') ||
      normalizedSkill.includes('c#') ||
      normalizedSkill.includes('jwt')
    ) {
      return 'app.requests.mentorNames.mateo';
    }

    if (
      normalizedSkill.includes('sql') ||
      normalizedSkill.includes('database') ||
      normalizedSkill.includes('base de datos') ||
      normalizedSkill.includes('mongo') ||
      normalizedSkill.includes('mongodb') ||
      normalizedSkill.includes('query')
    ) {
      return 'app.requests.mentorNames.lucia';
    }

    if (
      normalizedSkill.includes('ux') ||
      normalizedSkill.includes('ui') ||
      normalizedSkill.includes('figma') ||
      normalizedSkill.includes('wireframe') ||
      normalizedSkill.includes('design')
    ) {
      return 'app.requests.mentorNames.diego';
    }

    return 'app.requests.mentorNames.camila';
  }

  private getIconBySkill(skill: string): string {
    const normalizedSkill = skill.toLowerCase();

    if (
      normalizedSkill.includes('angular') ||
      normalizedSkill.includes('react') ||
      normalizedSkill.includes('vue') ||
      normalizedSkill.includes('svelte') ||
      normalizedSkill.includes('next') ||
      normalizedSkill.includes('nuxt') ||
      normalizedSkill.includes('typescript') ||
      normalizedSkill.includes('javascript') ||
      normalizedSkill.includes('tailwind') ||
      normalizedSkill.includes('bootstrap') ||
      normalizedSkill.includes('html') ||
      normalizedSkill.includes('css') ||
      normalizedSkill.includes('scss') ||
      normalizedSkill.includes('vite') ||
      normalizedSkill.includes('testing') ||
      normalizedSkill.includes('frontend')
    ) {
      return 'code';
    }

    if (normalizedSkill.includes('sql') || normalizedSkill.includes('database')) {
      return 'storage';
    }

    if (normalizedSkill.includes('mongo') || normalizedSkill.includes('mongodb')) {
      return 'storage';
    }

    if (
      normalizedSkill.includes('api') ||
      normalizedSkill.includes('backend') ||
      normalizedSkill.includes('entity framework') ||
      normalizedSkill.includes('spring') ||
      normalizedSkill.includes('java') ||
      normalizedSkill.includes('node') ||
      normalizedSkill.includes('express') ||
      normalizedSkill.includes('nestjs') ||
      normalizedSkill.includes('python') ||
      normalizedSkill.includes('django') ||
      normalizedSkill.includes('fastapi') ||
      normalizedSkill.includes('php') ||
      normalizedSkill.includes('laravel') ||
      normalizedSkill.includes('go') ||
      normalizedSkill.includes('docker') ||
      normalizedSkill.includes('clean architecture') ||
      normalizedSkill.includes('microservice')
    ) {
      return 'api';
    }

    if (normalizedSkill.includes('asp.net') || normalizedSkill.includes('c#')) {
      return 'api';
    }

    if (normalizedSkill.includes('ux') || normalizedSkill.includes('ui') || normalizedSkill.includes('figma')) {
      return 'design_services';
    }

    return 'school';
  }

  private getToneBySkill(skill: string): string {
    const normalizedSkill = skill.toLowerCase();

    if (
      normalizedSkill.includes('angular') ||
      normalizedSkill.includes('react') ||
      normalizedSkill.includes('vue') ||
      normalizedSkill.includes('svelte') ||
      normalizedSkill.includes('next') ||
      normalizedSkill.includes('nuxt') ||
      normalizedSkill.includes('typescript') ||
      normalizedSkill.includes('javascript') ||
      normalizedSkill.includes('tailwind') ||
      normalizedSkill.includes('bootstrap') ||
      normalizedSkill.includes('html') ||
      normalizedSkill.includes('css') ||
      normalizedSkill.includes('scss') ||
      normalizedSkill.includes('vite') ||
      normalizedSkill.includes('testing') ||
      normalizedSkill.includes('frontend')
    ) {
      return 'purple';
    }

    if (normalizedSkill.includes('sql') || normalizedSkill.includes('database')) {
      return 'pink';
    }

    if (normalizedSkill.includes('mongo') || normalizedSkill.includes('mongodb')) {
      return 'orange';
    }

    if (
      normalizedSkill.includes('api') ||
      normalizedSkill.includes('backend') ||
      normalizedSkill.includes('entity framework') ||
      normalizedSkill.includes('spring') ||
      normalizedSkill.includes('java') ||
      normalizedSkill.includes('node') ||
      normalizedSkill.includes('express') ||
      normalizedSkill.includes('nestjs') ||
      normalizedSkill.includes('python') ||
      normalizedSkill.includes('django') ||
      normalizedSkill.includes('fastapi') ||
      normalizedSkill.includes('php') ||
      normalizedSkill.includes('laravel') ||
      normalizedSkill.includes('go') ||
      normalizedSkill.includes('docker') ||
      normalizedSkill.includes('clean architecture') ||
      normalizedSkill.includes('microservice')
    ) {
      return 'blue';
    }

    if (normalizedSkill.includes('asp.net') || normalizedSkill.includes('c#')) {
      return 'blue';
    }

    if (normalizedSkill.includes('ux') || normalizedSkill.includes('ui') || normalizedSkill.includes('figma')) {
      return 'pink';
    }

    return 'orange';
  }

  private getCurrentUserKey(): string {
    const currentUser = this.tokenStorage.getUser();

    return currentUser?.id ? currentUser.id.toString() : currentUser?.email || 'guest';
  }
}
