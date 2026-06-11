/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatChip } from '@angular/material/chips';
import { MatIcon } from '@angular/material/icon';

import { TranslatePipe } from '@ngx-translate/core';

import { MentorsStore } from '../../../application/mentorsStore';

/**
 * Public explore page for SkillMatch.
 *
 * @remarks
 * Shows a public preview of mentor recommendations using the mentoring store.
 * This keeps mentor data reusable between the public explore page and the
 * internal mentor catalog.
 *
 * @example
 * <app-explore-page />
 */
@Component({
  selector: 'app-explore-page',
  imports: [
    RouterLink,
    MatButton,
    MatCard,
    MatCardContent,
    MatChip,
    MatIcon,
    TranslatePipe
  ],
  templateUrl: './explore-page.html',
  styleUrl: './explore-page.css'
})
export class ExplorePage implements OnInit {
  private readonly mentorsStore = inject(MentorsStore);

  get publicMentors() {
    return this.mentorsStore.featuredMentors();
  }

  get featuredMentors() {
    return this.mentorsStore.featuredMentors();
  }

  get mentors() {
    return this.mentorsStore.featuredMentors();
  }

  get skillFilters() {
    return this.mentorsStore.skillFilters();
  }

  get skills() {
    return this.mentorsStore.skillFilters();
  }

  get popularSkills() {
    return this.mentorsStore.skillFilters();
  }

  ngOnInit(): void {
    this.mentorsStore.loadMentors();
  }
}
