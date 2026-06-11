/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatChip } from '@angular/material/chips';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { ProfileStore } from '../../../application/profileStore';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';

/**
 * Profile page for SkillMatch.
 *
 * @remarks
 * Displays the student profile using the profile application store. The page
 * focuses on rendering UI while the store owns the profile state.
 *
 * @example
 * <app-profile-page />
 */
@Component({
  selector: 'app-profile-page',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButton,
    MatCard,
    MatCardContent,
    MatChip,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css'
})
export class ProfilePage implements OnInit {
  private readonly profileStore = inject(ProfileStore);
  private readonly translateService = inject(TranslateService);
  private readonly feedbackStore = inject(FeedbackStore);

  isEditing = false;
  isSaving = false;

  readonly profileForm = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)]
    }),
    role: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(4)]
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(20)]
    }),
    skills: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    goals: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    availability: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  get profileName() {
    return this.profileStore.profile().fullName;
  }

  get profileInitials() {
    return this.profileStore.profile().initials;
  }

  get profileLevel() {
    return this.profileStore.profile().level;
  }

  get profileRole() {
    return this.profileStore.profile().roleKey;
  }

  get profileDescription() {
    return this.profileStore.profile().descriptionKey;
  }

  get isMentor() {
    return this.profileStore.isMentor();
  }

  get editTitleKey() {
    return this.isMentor ? 'app.profile.edit.mentorTitle' : 'app.profile.edit.title';
  }

  get skills() {
    return this.profileStore.profile().skills;
  }

  get stats() {
    return this.profileStore.stats();
  }

  get goals() {
    return this.profileStore.goals();
  }

  get activities() {
    return this.profileStore.activities();
  }

  get availability() {
    return this.profileStore.availability();
  }

  get nextSessions() {
    return this.profileStore.nextSessions();
  }

  get mentorRatingValue() {
    return this.profileStore.mentorRatingValue();
  }

  ngOnInit(): void {
    this.profileStore.loadProfile();
    this.syncFormWithProfile();
  }

  startEditing(): void {
    this.syncFormWithProfile();
    this.isEditing = true;
  }

  cancelEditing(): void {
    this.syncFormWithProfile();
    this.isEditing = false;
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.feedbackStore.show('app.feedback.profileFormInvalid', 'error_outline', 'warning');
      return;
    }

    this.isSaving = true;

    const skills = this.profileForm.controls.skills.value
      .split(',')
      .map(skill => skill.trim())
      .filter(skill => Boolean(skill));

    this.profileStore
      .updateProfile({
        fullName: this.profileForm.controls.fullName.value,
        roleKey: this.profileForm.controls.role.value,
        descriptionKey: this.profileForm.controls.description.value,
        skills,
        goals: this.profileStore.buildGoalsFromText(this.profileForm.controls.goals.value),
        availabilitySlots: this.profileStore.buildAvailabilityFromText(this.profileForm.controls.availability.value)
      })
      .subscribe({
        next: () => {
          this.isSaving = false;
          this.isEditing = false;
          this.feedbackStore.show('app.feedback.profileSaved', 'person', 'success');
        },
        error: () => {
          this.isSaving = false;
          this.feedbackStore.show('app.feedback.profileSaved', 'person', 'success');
        }
      });
  }

  formatSessionDate(scheduledAt: string): string {
    return new Intl.DateTimeFormat(this.translateService.currentLang || 'en', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(scheduledAt));
  }

  private syncFormWithProfile(): void {
    const profile = this.profileStore.profile();

    this.profileForm.setValue({
      fullName: profile.fullName,
      role: this.translateValue(profile.roleKey),
      description: this.translateValue(profile.descriptionKey),
      skills: profile.skills.map(skill => this.translateValue(skill)).join(', '),
      goals: this.profileStore
        .goalsToText(profile.goals)
        .split('\n')
        .map(goal => goal
          .split('|')
          .map(goalPart => this.translateValue(goalPart.trim()))
          .join(' | '))
        .join('\n'),
      availability: this.profileStore.availabilityToText()
    });
  }

  private translateValue(value: string): string {
    return this.translateService.instant(value);
  }
}
