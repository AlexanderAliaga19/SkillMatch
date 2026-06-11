/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

export interface AdminUserSummary {
  id: number;
  fullName: string;
  email: string;
  role: string;
  isSuspended: boolean;
  createdAt: string;
}

export interface AdminRequestSummary {
  id: number;
  title: string;
  studentName: string;
  mentorName: string;
  skill: string;
  status: string;
  createdAt: string;
}

export interface AdminDashboard {
  totalUsers: number;
  totalStudents: number;
  totalMentors: number;
  totalAdmins: number;
  totalRequests: number;
  scheduledSessions: number;
  completedSessions: number;
  totalReviews: number;
  averageMentorRating: number;
  recentUsers: AdminUserSummary[];
  recentRequests: AdminRequestSummary[];
}
