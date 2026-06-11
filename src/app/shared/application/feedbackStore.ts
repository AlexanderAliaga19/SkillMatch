/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, Injectable, signal } from '@angular/core';

export interface FeedbackToast {
  id: number;
  icon: string;
  messageKey: string;
  tone: 'success' | 'info' | 'warning';
  leaving?: boolean;
}

/**
 * Global feedback store for short premium toast messages.
 */
@Injectable({
  providedIn: 'root'
})
export class FeedbackStore {
  private static readonly LEAVE_DURATION_MS = 200;

  private readonly toastsSignal = signal<FeedbackToast[]>([]);
  private readonly dismissTimers = new Map<number, number>();

  readonly toasts = computed(() => this.toastsSignal());

  show(messageKey: string, icon = 'auto_awesome', tone: FeedbackToast['tone'] = 'success'): void {
    const toast: FeedbackToast = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      icon,
      messageKey,
      tone
    };

    this.toastsSignal.set([
      toast,
      ...this.toastsSignal()
    ].slice(0, 3));

    this.scheduleDismiss(toast.id, 3200);
  }

  dismiss(toastId: number): void {
    this.clearDismissTimer(toastId);

    const toast = this.toastsSignal().find(item => item.id === toastId);

    if (!toast || toast.leaving) {
      return;
    }

    this.toastsSignal.set(
      this.toastsSignal().map(item =>
        item.id === toastId ? { ...item, leaving: true } : item
      )
    );

    window.setTimeout(() => {
      this.toastsSignal.set(
        this.toastsSignal().filter(item => item.id !== toastId)
      );
    }, FeedbackStore.LEAVE_DURATION_MS);
  }

  /** Hold a toast on screen while the user is reading it. */
  pauseDismiss(toastId: number): void {
    this.clearDismissTimer(toastId);
  }

  resumeDismiss(toastId: number): void {
    const toast = this.toastsSignal().find(item => item.id === toastId);

    if (!toast || toast.leaving) {
      return;
    }

    this.scheduleDismiss(toastId, 1600);
  }

  private scheduleDismiss(toastId: number, delayMs: number): void {
    this.clearDismissTimer(toastId);
    this.dismissTimers.set(
      toastId,
      window.setTimeout(() => this.dismiss(toastId), delayMs)
    );
  }

  private clearDismissTimer(toastId: number): void {
    const timer = this.dismissTimers.get(toastId);

    if (timer !== undefined) {
      window.clearTimeout(timer);
      this.dismissTimers.delete(toastId);
    }
  }
}
