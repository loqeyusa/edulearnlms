import { apiClient } from "./client";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: "ADMIN" | "INSTRUCTOR" | "STUDENT";
  status: "ACTIVE" | "SUSPENDED";
  enrollmentStatus?: "PENDING" | "ENROLLED" | "REJECTED";
  lastLoginAt?: string;
  createdAt: string;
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
    apiClient.get<{ users: AdminUser[]; pagination: Pagination }>("/admin/users", {
      params,
    }),

  updateUserStatus: (userId: string, data: { status: string; reason?: string }) =>
    apiClient.put<{ message: string; userId: string; status: string }>(
      `/admin/users/${userId}/status`,
      data
    ),

  getUserActivity: (userId: string) =>
    apiClient.get<UserActivity>(`/admin/users/${userId}/activity`),

  getCourses: (params?: { page?: number; limit?: number; status?: string }) =>
    apiClient.get<{ courses: AdminCourse[]; pagination: Pagination }>("/admin/courses", {
      params,
    }),

  updateCourseStatus: (courseId: string, data: { status: string; reason?: string }) =>
    apiClient.put<{ message: string }>(`/admin/courses/${courseId}/status`, data),

  deleteCourse: (courseId: string, data: { reason: string }) =>
    apiClient.delete(`/admin/courses/${courseId}`, { data }),

  getQuizStatistics: () => apiClient.get<QuizStatistics>("/admin/quizzes/statistics"),

  resetQuizAttempts: (data: { quizId: string; userId: string; reason: string }) =>
    apiClient.post<{ message: string }>("/admin/quizzes/reset-attempts", data),

  getLiveSessions: (params?: { status?: string }) =>
    apiClient.get<{ sessions: AdminLiveSession[] }>("/admin/live-sessions", { params }),

  forceEndSession: (sessionId: string, data: { reason: string }) =>
    apiClient.post<{ message: string }>(`/admin/live-sessions/${sessionId}/force-end`, data),

  broadcastNotification: (data: { title: string; message: string; target: string }) =>
    apiClient.post<{ message: string; recipientCount: number }>(
      "/admin/notifications/broadcast",
      data
    ),

  getAIUsage: () => apiClient.get<AIUsageByInstructor>("/admin/ai/usage"),

  toggleInstructorAIAccess: (
    instructorId: string,
    data: { enabled: boolean; reason?: string }
  ) => apiClient.put<{ message: string }>(`/admin/ai/instructors/${instructorId}/access`, data),

  getAuditLogs: (params?: {
    page?: number;
    limit?: number;
    action?: string;
    adminId?: string;
  }) =>
    apiClient.get<{ logs: AuditLog[]; pagination: Pagination }>("/admin/audit-logs", {
      params,
    }),

  getPendingInstructors: () =>
    apiClient.get<{ instructors: PendingInstructor[] }>("/admin/instructors/pending"),

  enrollInstructor: (instructorId: string, data: { action: "ENROLL" | "REJECT"; reason?: string }) =>
    apiClient.post<{ message: string }>(`/admin/instructors/${instructorId}/enroll`, data),
};
