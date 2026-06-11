/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

import { TranslatePipe } from '@ngx-translate/core';

import { AuthStore } from '../../../application/authStore';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';

/**
 * Sign up page for SkillMatch.
 *
 * @remarks
 * Connects the visual sign up form with the IAM AuthStore. For now it creates a
 * fake authenticated session, later it can call the ASP.NET Core backend.
 *
 * @example
 * <app-sign-up-page />
 */
@Component({
  selector: 'app-sign-up-page',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButton,
    MatError,
    MatFormField,
    MatSuffix,
    MatIcon,
    MatInput,
    MatLabel,
    TranslatePipe
  ],
  templateUrl: './sign-up-page.html',
  styleUrl: './sign-up-page.css'
})
export class SignUpPage {
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly feedbackStore = inject(FeedbackStore);
  readonly passwordVisible = signal(false);

  readonly signUpForm = new FormGroup({
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)]
    }),
    role: new FormControl('Student', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  get isLoading() {
    return this.authStore.isLoading();
  }

  get authError() {
    return this.authStore.error();
  }

  signUp(): void {
    if (this.signUpForm.invalid) {
      this.signUpForm.markAllAsTouched();
      this.feedbackStore.show('app.feedback.authFormInvalid', 'error_outline', 'warning');
      return;
    }

    const fullName = `${this.signUpForm.controls.firstName.value} ${this.signUpForm.controls.lastName.value}`;

    this.authStore.signUp(
      fullName,
      this.signUpForm.controls.email.value,
      this.signUpForm.controls.password.value,
      this.signUpForm.controls.role.value
    ).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: error => this.authStore.setError(this.resolveAuthError(error))
    });
  }

  togglePasswordVisibility(): void {
    this.passwordVisible.update(isVisible => !isVisible);
  }

  selectRole(role: 'Student' | 'Mentor'): void {
    this.signUpForm.controls.role.setValue(role);
  }

  private resolveAuthError(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status === 409) {
      return 'auth.errors.emailAlreadyRegistered';
    }

    if (error instanceof HttpErrorResponse && error.status === 400) {
      return 'auth.errors.validation';
    }

    return 'auth.errors.signUpFailed';
  }
}
