/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
/**
 * Professional language switcher component for SkillMatch.
 *
 * @remarks
 * Uses ngx-translate to change the application language globally.
 */
@Component({
  selector: 'app-language-switcher',
  imports: [],
  templateUrl: './language-switcher.html',
  styleUrl: './language-switcher.css'
})
export class LanguageSwitcher {
  currentLang = 'en';

  readonly languages = [
    {
      code: 'en',
      label: 'English',
      shortLabel: 'EN',
      flagUrl: 'assets/flags/us.svg'
    },
    {
      code: 'es',
      label: 'Español',
      shortLabel: 'ES',
      flagUrl: 'assets/flags/es.svg'
    }
  ];

  constructor(private readonly translate: TranslateService) {
    this.currentLang = this.translate.getCurrentLang() || 'en';
  }

  useLanguage(language: string): void {
    this.currentLang = language;
    this.translate.use(language);
  }

  isCurrentLanguage(language: string): boolean {
    return this.currentLang === language;
  }
}
