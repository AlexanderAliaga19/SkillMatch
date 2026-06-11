/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { map, Observable } from 'rxjs';

import { API_BASE_URL } from '../../shared/infrastructure/apiConfig';
import { HelpRequest, HelpRequestReview, MentoringSession } from '../domain/model/helpRequest.entity';

interface MentorResponse {
  id: number;
  userId?: number;
  fullName: string;
}

interface HelpRequestResponse {
  id: number;
  studentUserId: number;
  studentName: string;
  studentEmail: string;
  mentorProfileId: number | null;
  title: string;
  course: string;
  skill: string;
  description: string;
  urgency: string;
  status: string;
  createdAt: string;
  updatedAt: string | null;
  mentor: MentorResponse | null;
  review: HelpRequestReviewResponse | null;
  session: MentoringSessionResponse | null;
}

interface HelpRequestReviewResponse {
  id: number;
  helpRequestId: number;
  mentorProfileId: number;
  studentUserId: number;
  rating: number;
  comment: string;
  createdAt: string;
}

interface MentoringSessionResponse {
  id: number;
  helpRequestId: number;
  mentorProfileId: number;
  studentUserId: number;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  notes: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  createdAt: string;
  updatedAt: string | null;
}

interface CreateHelpRequestRequest {
  mentorProfileId: number | null;
  title: string;
  course: string;
  skill: string;
  description: string;
  urgency: string;
}

interface UpdateHelpRequestRequest {
  title: string;
  course: string;
  skill: string;
  description: string;
  urgency: string;
}

interface CreateReviewRequest {
  rating: number;
  comment: string;
}

export interface ScheduleMentoringSessionRequest {
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  notes: string;
}

/**
 * Infrastructure service for academic help requests.
 *
 * @remarks
 * Consumes the ASP.NET Core API and maps backend DTOs into the current frontend
 * entity shape used by request pages.
 */
@Injectable({
  providedIn: 'root'
})
export class HelpRequestApi {
  private readonly http = inject(HttpClient);

  /**
   * Gets the list of academic help requests.
   *
   * @returns An observable list of help request entities.
   */
  getRequests(): Observable<HelpRequest[]> {
    return this.http
      .get<HelpRequestResponse[]>(`${API_BASE_URL}/requests`)
      .pipe(map(requests => requests.map(request => this.toEntity(request))));
  }

  createRequest(request: HelpRequest): Observable<HelpRequest> {
    return this.http
      .post<HelpRequestResponse>(`${API_BASE_URL}/requests`, this.toCreateRequest(request))
      .pipe(map(createdRequest => this.toEntity(createdRequest)));
  }

  updateRequest(requestId: number, request: HelpRequest): Observable<HelpRequest> {
    return this.http
      .put<HelpRequestResponse>(`${API_BASE_URL}/requests/${requestId}`, this.toUpdateRequest(request))
      .pipe(map(updatedRequest => this.toEntity(updatedRequest)));
  }

