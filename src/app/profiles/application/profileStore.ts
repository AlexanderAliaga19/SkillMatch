/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, inject, Injectable, signal } from '@angular/core';

import { catchError, Observable, of, tap } from 'rxjs';

import { ProfileApi } from '../infrastructure/profileApi';
import { ProfileStorage } from '../infrastructure/profileStorage';
import { UserProfile, UserProfileGoal } from '../domain/model/userProfile.entity';
import { TokenStorage } from '../../iam/infrastructure/tokenStorage';
import { AuthenticatedUser } from '../../iam/domain/model/authenticatedUser.entity';
import { RequestsStore } from '../../requests/application/requestsStore';
import { AuthStore } from '../../iam/application/authStore';
import { UserRole } from '../../iam/domain/model/userRole.enum';

/**
 * Application store for the profile bounded context.
 *
 * @remarks
 * Keeps the current user profile state using Angular Signals. The profile page
 * reads from this store instead of owning static profile data directly.
 *
 * @example
 * readonly profile = this.profileStore.profile;
 */
@Injectable({
  providedIn: 'root'
})
export class ProfileStore {
  private readonly profileApi = inject(ProfileApi);
  private readonly profileStorage = inject(ProfileStorage);
  private readonly tokenStorage = inject(TokenStorage);
  private readonly requestsStore = inject(RequestsStore);
  private readonly authStore = inject(AuthStore);
  private loadedUserKey: string | null = null;

  private readonly profileSignal = signal<UserProfile>(this.buildDefaultProfile());

  readonly profile = computed(() => this.profileSignal());
  readonly isMentor = computed(() => this.authStore.currentRole() === UserRole.Mentor);

  readonly stats = computed(() => {
    if (this.isMentor()) {
      return [
        {
          value: this.requestsStore.requests().length.toString(),
          labelKey: 'app.profile.stats.assignedRequests',
          icon: 'assignment_ind',
          tone: 'purple'
        },
        {
          value: this.completedRequestsCount().toString(),
          labelKey: 'app.profile.stats.completedSessions',
          icon: 'verified',
          tone: 'green'
        },
        {
          value: this.mentorRating(),
          labelKey: 'app.profile.stats.mentorRating',
          icon: 'star',
          tone: 'orange'
        },
        {
          value: this.profileSignal().availabilitySlots.length.toString(),
          labelKey: 'app.profile.stats.availabilitySlots',
          icon: 'event_available',
          tone: 'pink'
        }
      ];
    }

    return [
      {
        value: `${this.skillMatchRate()}%`,
        labelKey: 'app.profile.stats.skillMatches',
        icon: 'hub',
        tone: 'purple'
      },
      {
        value: this.completedRequestsCount().toString(),
        labelKey: 'app.profile.stats.completedRequests',
        icon: 'verified',
        tone: 'green'
      },
      {
        value: this.mentorRating(),
        labelKey: 'app.profile.stats.mentorRating',
        icon: 'star',
        tone: 'orange'
      },
      {
        value: `${this.completedRequestsCount()}d`,
        labelKey: 'app.profile.stats.learningStreak',
        icon: 'local_fire_department',
        tone: 'pink'
      }
    ];
  });

  readonly goals = computed(() => this.profileSignal().goals);

  readonly activities = computed(() => {
    const recentRequests = this.requestsStore.requests()
      .slice()
      .sort((firstRequest, secondRequest) => secondRequest.id - firstRequest.id)
      .slice(0, 3);

    if (recentRequests.length === 0) {
      return [
        {
          icon: 'tips_and_updates',
          titleKey: 'app.profile.activity.empty.title',
          descriptionKey: 'app.profile.activity.empty.description',
          timeKey: 'app.profile.activity.empty.time'
        }
      ];
    }

    return recentRequests.map(request => ({
      icon: this.getActivityIcon(request.statusKey),
      titleKey: request.titleKey,
      descriptionKey: request.descriptionKey,
      timeKey: request.createdKey
    }));
  });

  readonly availability = computed(() => {
    const slots = this.profileSignal().availabilitySlots;

    if (slots.length === 0) {
      return [
        {
          labelKey: 'app.profile.availability.mode',
          valueKey: 'app.profile.availability.modeValue',
          icon: 'videocam'
        }
      ];
    }

    return slots.map(slot => ({
      labelKey: `app.profile.days.${slot.day.toLowerCase()}`,
      valueKey: `${slot.startTime} - ${slot.endTime}`,
      icon: this.isWeekend(slot.day) ? 'weekend' : 'calendar_month'
    }));
  });

