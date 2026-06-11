/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatIcon } from '@angular/material/icon';

import { TranslatePipe } from '@ngx-translate/core';

/**
 * Public footer component for SkillMatch.
 *
 * @remarks
 * Used in the public experience: landing page, explore page, sign in and sign up.
 * It works as a product-style footer with navigation links and learning-focused badges.
 *
 * @example
 * <app-footer />
 */
@Component({
  selector: 'app-footer',
  imports: [
    RouterLink,
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  readonly currentYear = new Date().getFullYear();

  readonly platformLinks = [
    {
      labelKey: 'public.nav.home',
      route: '/'
    },
    {
      labelKey: 'public.nav.explore',
      route: '/explore'
    },
    {
      labelKey: 'public.nav.signIn',
      route: '/sign-in'
    },
    {
      labelKey: 'public.nav.getStarted',
      route: '/sign-up'
    }
  ];

  readonly featureBadges = [
    {
      icon: 'bolt',
      labelKey: 'footer.public.fastMatching'
    },
    {
      icon: 'verified',
      labelKey: 'footer.public.studentMentors'
    },
    {
      icon: 'auto_awesome',
      labelKey: 'footer.public.smartSkills'
    }
  ];
}
