/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatChip } from '@angular/material/chips';
import { MatIcon } from '@angular/material/icon';

import { TranslatePipe } from '@ngx-translate/core';

import { AuthStore } from '../../../../iam/application/authStore';
import { UserRole } from '../../../../iam/domain/model/userRole.enum';
import { MentorsStore } from '../../../application/mentorsStore';
import { Mentor } from '../../../domain/model/mentor.entity';

/**
 * Mentor detail page for SkillMatch.
 *
 * @remarks
 * Displays full information about a mentor profile using the mentoring store.
 * This page helps students review mentor compatibility before sending a request.
 *
 * @example
 * <app-mentor-detail-page />
 */
@Component({
  selector: 'app-mentor-detail-page',
  imports: [
    RouterLink,
    MatButton,
    MatCard,
    MatCardContent,
    MatChip,
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './mentor-detail-page.html',
  styleUrl: './mentor-detail-page.css'
})
export class MentorDetailPage implements OnInit {
  private readonly authStore = inject(AuthStore);
  private readonly route = inject(ActivatedRoute);
  private readonly mentorsStore = inject(MentorsStore);

  private mentorId = 0;

  readonly mentor = computed<Mentor | undefined>(() => {
    return this.mentorsStore.getMentorById(this.mentorId);
  });

  readonly isOwnMentorProfile = computed(() => {
    const mentor = this.mentor();
    const currentUser = this.authStore.currentUser();

    return Boolean(mentor && currentUser && (
      (mentor.userId > 0 && mentor.userId === currentUser.id)
      || mentor.name === currentUser.fullName
    ));
  });

  readonly canRequestMentoring = computed(() => {
    return this.authStore.currentRole() === UserRole.Student && !this.isOwnMentorProfile();
  });

  get isMentor() {
    return this.authStore.currentRole() === UserRole.Mentor;
  }

  get isAdmin() {
    return this.authStore.currentRole() === UserRole.Admin;
  }

  get heroEyebrowKey() {
    return this.isOwnMentorProfile() ? 'app.mentors.detail.hero.ownEyebrow' : 'app.mentors.detail.hero.eyebrow';
  }

  get heroDescriptionKey() {
    return this.isMentor || this.isAdmin
      ? 'app.mentors.detail.hero.mentorDescription'
      : 'app.mentors.detail.hero.description';
  }

  get nextSteps() {
    if (this.isOwnMentorProfile()) {
      return [
        'app.mentors.detail.nextSteps.updateSkills',
        'app.mentors.detail.nextSteps.updateAvailability',
        'app.mentors.detail.nextSteps.assignedRequests'
      ];
    }

    if (this.isMentor || this.isAdmin) {
      return [
        'app.mentors.detail.nextSteps.compareSkills',
        'app.mentors.detail.nextSteps.reviewAvailability',
        'app.mentors.detail.nextSteps.sharePractice'
      ];
    }

    return [
      'app.mentors.detail.nextSteps.requestGoal',
      'app.mentors.detail.nextSteps.shareContext',
      'app.mentors.detail.nextSteps.bringQuestions'
    ];
  }

  ngOnInit(): void {
    this.mentorsStore.loadMentors();
    this.mentorId = Number(this.route.snapshot.paramMap.get('id'));
  }

  formatAvailabilitySlot(day: string, startTime: string, endTime: string): string {
    return `${this.getDayLabelKey(day)} - ${startTime} - ${endTime}`;
  }

  getDayLabelKey(day: string): string {
    return `app.profile.days.${day.toLowerCase()}`;
  }
}
