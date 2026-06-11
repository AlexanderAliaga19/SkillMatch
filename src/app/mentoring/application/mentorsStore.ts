/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { computed, inject, Injectable, signal } from '@angular/core';

import { Mentor } from '../domain/model/mentor.entity';
import { MentorApi } from '../infrastructure/mentorApi';

/**
 * Application store for the mentoring bounded context.
 *
 * @remarks
 * Keeps mentor data using Angular Signals. Presentation components read from
 * this store instead of owning static arrays directly. It also handles catalog
 * search, skill filtering and mentor lookup by id or name.
 *
 * @example
 * readonly mentors = this.mentorsStore.filteredMentors;
 */
@Injectable({
  providedIn: 'root'
})
export class MentorsStore {
  private readonly mentorApi = inject(MentorApi);

  private readonly mentorsSignal = signal<Mentor[]>([]);
  private readonly searchTermSignal = signal('');
  private readonly selectedSkillSignal = signal('All');

  readonly mentors = computed(() => this.mentorsSignal());

  readonly searchTerm = computed(() => this.searchTermSignal());

  readonly selectedSkill = computed(() => this.selectedSkillSignal());

  readonly featuredMentors = computed(() => this.mentorsSignal().slice(0, 3));

  readonly publicMentors = computed(() => this.featuredMentors());

  readonly skillFilters = computed(() => [
    'All',
    'Angular',
    'Vue',
    'ASP.NET Core',
    'C#',
    'SQL Server',
    'JavaScript',
    'UX/UI'
  ]);

  readonly filteredMentors = computed(() => {
    const searchTerm = this.searchTermSignal().trim().toLowerCase();
    const selectedSkill = this.selectedSkillSignal();

    return this.mentorsSignal().filter(mentor => {
      const matchesSkill = selectedSkill === 'All'
        || mentor.skills.some(skill => skill.toLowerCase() === selectedSkill.toLowerCase())
        || mentor.mainSkill.toLowerCase() === selectedSkill.toLowerCase();

      const matchesSearch = !searchTerm
        || mentor.name.toLowerCase().includes(searchTerm)
        || mentor.role.toLowerCase().includes(searchTerm)
        || mentor.university.toLowerCase().includes(searchTerm)
        || mentor.mainSkill.toLowerCase().includes(searchTerm)
        || mentor.skills.some(skill => skill.toLowerCase().includes(searchTerm));

      return matchesSkill && matchesSearch;
    });
  });

  /**
   * Loads mentor profiles from the infrastructure service.
   *
   * @remarks
   * The current API returns fake data. Later this can consume real backend data.
   */
  loadMentors(force = false): void {
    if (!force && this.mentorsSignal().length > 0) {
      return;
    }

    this.mentorApi.getMentors().subscribe({
      next: mentors => this.mentorsSignal.set(mentors),
      error: () => this.mentorsSignal.set([])
    });
  }

  reloadMentors(): void {
    this.loadMentors(true);
  }

  /**
   * Updates the mentor catalog search term.
   *
   * @param searchTerm - Text typed by the user in the catalog search input.
   */
  updateSearchTerm(searchTerm: string): void {
    this.searchTermSignal.set(searchTerm);
  }

  /**
   * Selects a skill filter for the mentor catalog.
   *
   * @param skill - Skill selected by the user.
   */
  selectSkill(skill: string): void {
    this.selectedSkillSignal.set(skill);
  }

  /**
   * Clears the mentor catalog filters.
   */
  clearFilters(): void {
    this.searchTermSignal.set('');
    this.selectedSkillSignal.set('All');
  }

  /**
   * Finds a mentor by id.
   *
   * @param id - Mentor identifier.
   * @returns The matching mentor or undefined.
   */
  getMentorById(id: number): Mentor | undefined {
    return this.mentorsSignal().find(mentor => mentor.id === id);
  }

  /**
   * Finds a mentor by full name.
   *
   * @param name - Mentor full name.
   * @returns The matching mentor or undefined.
   */
  getMentorByName(name: string): Mentor | undefined {
    return this.mentorsSignal().find(mentor => mentor.name === name);
  }
}
