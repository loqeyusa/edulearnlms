import { api } from "./client";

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
    api.get<MyCoursesProgressResponse>("/progress/my-courses"),

  getCourseProgress: (courseId: string) =>
    api.get<CourseProgressDetail>(`/progress/courses/${courseId}`),

  getLessonProgress: (lessonId: string) =>
    api.get<LessonProgress>(`/progress/lessons/${lessonId}`),

  updateLessonProgress: (
    lessonId: string,
    data: { status?: string; timeSpentSeconds?: number }
  ) => api.post(`/progress/lessons/${lessonId}`, data),

  markLessonComplete: (lessonId: string) =>
    api.post(`/progress/lessons/${lessonId}/complete`),
};