  readonly mentorRatingValue = computed(() => this.mentorRating());

  readonly nextSessions = computed(() => this.requestsStore.requests()
    .filter(request => request.session?.status === 'Scheduled')
    .filter(request => new Date(request.session?.scheduledAt ?? '').getTime() >= Date.now() - 300000)
    .sort((firstRequest, secondRequest) => {
      return new Date(firstRequest.session?.scheduledAt ?? '').getTime()
        - new Date(secondRequest.session?.scheduledAt ?? '').getTime();
    })
    .slice(0, 3));

  loadProfile(): void {
    const currentUserKey = this.getCurrentUserKey();

    if (this.loadedUserKey === currentUserKey && this.profileSignal().id !== 0) {
      return;
    }

    if (this.loadedUserKey !== currentUserKey) {
      this.loadedUserKey = currentUserKey;
      this.profileSignal.set(this.buildDefaultProfile());
    }

    this.requestsStore.loadRequests();

    this.profileApi.getCurrentProfile().subscribe({
      next: profile => {
        const safeProfile = this.ensureDisplayProfile(profile);
        this.profileSignal.set(safeProfile);
        this.profileStorage.saveProfile(safeProfile);
      },
      error: () => {
        const storedProfile = this.profileStorage.getProfile();
        this.profileSignal.set(this.ensureDisplayProfile(storedProfile ?? this.buildDefaultProfile()));
      }
    });
  }

  updateProfile(profile: Partial<UserProfile>): Observable<UserProfile> {
    const updatedProfile = new UserProfile({
      ...this.profileSignal(),
      ...profile,
      initials: this.buildInitials(profile.fullName ?? this.profileSignal().fullName)
    });

    return this.profileApi.updateCurrentProfile(updatedProfile).pipe(
      tap(savedProfile => {
        const safeProfile = this.ensureDisplayProfile(savedProfile);
        this.profileSignal.set(safeProfile);
        this.profileStorage.saveProfile(safeProfile);
        this.syncStoredUser(safeProfile);
      }),
      catchError(() => {
        this.profileSignal.set(updatedProfile);
        this.profileStorage.saveProfile(updatedProfile);
        this.syncStoredUser(updatedProfile);

        return of(updatedProfile);
      })
    );
  }

  buildGoalsFromText(goalsText: string): UserProfileGoal[] {
    const icons = ['architecture', 'security', 'storage', 'auto_awesome'];

    return goalsText
      .split('\n')
      .map(goal => goal.trim())
      .filter(goal => Boolean(goal))
      .map((goal, index) => {
        const [title, description] = goal.split('|').map(part => part.trim());

        return {
          icon: icons[index % icons.length],
          titleKey: title,
          descriptionKey: description || 'app.profile.goals.custom.description'
        };
      });
  }

  goalsToText(goals: UserProfileGoal[]): string {
    return goals
      .map(goal => `${goal.titleKey} | ${goal.descriptionKey}`)
      .join('\n');
  }

  buildAvailabilityFromText(availabilityText: string) {
    return availabilityText
      .split('\n')
      .map(slot => slot.trim())
      .filter(slot => Boolean(slot))
      .map(slot => {
        const [day, startTime, endTime] = slot.split('|').map(part => part.trim());

        return {
          day: this.normalizeDay(day),
          startTime: startTime || '19:00',
          endTime: endTime || '22:00'
        };
      })
      .filter(slot => Boolean(slot.day));
  }

  availabilityToText(): string {
    return this.profileSignal()
      .availabilitySlots
      .map(slot => `${slot.day} | ${slot.startTime} | ${slot.endTime}`)
      .join('\n');
  }

  private buildInitials(fullName: string): string {
    const initials = fullName
      .trim()
      .split(' ')
      .filter(namePart => Boolean(namePart))
      .slice(0, 2)
      .map(namePart => namePart[0]?.toUpperCase())
      .join('');

    return initials || 'SM';
  }

  private ensureDisplayProfile(profile: UserProfile): UserProfile {
    const fallbackProfile = this.buildDefaultProfile();

    return new UserProfile({
      ...fallbackProfile,
      ...profile,
      fullName: profile.fullName || fallbackProfile.fullName,
      initials: profile.initials || this.buildInitials(profile.fullName || fallbackProfile.fullName),
      skills: profile.skills.length > 0 ? profile.skills : fallbackProfile.skills,
      goals: profile.goals.length > 0 ? profile.goals : fallbackProfile.goals,
      availabilitySlots: profile.availabilitySlots.length > 0
        ? profile.availabilitySlots
        : fallbackProfile.availabilitySlots
    });
  }

