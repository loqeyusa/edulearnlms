export { api, apiClient, getStoredAuth, setStoredAuth, clearStoredAuth } from "./client";
export { API_CONFIG, API_ENDPOINTS, getApiUrl } from "./config";
export { authApi } from "./auth";
export { progressApi } from "./progress";
export { coursesApi } from "./courses";
export { notificationsApi } from "./notifications";
export { liveSessionsApi } from "./live-sessions";
export { quizzesApi } from "./quizzes";
export { assignmentsApi } from "./assignments";
export { storageApi } from "./storage";
export { instructorApi } from "./instructor";
export { adminApi } from "./admin";
export { enrollmentApi } from "./enrollment";
export type { ApiError, ApiResponse, PaginationParams, PaginatedResponse } from "./types";
export type { CourseProgress, MyCoursesProgressResponse, CourseProgressDetail } from "./progress";
export type { Course, CourseHierarchy, Module, Lesson, LessonContent, LessonDetail } from "./courses";
export type { Notification, NotificationsResponse } from "./notifications";
export type { LiveSession, UpcomingSessionsResponse, JoinSessionResponse, AttendanceRecord, SessionRecording } from "./live-sessions";
export type { Quiz, QuizQuestion, QuizAttempt, QuizSubmissionResult, QuizResultAnswer, LeaderboardEntry } from "./quizzes";
export type { Assignment, AssignmentSubmission } from "./assignments";
export type {
  InstructorCourse,
  InstructorModule,
  InstructorLesson,
  InstructorQuiz,
  InstructorAssignment,
  QuizAnalytics,
  CourseCompletionAnalytics,
} from "./instructor";
