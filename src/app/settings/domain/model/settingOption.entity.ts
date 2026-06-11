/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

/**
 * Represents a configurable option inside SkillMatch settings.
 *
 * @remarks
 * This entity is used by the Settings page to render account, notification and
 * privacy preferences. Later, the values can come from the authenticated user.
 *
 * @example
 * const option = new SettingOption({
 *   titleKey: 'app.settings.account.profileVisibility',
 *   enabled: true
 * });
 */
export class SettingOption {
  titleKey: string;
  descriptionKey: string;
  enabled: boolean;
  badgeKey: string;

  constructor(option: Partial<SettingOption> = {}) {
    this.titleKey = option.titleKey ?? '';
    this.descriptionKey = option.descriptionKey ?? '';
    this.enabled = option.enabled ?? false;
    this.badgeKey = option.badgeKey ?? 'app.settings.status.disabled';
  }
}

/**
 * Represents a group of settings inside the Settings page.
 *
 * @remarks
 * Each group contains a title, icon and a list of setting options.
 */
export class SettingGroup {
  titleKey: string;
  icon: string;
  options: SettingOption[];

  constructor(group: Partial<SettingGroup> = {}) {
    this.titleKey = group.titleKey ?? '';
    this.icon = group.icon ?? 'settings';
    this.options = group.options ?? [];
  }
}

/**
 * Represents a compact display preference.
 *
 * @remarks
 * Used for learning and appearance summary cards in the Settings page.
 */
export class SettingPreference {
  labelKey: string;
  valueKey: string;
  icon: string;

  constructor(preference: Partial<SettingPreference> = {}) {
    this.labelKey = preference.labelKey ?? '';
    this.valueKey = preference.valueKey ?? '';
    this.icon = preference.icon ?? 'tune';
  }
}
