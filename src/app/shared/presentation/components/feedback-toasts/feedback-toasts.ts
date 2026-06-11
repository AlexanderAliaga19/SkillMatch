/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, inject } from '@angular/core';

import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

import { FeedbackStore } from '../../../application/feedbackStore';

@Component({
  selector: 'app-feedback-toasts',
  imports: [
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './feedback-toasts.html',
  styleUrl: './feedback-toasts.css'
})
export class FeedbackToasts {
  private readonly feedbackStore = inject(FeedbackStore);

  get toasts() {
    return this.feedbackStore.toasts();
  }

  dismiss(toastId: number): void {
    this.feedbackStore.dismiss(toastId);
  }

  pause(toastId: number): void {
    this.feedbackStore.pauseDismiss(toastId);
  }

  resume(toastId: number): void {
    this.feedbackStore.resumeDismiss(toastId);
  }
}
