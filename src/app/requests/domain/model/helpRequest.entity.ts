/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

/**
 * Represents an academic help request inside SkillMatch.
 *
 * @remarks
 * This entity belongs to the requests bounded context. It stores the minimum
 * information needed to display a request card in the UI and later can be mapped
 * from a backend response.
 *
 * @example
 * const request = new HelpRequest({
 *   titleKey: 'app.requests.cards.angular.title',
 *   skill: 'Angular'
 * });
 */
export class HelpRequest {
  id: number;
  studentUserId: number;
  studentName: string;
  studentEmail: string;
  mentorProfileId: number | null;
  titleKey: string;
  courseKey: string;
  descriptionKey: string;
  urgency: string;
  statusKey: string;
  skill: string;
  mentorKey: string;
  createdKey: string;
  icon: string;
  tone: string;
  review: HelpRequestReview | null;
  session: MentoringSession | null;

  constructor(helpRequest: Partial<HelpRequest> = {}) {
    this.id = helpRequest.id ?? 0;
    this.studentUserId = helpRequest.studentUserId ?? 0;
    this.studentName = helpRequest.studentName ?? '';
    this.studentEmail = helpRequest.studentEmail ?? '';
    this.mentorProfileId = helpRequest.mentorProfileId ?? null;
    this.titleKey = helpRequest.titleKey ?? '';
    this.courseKey = helpRequest.courseKey ?? '';
    this.descriptionKey = helpRequest.descriptionKey ?? '';
    this.urgency = helpRequest.urgency ?? 'medium';
    this.statusKey = helpRequest.statusKey ?? '';
    this.skill = helpRequest.skill ?? '';
    this.mentorKey = helpRequest.mentorKey ?? '';
    this.createdKey = helpRequest.createdKey ?? '';
    this.icon = helpRequest.icon ?? 'school';
    this.tone = helpRequest.tone ?? 'purple';
    this.review = helpRequest.review ?? null;
    this.session = helpRequest.session ?? null;
  }
}

export interface HelpRequestReview {
  id: number;
  helpRequestId: number;
  mentorProfileId: number;
  studentUserId: number;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface MentoringSession {
  id: number;
  helpRequestId: number;
  mentorProfileId: number;
  studentUserId: number;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  notes: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  createdAt: string;
  updatedAt: string | null;
}
