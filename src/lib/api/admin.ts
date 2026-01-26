import { api } from "./client";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  full_name?: string;
  role: "ADMIN" | "INSTRUCTOR" | "STUDENT";
  status: "PENDING_OTP" | "PENDING_PROFILE" | "PENDING_ENROLLMENT" | "ACTIVE" | "SUSPENDED";
  profile_completed?: boolean;
  lastLoginAt?: string;
  last_login_at?: string;
  createdAt: string;
  created_at?: string;
  bio?: string;
  expertise?: string;
  qualifications?: string;
  linkedin_url?: string;
  education_level?: string;
  interests?: string[];
  goals?: string;
  avatar_url?: string;
}

export interface PendingInstructor {
  id: string;
  email: string;
  fullName: string;
  bio?: string;
  expertise?: string[];
  experience?: string;
  qualifications?: string;
  linkedinUrl?: string;
  createdAt: string;
}

export interface UserActivity {
  user: {
    id: string;
    email: string;
    role: string;
  };
  activity: {
    coursesEnrolled?: number;
    coursesCompleted?: number;
    quizAttempts?: number;
    averageQuizScore?: number;
    assignmentsSubmitted?: number;
    liveSessionsAttended?: number;
    coursesCreated?: number;
    studentsEnrolled?: number;
    lastActiveAt?: string;
  };
}

export interface AdminCourse {
  id: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  instructor: {
    id: string;
    email: string;
    fullName: string;
  };
  createdAt: string;
  enrollmentCount?: number;
}

export interface QuizStatistics {
  totalQuizzes: number;
  totalAttempts: number;
  averagePassRate: number;
  passThreshold: number;
  quizzes: Array<{
    quizId: string;
    title: string;
    attempts: number;
    passRate: number;
  }>;
}

export interface AdminLiveSession {
  id: string;
  title: string;
  status: "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
  instructor: {
    email: string;
    fullName: string;
  };
  attendanceCount: number;
  scheduledStart: string;
}

export interface AIUsageByInstructor {
  instructors: Array<{
    instructorId: string;
    email: string;
    fullName: string;
    totalTokens: number;
    generationCount: number;
    aiDisabled: boolean;
  }>;
  totalPlatformTokens: number;
}

export interface AuditLog {
  id: string;
  adminId: string;
  admin: {
    email: string;
    fullName: string;
  };
  action: string;
  targetType: string;
  targetId: string;
  reason?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const adminApi = {
  getUsers: (params?: {
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  }) =>
    api.get<{ users: AdminUser[]; pagination: Pagination }>("/admin/users", params),

  updateUserStatus: (userId: string, data: { status: string; reason?: string }) =>
    api.put<{ message: string; userId: string; status: string }>(
      `/admin/users/${userId}/status`,
      data
    ),

  getUserActivity: (userId: string) =>
    api.get<UserActivity>(`/admin/users/${userId}/activity`),

  getCourses: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get<{ courses: AdminCourse[]; pagination: Pagination }>("/admin/courses", params),

  updateCourseStatus: (courseId: string, data: { status: string; reason?: string }) =>
    api.put<{ message: string }>(`/admin/courses/${courseId}/status`, data),

  deleteCourse: (courseId: string, data?: { reason: string }) =>
    api.delete(`/admin/courses/${courseId}`, data),

  getQuizStatistics: () => api.get<QuizStatistics>("/admin/quizzes/statistics"),

  resetQuizAttempts: (data: { quizId: string; userId: string; reason: string }) =>
    api.post<{ message: string }>("/admin/quizzes/reset-attempts", data),

  getLiveSessions: (params?: { status?: string }) =>
    api.get<{ sessions: AdminLiveSession[] }>("/admin/live-sessions", params),

  forceEndSession: (sessionId: string, data: { reason: string }) =>
    api.post<{ message: string }>(`/admin/live-sessions/${sessionId}/force-end`, data),

  broadcastNotification: (data: { title: string; message: string; target: string }) =>
    api.post<{ message: string; recipientCount: number }>(
      "/admin/notifications/broadcast",
      data
    ),

  getAIUsage: () => api.get<AIUsageByInstructor>("/admin/ai/usage"),

  toggleInstructorAIAccess: (
    instructorId: string,
    data: { enabled: boolean; reason?: string }
  ) => api.put<{ message: string }>(`/admin/ai/instructors/${instructorId}/access`, data),

  getAuditLogs: (params?: {
    page?: number;
    limit?: number;
    action?: string;
    adminId?: string;
  }) =>
    api.get<{ logs: AuditLog[]; pagination: Pagination }>("/admin/audit-logs", params),

  getPendingInstructors: () =>
    api.get<{ users: PendingInstructor[]; pagination: Pagination }>("/admin/users", {
      role: "INSTRUCTOR",
      status: "PENDING_ENROLLMENT"
    }),

  enrollInstructor: (instructorId: string, status: "ACTIVE" | "SUSPENDED", reason: string) =>
    api.put<{ message: string }>(`/admin/users/${instructorId}/status`, { status, reason }),
};
