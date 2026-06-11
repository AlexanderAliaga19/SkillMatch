/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Injectable } from '@angular/core';

import { SettingGroup } from '../domain/model/settingOption.entity';

/**
 * Temporary localStorage persistence for settings preferences.
 *
 * @remarks
 * This keeps the settings page interactive until the real backend is connected.
 */
@Injectable({
  providedIn: 'root'
})
export class SettingsStorage {
  private readonly storageKey = 'skillmatch.settings.preferenceGroups';

  getPreferenceGroups(): SettingGroup[] | undefined {
    const storedGroups = localStorage.getItem(this.storageKey);

    if (!storedGroups) {
      return undefined;
    }

    try {
      const groups = JSON.parse(storedGroups) as SettingGroup[];

      return groups.map(group => new SettingGroup(group));
    } catch {
      localStorage.removeItem(this.storageKey);
      return undefined;
    }
  }

  savePreferenceGroups(groups: SettingGroup[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(groups));
  }

  clearPreferenceGroups(): void {
    localStorage.removeItem(this.storageKey);
  }
}
