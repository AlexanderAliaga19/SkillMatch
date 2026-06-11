/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

/**
 * Represents a user profile inside SkillMatch.
 *
 * @remarks
 * This entity stores the profile data shown in the internal profile page.
 * Later, it can be mapped from a real backend response.
 *
 * @example
 * const profile = new UserProfile({
 *   fullName: 'Alexander Aliaga',
 *   initials: 'AA'
 * });
 */
export class UserProfile {
  id: number;
  fullName: string;
  initials: string;
  roleKey: string;
  level: string;
  descriptionKey: string;
  availabilityKey: string;
  availabilityModeKey: string;
  skills: string[];
  goals: UserProfileGoal[];
  availabilitySlots: UserProfileAvailabilitySlot[];

  constructor(profile: Partial<UserProfile> = {}) {
    this.id = profile.id ?? 0;
    this.fullName = profile.fullName ?? '';
    this.initials = profile.initials ?? '';
    this.roleKey = profile.roleKey ?? 'app.profile.hero.studentRole';
    this.level = profile.level ?? 'Intermediate';
    this.descriptionKey = profile.descriptionKey ?? 'app.profile.hero.description';
    this.availabilityKey = profile.availabilityKey ?? 'app.profile.hero.availability';
    this.availabilityModeKey = profile.availabilityModeKey ?? 'app.profile.availability.modeValue';
    this.skills = profile.skills ?? [];
    this.goals = profile.goals ?? [];
    this.availabilitySlots = profile.availabilitySlots ?? [];
  }
}

export interface UserProfileGoal {
  icon: string;
  titleKey: string;
  descriptionKey: string;
}

export interface UserProfileAvailabilitySlot {
  day: string;
  startTime: string;
  endTime: string;
}
