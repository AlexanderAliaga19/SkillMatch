/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Injectable } from '@angular/core';

import { Observable, of } from 'rxjs';

import {
  SettingGroup,
  SettingOption,
  SettingPreference
} from '../domain/model/settingOption.entity';

/**
 * Infrastructure service for user settings.
 *
 * @remarks
 * This fake API provides account, notification, privacy, learning and appearance
 * preferences while the backend is not connected yet.
 *
 * @example
 * this.settingsApi.getPreferenceGroups().subscribe(groups => console.log(groups));
 */
@Injectable({
  providedIn: 'root'
})
export class SettingsApi {
  /**
   * Gets grouped settings options.
   *
   * @returns An observable list of settings groups.
   */
  getPreferenceGroups(): Observable<SettingGroup[]> {
    return of([
      new SettingGroup({
        titleKey: 'app.settings.sections.account',
        icon: 'manage_accounts',
        options: [
          new SettingOption({
            titleKey: 'app.settings.account.profileVisibility',
            descriptionKey: 'app.settings.account.profileVisibilityDescription',
            enabled: true,
            badgeKey: 'app.settings.status.enabled'
          }),
          new SettingOption({
            titleKey: 'app.settings.account.mentorMode',
            descriptionKey: 'app.settings.account.mentorModeDescription',
            enabled: true,
            badgeKey: 'app.settings.status.recommended'
          }),
          new SettingOption({
            titleKey: 'app.settings.account.universityEmail',
            descriptionKey: 'app.settings.account.universityEmailDescription',
            enabled: false,
            badgeKey: 'app.settings.status.disabled'
          })
        ]
      }),
      new SettingGroup({
        titleKey: 'app.settings.sections.notifications',
        icon: 'notifications_active',
        options: [
          new SettingOption({
            titleKey: 'app.settings.notifications.newMatches',
            descriptionKey: 'app.settings.notifications.newMatchesDescription',
            enabled: true,
            badgeKey: 'app.settings.status.enabled'
          }),
          new SettingOption({
            titleKey: 'app.settings.notifications.requestUpdates',
            descriptionKey: 'app.settings.notifications.requestUpdatesDescription',
            enabled: true,
            badgeKey: 'app.settings.status.enabled'
          }),
          new SettingOption({
            titleKey: 'app.settings.notifications.weeklySummary',
            descriptionKey: 'app.settings.notifications.weeklySummaryDescription',
            enabled: false,
            badgeKey: 'app.settings.status.disabled'
          })
        ]
      }),
      new SettingGroup({
        titleKey: 'app.settings.sections.privacy',
        icon: 'shield',
        options: [
          new SettingOption({
            titleKey: 'app.settings.privacy.showAvailability',
            descriptionKey: 'app.settings.privacy.showAvailabilityDescription',
            enabled: true,
            badgeKey: 'app.settings.status.enabled'
          }),
          new SettingOption({
            titleKey: 'app.settings.privacy.showRating',
            descriptionKey: 'app.settings.privacy.showRatingDescription',
            enabled: true,
            badgeKey: 'app.settings.status.enabled'
          }),
          new SettingOption({
            titleKey: 'app.settings.privacy.dataUsage',
            descriptionKey: 'app.settings.privacy.dataUsageDescription',
            enabled: true,
            badgeKey: 'app.settings.status.recommended'
          })
        ]
      })
    ]);
  }

  /**
   * Gets learning summary preferences.
   *
   * @returns An observable list of compact learning preferences.
   */
  getLearningPreferences(): Observable<SettingPreference[]> {
    return of([
      new SettingPreference({
        labelKey: 'app.settings.learning.mainGoal',
        valueKey: 'app.settings.learning.mainGoalValue',
        icon: 'flag'
      }),
      new SettingPreference({
        labelKey: 'app.settings.learning.preferredMode',
        valueKey: 'app.settings.learning.preferredModeValue',
        icon: 'videocam'
      }),
      new SettingPreference({
        labelKey: 'app.settings.learning.focusArea',
        valueKey: 'app.settings.learning.focusAreaValue',
        icon: 'psychology'
      })
    ]);
  }

  /**
   * Gets appearance summary preferences.
   *
   * @returns An observable list of compact appearance preferences.
   */
  getAppearancePreferences(): Observable<SettingPreference[]> {
    return of([
      new SettingPreference({
        labelKey: 'app.settings.appearance.theme',
        valueKey: 'app.settings.appearance.themeValue',
        icon: 'palette'
      }),
      new SettingPreference({
        labelKey: 'app.settings.appearance.language',
        valueKey: 'app.settings.appearance.languageValue',
        icon: 'translate'
      }),
      new SettingPreference({
        labelKey: 'app.settings.appearance.density',
        valueKey: 'app.settings.appearance.densityValue',
        icon: 'dashboard_customize'
      })
    ]);
  }
}
