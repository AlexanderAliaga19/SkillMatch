/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { map, Observable } from 'rxjs';

import { Mentor } from '../../mentoring/domain/model/mentor.entity';
import { HelpRequest } from '../../requests/domain/model/helpRequest.entity';
import { API_BASE_URL } from '../../shared/infrastructure/apiConfig';

interface MentorResponse {
  id: number;
  userId: number;
  fullName: string;
  title: string;
  bio: string;
  avatarUrl: string;
  rating: number;
  sessionsCompleted: number;
  skills: string[];
  availabilitySlots: MentorAvailabilitySlotResponse[];
}

interface MentorAvailabilitySlotResponse {
  day: string;
  startTime: string;
  endTime: string;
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
  review: unknown | null;
  session: MentoringSessionResponse | null;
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
  status: string;
  createdAt: string;
  updatedAt: string | null;
}

interface DashboardSessionResponse {
  id: number;
  helpRequestId: number;
  requestTitle: string;
  skill: string;
  mentorName: string;
  studentName: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  status: string;
}

interface DashboardSummaryResponse {
  availableMentors: number;
  activeRequests: number;
  skillMatches: number;
  learningStreak: number;
  scheduledSessions: number;
  recommendedMentors: MentorResponse[];
  recentActivity: HelpRequestResponse[];
  focusSkills: string[];
  nextSessions: DashboardSessionResponse[];
}

export interface DashboardData {
  availableMentors: number;
  activeRequests: number;
  skillMatches: number;
  learningStreak: number;
  scheduledSessions: number;
  recommendedMentors: Mentor[];
  recentActivity: HelpRequest[];
  focusSkills: string[];
  nextSessions: DashboardSession[];
}

export interface DashboardSession {
  id: number;
  helpRequestId: number;
  requestTitle: string;
  skill: string;
  mentorName: string;
  studentName: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardApi {
  private readonly http = inject(HttpClient);

  getSummary(): Observable<DashboardData> {
    return this.http
      .get<DashboardSummaryResponse>(`${API_BASE_URL}/dashboard/summary`)
      .pipe(map(summary => this.toDashboardData(summary)));
  }

  private toDashboardData(summary: DashboardSummaryResponse): DashboardData {
    return {
      availableMentors: summary.availableMentors,
      activeRequests: summary.activeRequests,
      skillMatches: summary.skillMatches,
      learningStreak: summary.learningStreak,
      scheduledSessions: summary.scheduledSessions,
      recommendedMentors: summary.recommendedMentors.map(mentor => this.toMentorEntity(mentor)),
      recentActivity: summary.recentActivity.map(request => this.toRequestEntity(request)),
      focusSkills: summary.focusSkills,
      nextSessions: summary.nextSessions
    };
  }

  private toMentorEntity(mentor: MentorResponse): Mentor {
    return new Mentor({
      id: mentor.id,
      userId: mentor.userId,
      name: mentor.fullName,
      role: mentor.title,
      bio: mentor.bio,
      university: 'SkillMatch Network',
      mainSkill: mentor.skills[0] ?? mentor.title,
      level: mentor.rating >= 4.8 ? 'Advanced' : 'Intermediate',
      rating: mentor.rating.toFixed(1),
      sessions: mentor.sessionsCompleted,
      availabilityKey: 'app.common.availableToday',
      availabilitySlots: mentor.availabilitySlots ?? [],
      responseTime: '10',
      avatar: this.getInitials(mentor.fullName),
      gradient: this.getGradient(mentor.id),
      skills: mentor.skills,
      match: `${Math.min(99, Math.round(mentor.rating * 20))}%`
    });
  }

  private toRequestEntity(request: HelpRequestResponse): HelpRequest {
    return new HelpRequest({
      id: request.id,
      studentUserId: request.studentUserId,
      studentName: request.studentName,
      studentEmail: request.studentEmail,
      mentorProfileId: request.mentorProfileId,
      titleKey: request.title,
      courseKey: request.course,
      descriptionKey: request.description,
      statusKey: this.getStatusKey(request.status),
      skill: request.skill,
      mentorKey: this.getMentorKey(request.mentor?.fullName),
      createdKey: this.getCreatedKey(request.createdAt),
      icon: this.getActivityIcon(request.status),
      tone: 'purple',
      session: request.session
        ? {
          id: request.session.id,
          helpRequestId: request.session.helpRequestId,
          mentorProfileId: 0,
          studentUserId: 0,
          scheduledAt: request.session.scheduledAt,
          durationMinutes: request.session.durationMinutes,
          meetingLink: request.session.meetingLink,
          notes: request.session.notes,
          status: request.session.status as 'Scheduled' | 'Completed' | 'Cancelled',
          createdAt: request.session.scheduledAt,
          updatedAt: null
        }
        : null
    });
  }

  private getInitials(fullName: string): string {
    return fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(namePart => namePart[0]?.toUpperCase())
      .join('');
  }

  private getGradient(id: number): string {
    const gradients = ['purple', 'blue', 'pink', 'orange'];
    return gradients[(id - 1) % gradients.length];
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

  private getActivityIcon(status: string): string {
    const iconMap: Record<string, string> = {
      Pending: 'schedule',
      Matched: 'hub',
      InProgress: 'rocket_launch',
      Completed: 'verified'
    };

    return iconMap[status] ?? 'assignment';
  }
}
