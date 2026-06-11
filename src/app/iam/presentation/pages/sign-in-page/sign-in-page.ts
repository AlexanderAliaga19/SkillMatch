/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

import { TranslatePipe } from '@ngx-translate/core';

import { AuthStore } from '../../../application/authStore';
import { AuthCredentials } from '../../../domain/model/authCredentials.entity';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';

/**
 * Sign in page for SkillMatch.
 *
 * @remarks
 * Connects the visual sign in form with the IAM AuthStore. For now it uses a
 * fake authentication API, but later it can work with ASP.NET Core JWT.
 *
 * @example
 * <app-sign-in-page />
 */
@Component({
  selector: 'app-sign-in-page',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButton,
    MatCheckbox,
    MatError,
    MatFormField,
    MatSuffix,
    MatIcon,
    MatInput,
    MatLabel,
    TranslatePipe
  ],
  templateUrl: './sign-in-page.html',
  styleUrl: './sign-in-page.css'
})
export class SignInPage {
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly feedbackStore = inject(FeedbackStore);
  readonly passwordHintVisible = signal(false);
  readonly passwordVisible = signal(false);

  readonly signInForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)]
    }),
    rememberMe: new FormControl(true, {
      nonNullable: true
    })
  });

  get isLoading() {
    return this.authStore.isLoading();
  }

  get authError() {
    return this.authStore.error();
  }

  signIn(): void {
    if (this.signInForm.invalid) {
      this.signInForm.markAllAsTouched();
      this.feedbackStore.show('app.feedback.authFormInvalid', 'error_outline', 'warning');
      return;
    }

    const credentials = new AuthCredentials({
      email: this.signInForm.controls.email.value,
      password: this.signInForm.controls.password.value
    });

    this.authStore.signIn(credentials).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: error => this.authStore.setError(this.resolveAuthError(error))
    });
  }

  signInWithUniversityAccount(): void {
    const credentials = new AuthCredentials({
      email: 'student@skillmatch.com',
      password: 'student123'
    });

    this.authStore.signIn(credentials).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: error => this.authStore.setError(this.resolveAuthError(error))
    });
  }

  showPasswordHint(): void {
    this.passwordHintVisible.set(true);
  }

  togglePasswordVisibility(): void {
    this.passwordVisible.update(isVisible => !isVisible);
  }

  private resolveAuthError(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status === 400) {
      return 'auth.errors.validation';
    }

    return 'auth.errors.invalidCredentials';
  }
}
