/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

/**
 * Represents a mentor profile inside SkillMatch.
 *
 * @remarks
 * This entity belongs to the mentoring bounded context. It stores the basic data
 * needed to render mentor cards in both internal and public pages.
 *
 * Some alias properties are included because the public Explore page and the
 * internal Mentor Catalog can use slightly different display names.
 *
 * @example
 * const mentor = new Mentor({
 *   name: 'Camila Torres',
 *   mainSkill: 'Angular'
 * });
 */
export class Mentor {
  id: number;
  userId: number;
  name: string;
  role: string;
  bio: string;
  university: string;
  mainSkill: string;
  level: string;
  rating: string;
  sessions: number;
  availabilityKey: string;
  responseTime: string;
  avatar: string;
  gradient: string;
  skills: string[];
  match: string;

  initials: string;
  availability: string;
  tags: string[];
  availabilitySlots: MentorAvailabilitySlot[];

  constructor(mentor: Partial<Mentor> = {}) {
    this.id = mentor.id ?? 0;
    this.userId = mentor.userId ?? 0;
    this.name = mentor.name ?? '';
    this.role = mentor.role ?? '';
    this.bio = mentor.bio ?? '';
    this.university = mentor.university ?? '';
    this.mainSkill = mentor.mainSkill ?? '';
    this.level = mentor.level ?? '';
    this.rating = mentor.rating ?? '0.0';
    this.sessions = mentor.sessions ?? 0;
    this.availabilityKey = mentor.availabilityKey ?? 'app.common.availableToday';
    this.responseTime = mentor.responseTime ?? '10';
    this.avatar = mentor.avatar ?? '';
    this.gradient = mentor.gradient ?? 'purple';
    this.skills = mentor.skills ?? [];
    this.match = mentor.match ?? '90%';

    this.initials = mentor.initials ?? this.avatar;
    this.availability = mentor.availability ?? this.availabilityKey;
    this.tags = mentor.tags ?? this.skills;
    this.availabilitySlots = mentor.availabilitySlots ?? [];
  }
}

export interface MentorAvailabilitySlot {
  day: string;
  startTime: string;
  endTime: string;
}
