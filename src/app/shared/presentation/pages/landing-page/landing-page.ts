/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatChip } from '@angular/material/chips';
import { MatIcon } from '@angular/material/icon';

import { TranslatePipe } from '@ngx-translate/core';

import { MatchingLottie } from '../../components/matching-lottie/matching-lottie';

/**
 * Landing page for SkillMatch.
 *
 * @remarks
 * Public presentation page focused on explaining the product value:
 * finding mentors, creating academic requests and matching students through
 * skills, availability and learning goals.
 *
 * @example
 * <app-landing-page />
 */
@Component({
  selector: 'app-landing-page',
  imports: [
    RouterLink,
    MatButton,
    MatCard,
    MatCardContent,
    MatChip,
    MatIcon,
    MatchingLottie,
    TranslatePipe
  ],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css'
})
export class LandingPage implements AfterViewInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private gsapContext?: { revert(): void };

  readonly stats = [
    {
      value: '92%',
      labelKey: 'public.landing.stats.matchAccuracy'
    },
    {
      value: '24+',
      labelKey: 'public.landing.stats.availableMentors'
    },
    {
      value: '10m',
      labelKey: 'public.landing.stats.averageResponse'
    }
  ];

  readonly steps = [
    {
      icon: 'person_search',
      titleKey: 'public.landing.howItWorks.steps.goal.title',
      descriptionKey: 'public.landing.howItWorks.steps.goal.description'
    },
    {
      icon: 'hub',
      titleKey: 'public.landing.howItWorks.steps.match.title',
      descriptionKey: 'public.landing.howItWorks.steps.match.description'
    },
    {
      icon: 'rocket_launch',
      titleKey: 'public.landing.howItWorks.steps.learn.title',
      descriptionKey: 'public.landing.howItWorks.steps.learn.description'
    }
  ];

  readonly benefits = [
    {
      icon: 'auto_awesome',
      titleKey: 'public.landing.showcase.benefits.skillMatching.title',
      descriptionKey: 'public.landing.showcase.benefits.skillMatching.description'
    },
    {
      icon: 'schedule',
      titleKey: 'public.landing.showcase.benefits.availability.title',
      descriptionKey: 'public.landing.showcase.benefits.availability.description'
    },
    {
      icon: 'workspace_premium',
      titleKey: 'public.landing.showcase.benefits.profiles.title',
      descriptionKey: 'public.landing.showcase.benefits.profiles.description'
    },
    {
      icon: 'insights',
      titleKey: 'public.landing.showcase.benefits.progress.title',
      descriptionKey: 'public.landing.showcase.benefits.progress.description'
    }
  ];

  readonly mentorPreview = [
    {
      initials: 'CT',
      name: 'Camila Torres',
      role: 'Angular Mentor',
      match: '96%'
    },
    {
      initials: 'MR',
      name: 'Mateo Rivera',
      role: 'ASP.NET Core Mentor',
      match: '91%'
    },
    {
      initials: 'LM',
      name: 'Lucía Mendoza',
      role: 'SQL Server Mentor',
      match: '88%'
    }
  ];

  readonly skills = [
    'Angular',
    'TypeScript',
    'ASP.NET Core',
    'C#',
    'SQL Server',
    'UX/UI'
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.ngZone.runOutsideAngular(() => void this.initializeMotion());
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
  }

  private async initializeMotion(): Promise<void> {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger')
    ]);

    gsap.registerPlugin(ScrollTrigger);
    this.initializeHeroMotion(gsap);
  }

  private initializeHeroMotion(gsap: typeof import('gsap').gsap): void {
    const root = this.elementRef.nativeElement;

    this.gsapContext = gsap.context(() => {
      const heroTimeline = gsap.timeline({
        defaults: {
          duration: 0.86,
          ease: 'power3.out'
        }
      });

      heroTimeline
        .from('.hero-copy .eyebrow', { opacity: 0, y: 18 })
        .from('.hero-copy h1', { opacity: 0, y: 30 }, '-=0.58')
        .from('.hero-copy > p', { opacity: 0, y: 20 }, '-=0.54')
        .from('.hero-actions', { opacity: 0, y: 16 }, '-=0.48')
        .from('.stat-item', { opacity: 0, y: 24, stagger: 0.08 }, '-=0.34')
        .from('.main-preview', { opacity: 0, x: 34, scale: 0.94 }, '-=0.74')
        .from('.mentor-preview-row', { opacity: 0, x: 22, stagger: 0.09 }, '-=0.38')
        .from('.floating-chip', { opacity: 0, y: 18, scale: 0.9, stagger: 0.1 }, '-=0.46');

      this.animateCounters(root);

      gsap.from('.skills-strip', {
        scrollTrigger: {
          trigger: '.skills-strip',
          start: 'top 88%'
        },
        opacity: 0,
        y: 24,
        duration: 0.7,
        ease: 'power3.out'
      });

      gsap.from('.step-card', {
        scrollTrigger: {
          trigger: '.steps-grid',
          start: 'top 82%'
        },
        opacity: 0,
        y: 34,
        scale: 0.96,
        stagger: 0.12,
        duration: 0.82,
        ease: 'power3.out'
      });

      gsap.from('.feature-showcase', {
        scrollTrigger: {
          trigger: '.feature-showcase',
          start: 'top 78%'
        },
        opacity: 0,
        y: 42,
        scale: 0.985,
        duration: 0.9,
        ease: 'power3.out'
      });

      gsap.from('.benefit-item', {
        scrollTrigger: {
          trigger: '.benefits-grid',
          start: 'top 84%'
        },
        opacity: 0,
        x: 24,
        stagger: 0.08,
        duration: 0.68,
        ease: 'power3.out'
      });

      gsap.from('.cta-section', {
        scrollTrigger: {
          trigger: '.cta-section',
          start: 'top 84%'
        },
        opacity: 0,
        y: 36,
        duration: 0.82,
        ease: 'power3.out'
      });
    }, root);
  }

  private animateCounters(root: HTMLElement): void {
    const counters = root.querySelectorAll<HTMLElement>('.stat-item strong, .score-pill');

    counters.forEach((counterElement) => {
      const originalValue = counterElement.textContent?.trim() ?? '';
      const match = /^(\d+)(.*)$/.exec(originalValue);

      if (!match) {
        return;
      }

      const target = Number(match[1]);
      const suffix = match[2];
      const counter = { value: 0 };

      gsap.to(counter, {
        value: target,
        duration: 1.35,
        ease: 'power2.out',
        snap: {
          value: 1
        },
        scrollTrigger: {
          trigger: counterElement,
          start: 'top 92%',
          once: true
        },
        onUpdate: () => {
          counterElement.textContent = `${Math.round(counter.value)}${suffix}`;
        }
      });
    });
  }

}
