/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, inject, OnInit, signal } from '@angular/core';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { MatSlideToggle } from '@angular/material/slide-toggle';

import { TranslatePipe } from '@ngx-translate/core';

import { SettingsStore } from '../../../application/settingsStore';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';

/**
 * Settings page for SkillMatch.
 *
 * @remarks
 * Displays account, notification, privacy, learning and appearance preferences
 * using the settings application store. The page only renders the UI.
 *
 * @example
 * <app-settings-page />
 */
@Component({
  selector: 'app-settings-page',
  imports: [
    MatButton,
    MatCard,
    MatCardContent,
    MatIcon,
    MatSlideToggle,
    TranslatePipe
  ],
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.css'
})
export class SettingsPage implements OnInit {
  private readonly settingsStore = inject(SettingsStore);
  private readonly feedbackStore = inject(FeedbackStore);
  readonly feedbackKey = signal('');
  readonly isSaving = signal(false);
  readonly isResetting = signal(false);

  get preferenceGroups() {
    return this.settingsStore.preferenceGroups();
  }

  get learningPreferences() {
    return this.settingsStore.learningPreferences();
  }

  get appearancePreferences() {
    return this.settingsStore.appearancePreferences();
  }

  ngOnInit(): void {
    this.settingsStore.loadSettings();
  }

  toggleOption(groupTitleKey: string, optionTitleKey: string, enabled: boolean): void {
    this.feedbackKey.set('');
    this.settingsStore.toggleOption(groupTitleKey, optionTitleKey, enabled);
  }

  saveSettings(): void {
    if (this.isSaving()) {
      return;
    }

    this.isSaving.set(true);

    window.setTimeout(() => {
      this.settingsStore.saveSettings();
      this.isSaving.set(false);
      this.showFeedback('app.settings.feedback.saved');
      this.feedbackStore.show('app.feedback.settingsSaved', 'save', 'success');
    }, 520);
  }

  resetSettings(): void {
    if (this.isResetting()) {
      return;
    }

    this.isResetting.set(true);

    window.setTimeout(() => {
      this.settingsStore.resetSettings();
      this.isResetting.set(false);
      this.showFeedback('app.settings.feedback.reset');
      this.feedbackStore.show('app.feedback.settingsReset', 'restart_alt', 'warning');
    }, 520);
  }

  private showFeedback(feedbackKey: string): void {
    this.feedbackKey.set(feedbackKey);

    window.setTimeout(() => {
      if (this.feedbackKey() === feedbackKey) {
        this.feedbackKey.set('');
      }
    }, 2200);
  }
}
