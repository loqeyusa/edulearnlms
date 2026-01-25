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
  courseProgress: {
    id: string;
    courseId: string;
    completionPercentage: number;
    completedAt?: string;
  } | null;
  completedLessons: number;
  totalLessons: number;
  lessonProgress: LessonProgress[];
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

  enroll: (courseId: string) =>
    api.post(`/progress/courses/${courseId}/enroll`),
};
