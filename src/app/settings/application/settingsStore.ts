/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, inject, Injectable, signal } from '@angular/core';

import {
  SettingGroup,
  SettingPreference
} from '../domain/model/settingOption.entity';

import { SettingsApi } from '../infrastructure/settingsApi';
import { SettingsStorage } from '../infrastructure/settingsStorage';

/**
 * Application store for the settings bounded context.
 *
 * @remarks
 * Keeps settings state using Angular Signals. The Settings page reads from this
 * store instead of owning static arrays directly.
 *
 * @example
 * readonly preferenceGroups = this.settingsStore.preferenceGroups;
 */
@Injectable({
  providedIn: 'root'
})
export class SettingsStore {
  private readonly settingsApi = inject(SettingsApi);
  private readonly settingsStorage = inject(SettingsStorage);

  private readonly preferenceGroupsSignal = signal<SettingGroup[]>([]);
  private readonly learningPreferencesSignal = signal<SettingPreference[]>([]);
  private readonly appearancePreferencesSignal = signal<SettingPreference[]>([]);

  readonly preferenceGroups = computed(() => this.preferenceGroupsSignal());
  readonly learningPreferences = computed(() => this.learningPreferencesSignal());
  readonly appearancePreferences = computed(() => this.appearancePreferencesSignal());

  /**
   * Loads all settings data from the fake infrastructure service.
   *
   * @remarks
   * This avoids duplicated static data in the presentation layer and prepares the
   * feature for a future backend integration.
   */
  loadSettings(): void {
    if (this.preferenceGroupsSignal().length > 0) {
      return;
    }

    const storedGroups = this.settingsStorage.getPreferenceGroups();

    if (storedGroups) {
      this.preferenceGroupsSignal.set(storedGroups);
    } else {
      this.loadDefaultPreferenceGroups();
    }

    this.loadCompactPreferences();
  }

  toggleOption(groupTitleKey: string, optionTitleKey: string, enabled: boolean): void {
    const updatedGroups = this.preferenceGroupsSignal().map(group => {
      if (group.titleKey !== groupTitleKey) {
        return group;
      }

      return new SettingGroup({
        ...group,
        options: group.options.map(option => {
          if (option.titleKey !== optionTitleKey) {
            return option;
          }

          return {
            ...option,
            enabled,
            badgeKey: enabled ? 'app.settings.status.enabled' : 'app.settings.status.disabled'
          };
        })
      });
    });

    this.preferenceGroupsSignal.set(updatedGroups);
  }

  saveSettings(): void {
    this.settingsStorage.savePreferenceGroups(this.preferenceGroupsSignal());
  }

  resetSettings(): void {
    this.settingsStorage.clearPreferenceGroups();
    this.preferenceGroupsSignal.set([]);
    this.loadDefaultPreferenceGroups();
  }

  private loadDefaultPreferenceGroups(): void {
    this.settingsApi.getPreferenceGroups().subscribe({
      next: groups => this.preferenceGroupsSignal.set(groups),
      error: () => this.preferenceGroupsSignal.set([])
    });
  }

  private loadCompactPreferences(): void {
    this.settingsApi.getLearningPreferences().subscribe({
      next: preferences => this.learningPreferencesSignal.set(preferences),
      error: () => this.learningPreferencesSignal.set([])
    });

    this.settingsApi.getAppearancePreferences().subscribe({
      next: preferences => this.appearancePreferencesSignal.set(preferences),
      error: () => this.appearancePreferencesSignal.set([])
    });
  }
}
