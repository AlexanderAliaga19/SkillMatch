/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { map, Observable } from 'rxjs';

import { API_BASE_URL } from '../../shared/infrastructure/apiConfig';
import { Mentor } from '../domain/model/mentor.entity';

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

/**
 * Infrastructure service for mentor profiles.
 *
 * @remarks
 * Consumes the ASP.NET Core API and maps transport DTOs into Mentor entities.
 */
@Injectable({
  providedIn: 'root'
})
export class MentorApi {
  private readonly http = inject(HttpClient);

  /**
   * Gets the initial list of mentors.
   *
   * @returns An observable list of mentor entities.
   */
  getMentors(): Observable<Mentor[]> {
    return this.http
      .get<MentorResponse[]>(`${API_BASE_URL}/mentors`)
      .pipe(map(mentors => mentors.map(mentor => this.toEntity(mentor))));
  }

  private toEntity(mentor: MentorResponse): Mentor {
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
      availabilityKey: this.getAvailabilityKey(mentor.id),
      availabilitySlots: mentor.availabilitySlots ?? [],
      responseTime: this.getResponseTime(mentor.id),
      avatar: this.getInitials(mentor.fullName),
      gradient: this.getGradient(mentor.id),
      skills: mentor.skills,
      match: this.getMatchScore(mentor.rating)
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

  private getAvailabilityKey(id: number): string {
    const availabilityKeys = [
      'app.common.availableToday',
      'app.common.availableTomorrow',
      'app.common.availableToday',
      'app.common.fewSlotsLeft'
    ];

    return availabilityKeys[(id - 1) % availabilityKeys.length];
  }

  private getResponseTime(id: number): string {
    const responseTimes = ['10', '25', '15', '30'];
    return responseTimes[(id - 1) % responseTimes.length];
  }

  private getMatchScore(rating: number): string {
    return `${Math.min(99, Math.round(rating * 20))}%`;
  }
}
