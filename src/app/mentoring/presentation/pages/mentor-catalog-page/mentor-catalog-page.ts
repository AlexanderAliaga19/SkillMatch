/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { TranslatePipe } from '@ngx-translate/core';

import { AuthStore } from '../../../../iam/application/authStore';
import { UserRole } from '../../../../iam/domain/model/userRole.enum';
import { MentorsStore } from '../../../application/mentorsStore';
import { Mentor } from '../../../domain/model/mentor.entity';

/**
 * Mentor catalog page for SkillMatch.
 *
 * @remarks
 * Displays mentors from the mentoring store and supports real search and skill
 * filtering through Angular Signals.
 *
 * @example
 * <app-mentor-catalog-page />
 */
@Component({
  selector: 'app-mentor-catalog-page',
  imports: [
    RouterLink,
    MatButton,
    MatCard,
    MatCardContent,
    MatIcon,
    MatFormField,
    MatLabel,
    MatInput,
    TranslatePipe
  ],
  templateUrl: './mentor-catalog-page.html',
  styleUrl: './mentor-catalog-page.css'
})
export class MentorCatalogPage implements OnInit {
  private readonly authStore = inject(AuthStore);
  private readonly mentorsStore = inject(MentorsStore);
  readonly isLoading = signal(true);

  get mentors() {
    return this.mentorsStore.filteredMentors();
  }

  get skillFilters() {
    return this.mentorsStore.skillFilters();
  }

  get selectedSkill() {
    return this.mentorsStore.selectedSkill();
  }

  get searchTerm() {
    return this.mentorsStore.searchTerm();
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
      return 'app.mentors.hero.adminEyebrow';
    }

    return this.isMentor ? 'app.mentors.hero.mentorEyebrow' : 'app.mentors.hero.eyebrow';
  }

  get heroTitleKey() {
    if (this.isAdmin) {
      return 'app.mentors.hero.adminTitle';
    }

    return this.isMentor ? 'app.mentors.hero.mentorTitle' : 'app.mentors.hero.title';
  }

  get heroDescriptionKey() {
    if (this.isAdmin) {
      return 'app.mentors.hero.adminDescription';
    }

    return this.isMentor ? 'app.mentors.hero.mentorDescription' : 'app.mentors.hero.description';
  }

  ngOnInit(): void {
    this.mentorsStore.loadMentors();
    window.setTimeout(() => this.isLoading.set(false), 560);
  }

  updateSearchTerm(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.mentorsStore.updateSearchTerm(input.value);
  }

  selectSkill(skill: string): void {
    this.mentorsStore.selectSkill(skill);
  }

  clearFilters(): void {
    this.mentorsStore.clearFilters();
  }

  isOwnMentorProfile(mentor: Mentor): boolean {
    const currentUser = this.authStore.currentUser();

    return Boolean(currentUser && (
      (mentor.userId > 0 && mentor.userId === currentUser.id)
      || mentor.name === currentUser.fullName
    ));
  }

  mentorActionLabelKey(mentor: Mentor): string {
    if (this.isOwnMentorProfile(mentor)) {
      return 'app.mentors.card.manageProfile';
    }

    return 'app.mentors.card.viewProfile';
  }

  mentorActionRoute(mentor: Mentor): string | unknown[] {
    if (this.isOwnMentorProfile(mentor)) {
      return '/profile';
    }

    return ['/mentors', mentor.id];
  }
}
