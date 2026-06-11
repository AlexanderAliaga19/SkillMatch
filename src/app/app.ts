/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { FeedbackToasts } from './shared/presentation/components/feedback-toasts/feedback-toasts';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    FeedbackToasts
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('skillMatch');
}
