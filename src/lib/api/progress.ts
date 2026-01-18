import { apiClient } from "./client";

export interface CourseProgress {
  courseId: string;
  courseTitle: string;
  completionPercentage: number;
  lastAccessedAt: string;
}

export interface MyCoursesProgressResponse {
  courses: CourseProgress[];
}

export interface LessonProgress {
  lessonId: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  timeSpentSeconds: number;
  completedAt?: string;
}

export interface CourseProgressDetail {
  courseId: string;
  completionPercentage: number;
  completedLessons: number;
  totalLessons: number;
  timeSpentSeconds: number;
}

export const progressApi = {
  getMyCoursesProgress: () =>
    apiClient.get<MyCoursesProgressResponse>("/progress/my-courses"),

  getCourseProgress: (courseId: string) =>
    apiClient.get<CourseProgressDetail>(`/progress/courses/${courseId}`),

  getLessonProgress: (lessonId: string) =>
    apiClient.get<LessonProgress>(`/progress/lessons/${lessonId}`),

  updateLessonProgress: (
    lessonId: string,
    data: { status?: string; timeSpentSeconds?: number }
  ) => apiClient.post(`/progress/lessons/${lessonId}`, data),

  markLessonComplete: (lessonId: string) =>
    apiClient.post(`/progress/lessons/${lessonId}/complete`),
};