  deleteRequest(requestId: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/requests/${requestId}`);
  }

  assignMentor(requestId: number): Observable<HelpRequest> {
    return this.http
      .post<HelpRequestResponse>(`${API_BASE_URL}/requests/${requestId}/assign-mentor`, {})
      .pipe(map(request => this.toEntity(request)));
  }

  markInProgress(requestId: number): Observable<HelpRequest> {
    return this.http
      .post<HelpRequestResponse>(`${API_BASE_URL}/requests/${requestId}/mark-in-progress`, {})
      .pipe(map(request => this.toEntity(request)));
  }

  completeRequest(requestId: number): Observable<HelpRequest> {
    return this.http
      .post<HelpRequestResponse>(`${API_BASE_URL}/requests/${requestId}/complete`, {})
      .pipe(map(request => this.toEntity(request)));
  }

  submitReview(requestId: number, rating: number, comment: string): Observable<HelpRequest> {
    const review: CreateReviewRequest = {
      rating,
      comment
    };

    return this.http
      .post<HelpRequestResponse>(`${API_BASE_URL}/requests/${requestId}/review`, review)
      .pipe(map(request => this.toEntity(request)));
  }

  scheduleSession(requestId: number, session: ScheduleMentoringSessionRequest): Observable<HelpRequest> {
    return this.http
      .post<HelpRequestResponse>(`${API_BASE_URL}/requests/${requestId}/session`, session)
      .pipe(map(request => this.toEntity(request)));
  }

  updateSession(requestId: number, session: ScheduleMentoringSessionRequest): Observable<HelpRequest> {
    return this.http
      .put<HelpRequestResponse>(`${API_BASE_URL}/requests/${requestId}/session`, session)
      .pipe(map(request => this.toEntity(request)));
  }

  cancelSession(requestId: number): Observable<HelpRequest> {
    return this.http
      .post<HelpRequestResponse>(`${API_BASE_URL}/requests/${requestId}/session/cancel`, {})
      .pipe(map(request => this.toEntity(request)));
  }

  private toCreateRequest(request: HelpRequest): CreateHelpRequestRequest {
    return {
      mentorProfileId: request.mentorProfileId ?? this.getMentorIdByKey(request.mentorKey),
      title: request.titleKey,
      course: request.courseKey,
      skill: request.skill,
      description: request.descriptionKey,
      urgency: request.urgency || 'Medium'
    };
  }

  private toUpdateRequest(request: HelpRequest): UpdateHelpRequestRequest {
    return {
      title: request.titleKey,
      course: request.courseKey,
      skill: request.skill,
      description: request.descriptionKey,
      urgency: request.urgency || 'Medium'
    };
  }

  private toEntity(request: HelpRequestResponse): HelpRequest {
    return new HelpRequest({
      id: request.id,
      studentUserId: request.studentUserId,
      studentName: request.studentName,
      studentEmail: request.studentEmail,
      mentorProfileId: request.mentorProfileId,
      titleKey: request.title,
      courseKey: request.course,
      descriptionKey: request.description,
      urgency: request.urgency.toLowerCase(),
      statusKey: this.getStatusKey(request.status),
      skill: request.skill,
      mentorKey: this.getMentorKey(request.mentor?.fullName),
      createdKey: this.getCreatedKey(request.createdAt),
      icon: this.getIconBySkill(request.skill),
      tone: this.getToneBySkill(request.skill),
      review: request.review ? this.toReviewEntity(request.review) : null,
      session: request.session ? this.toSessionEntity(request.session) : null
    });
  }

  private toReviewEntity(review: HelpRequestReviewResponse): HelpRequestReview {
    return {
      id: review.id,
      helpRequestId: review.helpRequestId,
      mentorProfileId: review.mentorProfileId,
      studentUserId: review.studentUserId,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt
    };
  }

  private toSessionEntity(session: MentoringSessionResponse): MentoringSession {
    return {
      id: session.id,
      helpRequestId: session.helpRequestId,
      mentorProfileId: session.mentorProfileId,
      studentUserId: session.studentUserId,
      scheduledAt: session.scheduledAt,
      durationMinutes: session.durationMinutes,
      meetingLink: session.meetingLink,
      notes: session.notes,
      status: session.status,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt
    };
  }

  private getStatusKey(status: string): string {
    const statusMap: Record<string, string> = {
      Pending: 'app.requests.status.pending',
      Matched: 'app.requests.status.matched',
      InProgress: 'app.requests.status.inProgress',
      Completed: 'app.requests.status.completed'
    };

    return statusMap[status] ?? 'app.requests.status.pending';
  }

  private getMentorKey(mentorName?: string): string {
    if (!mentorName) {
      return 'app.requests.mentorNames.notAssigned';
    }

    const mentorMap: Record<string, string> = {
      'Camila Torres': 'app.requests.mentorNames.camila',
      'Mateo Rivera': 'app.requests.mentorNames.mateo',
      'Lucía Mendoza': 'app.requests.mentorNames.lucia',
      'Diego Salazar': 'app.requests.mentorNames.diego'
    };

    return mentorMap[mentorName] ?? mentorName;
  }

  private getMentorIdByKey(mentorKey: string): number | null {
    const mentorMap: Record<string, number> = {
      'app.requests.mentorNames.camila': 1,
      'app.requests.mentorNames.mateo': 2,
      'app.requests.mentorNames.lucia': 3,
      'app.requests.mentorNames.diego': 4
    };

    return mentorMap[mentorKey] ?? null;
  }

  private getCreatedKey(createdAt: string): string {
    const createdDate = new Date(createdAt);
    const today = new Date();
    const diffInDays = Math.floor((today.getTime() - createdDate.getTime()) / 86400000);

    if (diffInDays <= 0) {
      return 'app.requests.dates.today';
    }

    if (diffInDays === 1) {
      return 'app.requests.dates.yesterday';
    }

    return 'app.requests.dates.twoDaysAgo';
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

    if (normalizedSkill.includes('sql') || normalizedSkill.includes('database') || normalizedSkill.includes('mongo')) {
      return 'storage';
    }

    if (
      normalizedSkill.includes('api') ||
      normalizedSkill.includes('backend') ||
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
      normalizedSkill.includes('microservice')
    ) {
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

    if (normalizedSkill.includes('mongo')) {
      return 'orange';
    }

    if (
      normalizedSkill.includes('api') ||
      normalizedSkill.includes('backend') ||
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
      normalizedSkill.includes('microservice')
    ) {
      return 'blue';
    }

    if (normalizedSkill.includes('ux') || normalizedSkill.includes('ui') || normalizedSkill.includes('figma')) {
      return 'pink';
    }

    return 'orange';
  }
}