  private buildDefaultProfile(): UserProfile {
    const currentUser = this.tokenStorage.getUser();
    const isMentor = currentUser?.role === UserRole.Mentor;
    const fullName = currentUser?.fullName?.trim() || (isMentor ? 'SkillMatch Mentor' : 'SkillMatch Student');

    return new UserProfile({
      id: 0,
      fullName,
      initials: this.buildInitials(fullName),
      roleKey: isMentor ? 'SkillMatch Mentor' : 'app.profile.hero.studentRole',
      level: 'Intermediate',
      descriptionKey: isMentor ? 'app.profile.hero.mentorDescription' : 'app.profile.hero.description',
      availabilityKey: 'app.profile.hero.availability',
      availabilityModeKey: 'app.profile.availability.modeValue',
      skills: isMentor ? [
        'Angular',
        'Frontend',
        'API'
      ] : [
        'Angular',
        'TypeScript',
        'ASP.NET Core',
        'SQL',
        'UX/UI',
        'API'
      ],
      goals: isMentor ? [
        {
          icon: 'support_agent',
          titleKey: 'Better student context',
          descriptionKey: 'Review blockers and expected outcomes before each mentoring session.'
        },
        {
          icon: 'hub',
          titleKey: 'Skill-based matching',
          descriptionKey: 'Keep your skills updated so SkillMatch can route compatible requests.'
        }
      ] : [
        {
          icon: 'architecture',
          titleKey: 'Frontend architecture',
          descriptionKey: 'Build cleaner Angular features with reusable components.'
        },
        {
          icon: 'security',
          titleKey: 'Backend fundamentals',
          descriptionKey: 'Connect SkillMatch with APIs, JWT and database persistence.'
        },
        {
          icon: 'storage',
          titleKey: 'Database practice',
          descriptionKey: 'Model requests, mentors and progress using real SQL data.'
        }
      ],
      availabilitySlots: [
        {
          day: 'Monday',
          startTime: '19:00',
          endTime: '22:00'
        },
        {
          day: 'Saturday',
          startTime: '10:00',
          endTime: '13:00'
        }
      ]
    });
  }

  private getCurrentUserKey(): string {
    const currentUser = this.tokenStorage.getUser();

    return currentUser?.id ? currentUser.id.toString() : currentUser?.email || 'guest';
  }

  private completedRequestsCount(): number {
    return this.requestsStore.requests().filter(request => request.statusKey === 'app.requests.status.completed').length;
  }

  private skillMatchesCount(): number {
    return this.requestsStore.requests().filter(request => {
      return request.statusKey === 'app.requests.status.matched'
        || request.statusKey === 'app.requests.status.inProgress'
        || request.statusKey === 'app.requests.status.completed';
    }).length;
  }

  private skillMatchRate(): number {
    const requests = this.requestsStore.requests();

    if (requests.length === 0) {
      return 0;
    }

    return Math.round((this.skillMatchesCount() / requests.length) * 100);
  }

  private mentorRating(): string {
    return this.completedRequestsCount() > 0 ? '4.8' : '0.0';
  }

  private isWeekend(day: string): boolean {
    return day === 'Saturday' || day === 'Sunday';
  }

  private normalizeDay(day: string): string {
    const normalizedDay = day.trim().toLowerCase();
    const dayMap: Record<string, string> = {
      monday: 'Monday',
      lunes: 'Monday',
      tuesday: 'Tuesday',
      martes: 'Tuesday',
      wednesday: 'Wednesday',
      miercoles: 'Wednesday',
      'miércoles': 'Wednesday',
      thursday: 'Thursday',
      jueves: 'Thursday',
      friday: 'Friday',
      viernes: 'Friday',
      saturday: 'Saturday',
      sabado: 'Saturday',
      'sábado': 'Saturday',
      sunday: 'Sunday',
      domingo: 'Sunday'
    };

    return dayMap[normalizedDay] ?? '';
  }

  private syncStoredUser(profile: UserProfile): void {
    const currentUser = this.tokenStorage.getUser();

    if (!currentUser) {
      return;
    }

    this.tokenStorage.saveUser(new AuthenticatedUser({
      ...currentUser,
      fullName: profile.fullName
    }));
  }

  private getActivityIcon(statusKey: string): string {
    const iconMap: Record<string, string> = {
      'app.requests.status.pending': 'schedule',
      'app.requests.status.matched': 'hub',
      'app.requests.status.inProgress': 'rocket_launch',
      'app.requests.status.completed': 'verified'
    };

    return iconMap[statusKey] ?? 'add_task';
  }
}

