/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component } from '@angular/core';

import { MatIcon } from '@angular/material/icon';

import { TranslatePipe } from '@ngx-translate/core';

/**
 * Compact internal footer for SkillMatch.
 *
 * @remarks
 * Used inside the authenticated app layout. It stays minimal so the user can
 * focus on the dashboard, mentor catalog and platform actions without a large
 * marketing footer taking too much space.
 *
 * @example
 * <app-app-footer />
 */
@Component({
  selector: 'app-app-footer',
  imports: [
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './app-footer.html',
  styleUrl: './app-footer.css'
})
export class AppFooter {
  readonly currentYear = new Date().getFullYear();
  readonly appVersion = 'v1.0.0';
}
