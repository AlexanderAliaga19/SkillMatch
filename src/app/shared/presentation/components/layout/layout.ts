/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatListItem, MatNavList } from '@angular/material/list';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { MatToolbar } from '@angular/material/toolbar';

import { TranslatePipe } from '@ngx-translate/core';
import { Subscription, filter } from 'rxjs';

import { LanguageSwitcher } from '../language-switcher/language-switcher';
import { AppFooter } from '../app-footer/app-footer';

import { AuthStore } from '../../../../iam/application/authStore';
import { UserRole } from '../../../../iam/domain/model/userRole.enum';
import { RequestsStore } from '../../../../requests/application/requestsStore';
import { NotificationStore } from '../../../application/notificationStore';
import { PremiumMotion } from '../../../application/premiumMotion';

/**
 * Internal layout component for SkillMatch.
 *
 * @remarks
 * Used by authenticated workspace pages such as dashboard, mentors, requests,
 * profile and settings. It provides the sidebar, toolbar, language switcher and
 * compact application footer.
 *
 * @example
 * <app-layout />
 */
@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButton,
    MatIconButton,
    MatIcon,
    MatNavList,
    MatListItem,
    MatSidenav,
    MatSidenavContainer,
    MatSidenavContent,
    MatToolbar,
    TranslatePipe,
    LanguageSwitcher,
    AppFooter
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class Layout implements AfterViewInit, OnDestroy {
  private readonly authStore = inject(AuthStore);
  private readonly requestsStore = inject(RequestsStore);
  private readonly notificationStore = inject(NotificationStore);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly premiumMotion = inject(PremiumMotion);
  private routeMotionSubscription?: Subscription;
  private notificationCloseTimer?: number;
  readonly showNotifications = signal(false);
  readonly notificationsClosing = signal(false);

  private readonly navigationItems = [
    {
      labelKey: 'app.nav.dashboard',
      icon: 'dashboard',
      route: '/dashboard',
      roles: [UserRole.Student, UserRole.Mentor, UserRole.Admin]
    },
    {
      labelKey: 'app.nav.mentors',
      icon: 'school',
      route: '/mentors',
      roles: [UserRole.Student, UserRole.Mentor, UserRole.Admin]
    },
    {
      labelKey: 'app.nav.requests',
      icon: 'assignment',
      route: '/requests',
      roles: [UserRole.Student, UserRole.Mentor, UserRole.Admin]
    },
    {
      labelKey: 'app.nav.profile',
      icon: 'person',
      route: '/profile',
      roles: [UserRole.Student, UserRole.Mentor, UserRole.Admin]
    },
    {
      labelKey: 'app.nav.admin',
      icon: 'admin_panel_settings',
      route: '/admin',
      roles: [UserRole.Admin]
    },
    {
      labelKey: 'app.nav.settings',
      icon: 'settings',
      route: '/settings',
      roles: [UserRole.Student, UserRole.Mentor, UserRole.Admin]
    }
  ];

  readonly visibleNavigationItems = computed(() => {
    const currentRole = this.authStore.currentRole();

    return this.navigationItems.filter(item => item.roles.includes(currentRole));
  });

  readonly notifications = this.notificationStore.notifications;
  readonly unreadCount = this.notificationStore.unreadCount;

  ngAfterViewInit(): void {
    this.authStore.restoreSession();
    this.requestsStore.loadRequests();
    this.schedulePremiumMotion();
    this.routeMotionSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.schedulePremiumMotion());
  }

  ngOnDestroy(): void {
    this.routeMotionSubscription?.unsubscribe();
    window.clearTimeout(this.notificationCloseTimer);
    this.premiumMotion.destroy();
  }

  toggleNotifications(): void {
    if (this.showNotifications()) {
      this.closeNotifications();
      return;
    }

    window.clearTimeout(this.notificationCloseTimer);
    this.notificationsClosing.set(false);
    this.showNotifications.set(true);
  }

  closeNotifications(): void {
    if (!this.showNotifications() || this.notificationsClosing()) {
      return;
    }

    this.notificationsClosing.set(true);
    this.notificationCloseTimer = window.setTimeout(() => {
      this.showNotifications.set(false);
      this.notificationsClosing.set(false);
    }, 150);
  }

  @HostListener('document:keydown.escape')
  handleEscapeKey(): void {
    this.closeNotifications();
  }

  signOut(): void {
    this.authStore.signOut();
    this.router.navigateByUrl('/sign-in');
  }

  private schedulePremiumMotion(): void {
    window.setTimeout(() => this.premiumMotion.refresh(this.elementRef.nativeElement), 90);
  }
}
