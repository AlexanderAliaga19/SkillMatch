/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';

import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { RequestsStore } from '../../../application/requestsStore';
import { HelpRequest } from '../../../domain/model/helpRequest.entity';
import { MentorsStore } from '../../../../mentoring/application/mentorsStore';
import { Mentor } from '../../../../mentoring/domain/model/mentor.entity';
import { FeedbackStore } from '../../../../shared/application/feedbackStore';
import { AuthStore } from '../../../../iam/application/authStore';
import { UserRole } from '../../../../iam/domain/model/userRole.enum';

/**
 * Request form page for SkillMatch.
 *
 * @remarks
 * Allows students to create a focused academic help request. If the page receives
 * a mentorId through query params, the request is created with that mentor
 * already assigned.
 *
 * @example
 * <app-request-form-page />
 */
@Component({
  selector: 'app-request-form-page',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButton,
    MatCard,
    MatCardContent,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    MatIcon,
    MatSelect,
    MatOption,
    TranslatePipe
  ],
  templateUrl: './request-form-page.html',
  styleUrl: './request-form-page.css'
})
export class RequestFormPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly requestsStore = inject(RequestsStore);
  private readonly mentorsStore = inject(MentorsStore);
  private readonly feedbackStore = inject(FeedbackStore);
  private readonly authStore = inject(AuthStore);
  private readonly mentorIdSignal = signal<number | null>(null);
  private readonly requestIdSignal = signal<number | null>(null);
  private readonly formHydratedSignal = signal(false);

  selectedMentor?: Mentor;
  isSubmitting = false;

  readonly isEditMode = computed(() => Boolean(this.requestIdSignal()));
  readonly requestToEdit = computed(() => {
    const requestId = this.requestIdSignal();

    return requestId ? this.requestsStore.getRequestById(requestId) : undefined;
  });

  private readonly mentorPrefillEffect = effect(() => {
    const mentorId = this.mentorIdSignal();
    const mentors = this.mentorsStore.mentors();

    if (!mentorId || this.selectedMentor || mentors.length === 0) {
      return;
    }

    this.prefillFromMentor(mentorId);
  });

  private readonly requestPrefillEffect = effect(() => {
    const request = this.requestToEdit();

    if (!this.isEditMode() || !request || this.formHydratedSignal()) {
      return;
    }

    this.requestForm.patchValue({
      title: request.titleKey,
      course: request.courseKey,
      skill: request.skill,
      urgency: request.urgency || 'medium',
      description: request.descriptionKey
    });
    this.formHydratedSignal.set(true);
  });

  readonly requestForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)]
    }),
    course: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    skill: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    urgency: new FormControl('medium', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(20)]
    })
  });

  readonly urgencyOptions = [
    {
      value: 'low',
      labelKey: 'app.requests.form.urgency.low'
    },
    {
      value: 'medium',
      labelKey: 'app.requests.form.urgency.medium'
    },
    {
      value: 'high',
      labelKey: 'app.requests.form.urgency.high'
    }
  ];

  readonly courseOptions = [
    {
      value: 'Frontend Development',
      labelKey: 'app.requests.form.course.frontend'
    },
    {
      value: 'Backend Development',
      labelKey: 'app.requests.form.course.backend'
    }
  ];

  readonly skillOptions = [
    {
      value: 'Angular',
      label: 'Angular',
      area: 'Frontend Development'
    },
    {
      value: 'Angular Material',
      label: 'Angular Material',
      area: 'Frontend Development'
    },
    {
      value: 'React',
      label: 'React',
      area: 'Frontend Development'
    },
    {
      value: 'Vue',
      label: 'Vue',
      area: 'Frontend Development'
    },
    {
      value: 'Svelte',
      label: 'Svelte',
      area: 'Frontend Development'
    },
    {
      value: 'Next.js',
      label: 'Next.js',
      area: 'Frontend Development'
    },
    {
      value: 'Nuxt',
      label: 'Nuxt',
      area: 'Frontend Development'
    },
    {
      value: 'TypeScript',
      label: 'TypeScript',
      area: 'Frontend Development'
    },
    {
      value: 'JavaScript',
      label: 'JavaScript',
      area: 'Frontend Development'
    },
    {
      value: 'RxJS',
      label: 'RxJS',
      area: 'Frontend Development'
    },
    {
      value: 'Tailwind CSS',
      label: 'Tailwind CSS',
      area: 'Frontend Development'
    },
    {
      value: 'Bootstrap',
      label: 'Bootstrap',
      area: 'Frontend Development'
    },
    {
      value: 'HTML',
      label: 'HTML',
      area: 'Frontend Development'
    },
    {
      value: 'CSS',
      label: 'CSS',
      area: 'Frontend Development'
    },
    {
      value: 'SCSS',
      label: 'SCSS',
      area: 'Frontend Development'
    },
    {
      value: 'Vite',
      label: 'Vite',
      area: 'Frontend Development'
    },
    {
      value: 'UX/UI',
      label: 'UX/UI',
      area: 'Frontend Development'
    },
    {
      value: 'Figma',
      label: 'Figma',
      area: 'Frontend Development'
    },
    {
      value: 'Testing',
      label: 'Testing',
      area: 'Frontend Development'
    },
    {
      value: 'ASP.NET Core',
      label: 'ASP.NET Core',
      area: 'Backend Development'
    },
    {
      value: 'Entity Framework Core',
      label: 'Entity Framework Core',
      area: 'Backend Development'
    },
    {
      value: 'C#',
      label: 'C#',
      area: 'Backend Development'
    },
    {
      value: 'Java',
      label: 'Java',
      area: 'Backend Development'
    },
    {
      value: 'Spring Boot',
      label: 'Spring Boot',
      area: 'Backend Development'
    },
    {
      value: 'Node.js',
      label: 'Node.js',
      area: 'Backend Development'
    },
    {
      value: 'Express',
      label: 'Express',
      area: 'Backend Development'
    },
    {
      value: 'NestJS',
      label: 'NestJS',
      area: 'Backend Development'
    },
    {
      value: 'Python',
      label: 'Python',
      area: 'Backend Development'
    },
    {
      value: 'Django',
      label: 'Django',
      area: 'Backend Development'
    },
    {
      value: 'FastAPI',
      label: 'FastAPI',
      area: 'Backend Development'
    },
    {
      value: 'PHP',
      label: 'PHP',
      area: 'Backend Development'
    },
    {
      value: 'Laravel',
      label: 'Laravel',
      area: 'Backend Development'
    },
    {
      value: 'Go',
      label: 'Go',
      area: 'Backend Development'
    },
    {
      value: 'REST API',
      label: 'REST API',
      area: 'Backend Development'
    },
    {
      value: 'JWT',
      label: 'JWT',
      area: 'Backend Development'
    },
    {
      value: 'SQL Server',
      label: 'SQL Server',
      area: 'Backend Development'
    },
    {
      value: 'MySQL',
      label: 'MySQL',
      area: 'Backend Development'
    },
    {
      value: 'PostgreSQL',
      label: 'PostgreSQL',
      area: 'Backend Development'
    },
    {
      value: 'MongoDB',
      label: 'MongoDB',
      area: 'Backend Development'
    },
    {
      value: 'Docker',
      label: 'Docker',
      area: 'Backend Development'
    },
    {
      value: 'Clean Architecture',
      label: 'Clean Architecture',
      area: 'Backend Development'
    },
    {
      value: 'Microservices',
      label: 'Microservices',
      area: 'Backend Development'
    }
  ];

  ngOnInit(): void {
    const currentRole = this.authStore.currentRole();

    if (currentRole === UserRole.Mentor || currentRole === UserRole.Admin) {
      this.router.navigateByUrl('/requests');
      return;
    }

    this.requestsStore.loadRequests();
    this.mentorsStore.loadMentors();

    const requestId = Number(this.route.snapshot.paramMap.get('id'));

    if (requestId) {
      this.requestIdSignal.set(requestId);
      return;
    }

    const mentorId = Number(this.route.snapshot.queryParamMap.get('mentorId'));

    if (!mentorId) {
      return;
    }

    this.mentorIdSignal.set(mentorId);
    this.prefillFromMentor(mentorId);
  }

  onCourseChanged(): void {
    const selectedSkill = this.requestForm.controls.skill.value;

    if (!selectedSkill) {
      return;
    }

    const skillBelongsToCourse = this.filteredSkillOptions().some(option => option.value === selectedSkill);

    if (!skillBelongsToCourse) {
      this.requestForm.controls.skill.setValue('');
    }
  }

  filteredSkillOptions() {
    const selectedCourse = this.requestForm.controls.course.value;

    if (!selectedCourse) {
      return this.skillOptions;
    }

    return this.skillOptions.filter(option => option.area === selectedCourse);
  }

  getSelectedCourseLabelKey(): string {
    const selectedCourse = this.requestForm.controls.course.value;
    const selectedOption = this.courseOptions.find(option => option.value === selectedCourse);

    return selectedOption?.labelKey ?? 'app.requests.form.path.emptyCourse';
  }

  getSelectedSkillLabel(): string {
    return this.requestForm.controls.skill.value || 'app.requests.form.path.emptySkill';
  }

  getPathHintKey(): string {
    const selectedCourse = this.requestForm.controls.course.value;

    if (selectedCourse === 'Backend Development') {
      return 'app.requests.form.path.backendHint';
    }

    if (selectedCourse === 'Frontend Development') {
      return 'app.requests.form.path.frontendHint';
    }

    return 'app.requests.form.path.defaultHint';
  }

  private prefillFromMentor(mentorId: number): void {
    this.selectedMentor = this.mentorsStore.getMentorById(mentorId);

    if (!this.selectedMentor) {
      return;
    }

    const mentorSkill = this.getBestSkillForMentor(this.selectedMentor);
    const mentorCourse = this.getCourseBySkill(mentorSkill);

    this.requestForm.patchValue({
      course: mentorCourse,
      skill: mentorSkill
    });
  }

  createRequest(): void {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      this.feedbackStore.show('app.feedback.requestFormInvalid', 'error_outline', 'warning');
      return;
    }

    this.isSubmitting = true;
    this.requestsStore.loadRequests();
    const request = new HelpRequest({
      titleKey: this.requestForm.controls.title.value,
      courseKey: this.requestForm.controls.course.value,
      descriptionKey: this.requestForm.controls.description.value,
      urgency: this.requestForm.controls.urgency.value,
      skill: this.requestForm.controls.skill.value,
      mentorProfileId: this.selectedMentor?.id ?? this.requestToEdit()?.mentorProfileId ?? null,
      mentorKey: this.getMentorKey()
    });

    if (this.isEditMode()) {
      this.updateRequest(request);
      return;
    }

    this.requestsStore.createRequest(
        request
      )
      .pipe(finalize(() => this.isSubmitting = false))
      .subscribe(() => {
        this.feedbackStore.show('app.feedback.requestCreated', 'add_task', 'success');
        this.router.navigateByUrl('/requests');
      });
  }

  private updateRequest(request: HelpRequest): void {
    const requestId = this.requestIdSignal();

    if (!requestId) {
      return;
    }

    this.requestsStore.updateRequest(requestId, request)
      .pipe(finalize(() => this.isSubmitting = false))
      .subscribe(() => {
        this.feedbackStore.show('app.feedback.requestUpdated', 'edit_note', 'success');
        this.router.navigate(['/requests', requestId]);
      });
  }

  private getMentorKey(): string {
    if (!this.selectedMentor) {
      return this.requestToEdit()?.mentorKey ?? 'app.requests.mentorNames.notAssigned';
    }

    const mentorKeyMap: Record<string, string> = {
      'Camila Torres': 'app.requests.mentorNames.camila',
      'Mateo Rivera': 'app.requests.mentorNames.mateo',
      'Lucía Mendoza': 'app.requests.mentorNames.lucia',
      'Diego Salazar': 'app.requests.mentorNames.diego'
    };

    return mentorKeyMap[this.selectedMentor.name] ?? this.selectedMentor.name;
  }

  private getBestSkillForMentor(mentor: Mentor): string {
    const mentorSkills = mentor.skills.map(skill => skill.toLowerCase());
    const matchingOption = this.skillOptions.find(option => {
      const normalizedOption = option.value.toLowerCase();

      return mentorSkills.some(skill => skill === normalizedOption || skill.includes(normalizedOption) || normalizedOption.includes(skill));
    });

    return matchingOption?.value ?? mentor.mainSkill ?? '';
  }

  private getCourseBySkill(skill: string): string {
    const skillOption = this.skillOptions.find(option => option.value === skill);

    return skillOption?.area ?? 'Frontend Development';
  }
}
