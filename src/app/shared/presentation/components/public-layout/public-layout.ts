/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { AfterViewInit, Component, ElementRef, OnDestroy, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

import { Footer } from '../footer/footer';
import { LanguageSwitcher } from '../language-switcher/language-switcher';
import { TranslatePipe } from '@ngx-translate/core';
import { Subscription, filter } from 'rxjs';
import { PremiumMotion } from '../../../application/premiumMotion';
/**
 * Public layout component for SkillMatch.
 *
 * @remarks
 * Used by public pages such as landing, sign in and sign up.
 * It gives the product a clean SaaS-style navigation experience without
 * showing the internal application sidenav.
 *
 * @example
 * <app-public-layout />
 */
@Component({
  selector: 'app-public-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButton,
    MatIcon,
    Footer,
    LanguageSwitcher,
    TranslatePipe
  ],
  templateUrl: './public-layout.html',
  styleUrl: './public-layout.css'
})
export class PublicLayout implements AfterViewInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly router = inject(Router);
  private readonly premiumMotion = inject(PremiumMotion);
  private routeMotionSubscription?: Subscription;

  ngAfterViewInit(): void {
    this.schedulePremiumMotion();
    this.routeMotionSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.schedulePremiumMotion());
  }

  ngOnDestroy(): void {
    this.routeMotionSubscription?.unsubscribe();
    this.premiumMotion.destroy();
  }

  private schedulePremiumMotion(): void {
    window.setTimeout(() => this.premiumMotion.refresh(this.elementRef.nativeElement), 90);
  }
}
