export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
  API_VERSION: "/api/v1",
  TIMEOUT: 30000,
} as const;

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    SIGNUP: "/auth/signup",
    VERIFY_OTP: "/auth/verify-otp",
    RESEND_OTP: "/auth/resend-otp",
    COMPLETE_PROFILE_STUDENT: "/auth/complete-profile/student",
    COMPLETE_PROFILE_INSTRUCTOR: "/auth/complete-profile/instructor",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
  },
  USERS: "/users",
  COURSES: "/courses",
  PROGRESS: "/progress",
  QUIZZES: "/quizzes",
  ASSIGNMENTS: "/assignments",
  NOTIFICATIONS: "/notifications",
  LIVE_SESSIONS: "/live-sessions",
  AI_TOOLS: "/ai-tools",
  ANALYTICS: "/analytics",
  STORAGE: "/storage",
  ADMIN: "/admin",
  HEALTH: "/health",
} as const;

export function getApiUrl(endpoint: string): string {
  if (endpoint.startsWith("/health")) {
    return `${API_CONFIG.BASE_URL}${endpoint}`;
  }
  return `${API_CONFIG.BASE_URL}${API_CONFIG.API_VERSION}${endpoint}`;
}
