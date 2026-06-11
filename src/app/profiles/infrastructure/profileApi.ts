/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { map, Observable } from 'rxjs';

import { UserProfile } from '../domain/model/userProfile.entity';
import { API_BASE_URL } from '../../shared/infrastructure/apiConfig';

/**
 * Infrastructure service for user profile data.
 *
 * @remarks
 * This API connects the profile page with the ASP.NET Core backend and maps the
 * backend response to the frontend profile entity.
 *
 * @example
 * this.profileApi.getCurrentProfile().subscribe(profile => console.log(profile));
 */
@Injectable({
  providedIn: 'root'
})
export class ProfileApi {
  private readonly http = inject(HttpClient);

  /**
   * Gets the current logged user profile.
   *
   * @returns An observable user profile entity.
   */
  getCurrentProfile(): Observable<UserProfile> {
    return this.http
      .get<UserProfileResponse>(`${API_BASE_URL}/profile/me`)
      .pipe(map(response => this.toEntity(response)));
  }

  updateCurrentProfile(profile: UserProfile): Observable<UserProfile> {
    const request: UpdateUserProfileRequest = {
      fullName: profile.fullName,
      role: profile.roleKey,
      description: profile.descriptionKey,
      skills: profile.skills,
      goals: profile.goals.map(goal => ({
        icon: goal.icon,
        title: goal.titleKey,
        description: goal.descriptionKey
      })),
      availabilitySlots: profile.availabilitySlots
    };

    return this.http
      .put<UserProfileResponse>(`${API_BASE_URL}/profile/me`, request)
      .pipe(map(response => this.toEntity(response)));
  }

  private toEntity(response: UserProfileResponse): UserProfile {
    return new UserProfile({
      id: response.id,
      fullName: response.fullName,
      initials: response.initials,
      roleKey: response.role,
      level: response.level,
      descriptionKey: response.descriptionKey,
      availabilityKey: response.availabilityKey,
      availabilityModeKey: response.availabilityModeKey,
      skills: response.skills,
      goals: response.goals.map(goal => ({
        icon: goal.icon,
        titleKey: goal.title,
        descriptionKey: goal.description
      })),
      availabilitySlots: response.availabilitySlots
    });
  }
}

interface UserProfileResponse {
  id: number;
  userId: number;
  fullName: string;
  initials: string;
  role: string;
  level: string;
  descriptionKey: string;
  availabilityKey: string;
  availabilityModeKey: string;
  skills: string[];
  goals: ProfileGoalResponse[];
  availabilitySlots: ProfileAvailabilitySlotResponse[];
}

interface ProfileGoalResponse {
  icon: string;
  title: string;
  description: string;
}

interface UpdateUserProfileRequest {
  fullName: string;
  role: string;
  description: string;
  skills: string[];
  goals: ProfileGoalResponse[];
  availabilitySlots: ProfileAvailabilitySlotResponse[];
}

interface ProfileAvailabilitySlotResponse {
  day: string;
  startTime: string;
  endTime: string;
}
