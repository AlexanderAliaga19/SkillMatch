/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { isPlatformBrowser } from '@angular/common';
import { Injectable, NgZone, PLATFORM_ID, inject } from '@angular/core';

/**
 * Shared GSAP motion layer for SkillMatch screens.
 *
 * It keeps page transitions, scroll reveals and metric counters consistent
 * without placing animation logic inside presentation components.
 */
@Injectable({
  providedIn: 'root'
})
export class PremiumMotion {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);
  private gsapContext?: { revert(): void };

  refresh(root: HTMLElement): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.gsapContext?.revert();
    this.gsapContext = undefined;

    if (this.prefersReducedMotion() || root.querySelector('.landing-page')) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      window.requestAnimationFrame(() => {
        void this.initializeMotion(root);
      });
    });
  }

  destroy(): void {
    this.gsapContext?.revert();
    this.gsapContext = undefined;
  }

  private async initializeMotion(root: HTMLElement): Promise<void> {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger')
    ]);

    gsap.registerPlugin(ScrollTrigger);
    this.gsapContext = gsap.context(() => {
      this.animatePageShell(gsap, root);
      this.animateHero(gsap, root);
      this.animateScrollGroups(gsap, root);
      this.animateCounters(gsap, root);
      this.animateFloatingDetails(gsap, root);
    }, root);
  }

  private animatePageShell(gsap: typeof import('gsap').gsap, root: HTMLElement): void {
    const shell = root.querySelector<HTMLElement>('.workspace-content, .public-layout-content');

    if (!shell) {
      return;
    }

    gsap.fromTo(
      shell,
      {
        autoAlpha: 0,
        y: 14,
        filter: 'blur(10px)'
      },
      {
        autoAlpha: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.62,
        ease: 'power3.out',
        clearProps: 'filter'
      }
    );
  }

  private animateHero(gsap: typeof import('gsap').gsap, root: HTMLElement): void {
    const hero = root.querySelector<HTMLElement>(
      [
        '.dashboard-hero',
        '.mentor-hero',
        '.requests-hero',
        '.form-hero',
        '.profile-hero',
        '.settings-hero',
        '.admin-hero',
        '.auth-card',
        '.auth-visual'
      ].join(', ')
    );

    if (!hero) {
      return;
    }

    const heroTimeline = gsap.timeline({
      defaults: {
        ease: 'power3.out'
      }
    });

    heroTimeline.fromTo(
      hero,
      {
        autoAlpha: 0,
        y: 24,
        scale: 0.985
      },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.78
      }
    );

    const textElements = hero.querySelectorAll<HTMLElement>(
      [
        '.eyebrow',
        'h1',
        'h2',
        'p',
        '.hero-actions',
        '.auth-actions',
        '.selected-mentor-banner'
      ].join(', ')
    );

    if (textElements.length > 0) {
      heroTimeline.fromTo(
        textElements,
        {
          autoAlpha: 0,
          y: 18
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.54,
          stagger: 0.055
        },
        '-=0.45'
      );
    }
  }

  private animateScrollGroups(gsap: typeof import('gsap').gsap, root: HTMLElement): void {
    const groups = root.querySelectorAll<HTMLElement>(
      [
        '.summary-grid',
        '.stats-grid',
        '.dashboard-grid',
        '.mentor-grid',
        '.request-grid',
        '.profile-grid',
        '.settings-grid',
        '.admin-summary-grid',
        '.admin-panels',
        '.admin-list',
        '.session-list',
        '.activity-list',
        '.tips-list',
        '.steps-grid',
        '.benefits-grid'
      ].join(', ')
    );

    groups.forEach(group => {
      const children = Array.from(group.children).filter(
        (child): child is HTMLElement => child instanceof HTMLElement
      );

      if (children.length === 0) {
        return;
      }

      gsap.fromTo(
        children,
        {
          autoAlpha: 0,
          y: 26,
          scale: 0.985
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: group,
            start: 'top 88%',
            once: true
          }
        }
      );
    });
  }

  private animateCounters(gsap: typeof import('gsap').gsap, root: HTMLElement): void {
    const counters = root.querySelectorAll<HTMLElement>(
      [
        '.summary-card strong',
        '.stat-card strong',
        '.admin-summary-card strong',
        '.metric-card strong',
        '.mentor-match strong',
        '.profile-stat strong'
      ].join(', ')
    );

    counters.forEach(counter => {
      const originalText = counter.textContent?.trim() ?? '';
      const match = originalText.match(/^(\d+(?:\.\d+)?)(.*)$/);

      if (!match) {
        return;
      }

      const targetValue = Number(match[1]);
      const suffix = match[2] ?? '';
      const decimals = match[1].includes('.') ? 1 : 0;

      if (!Number.isFinite(targetValue) || targetValue <= 0) {
        return;
      }

      const value = {
        amount: 0
      };

      gsap.to(value, {
        amount: targetValue,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: counter,
          start: 'top 92%',
          once: true
        },
        onUpdate: () => {
          counter.textContent = `${value.amount.toFixed(decimals)}${suffix}`;
        },
        onComplete: () => {
          counter.textContent = originalText;
        }
      });
    });
  }

  private animateFloatingDetails(gsap: typeof import('gsap').gsap, root: HTMLElement): void {
    const floatingElements = root.querySelectorAll<HTMLElement>(
      [
        '.floating-pill',
        '.visual-pill',
        '.hero-badge',
        '.match-orb',
        '.request-orb',
        '.form-orb',
        '.admin-orb',
        '.profile-orb',
        '.mentor-avatar',
        '.profile-avatar',
        '.brand-mark'
      ].join(', ')
    );

    floatingElements.forEach((element, index) => {
      gsap.to(element, {
        y: index % 2 === 0 ? -7 : 7,
        rotate: index % 3 === 0 ? 0.7 : -0.7,
        duration: 3.6 + (index % 4) * 0.35,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true
      });
    });
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
