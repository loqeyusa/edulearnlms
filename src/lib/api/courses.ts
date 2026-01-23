import { api } from "./client";

export interface Course {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: "TEXT" | "VIDEO" | "QUIZ";
  orderIndex: number;
}

export interface Module {
  id: string;
  title: string;
  orderIndex: number;
  lessons: Lesson[];
}

export interface CourseHierarchy extends Course {
  modules: Module[];
}

export interface CoursesResponse {
  courses: Course[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface LessonContent {
  id: string;
  lessonId: string;
  contentType: "TEXT" | "VIDEO" | "FILE" | "EMBED";
  content: string;
  orderIndex: number;
}

export interface LessonDetail {
  id: string;
  moduleId: string;
  title: string;
  type: string;
  orderIndex: number;
  contents: LessonContent[];
}

export const coursesApi = {
  getCourses: (params?: { page?: number; limit?: number; status?: string; search?: string }) =>
    api.get<CoursesResponse>("/courses", params),

  getCourse: (id: string) =>
    api.get<Course>(`/courses/${id}`),

  getCourseHierarchy: (id: string) =>
    api.get<CourseHierarchy>(`/courses/${id}/hierarchy`),

  getModules: (courseId: string) =>
    api.get<{ modules: Module[] }>(`/courses/${courseId}/modules`),

  getLessons: (moduleId: string) =>
    api.get<{ lessons: Lesson[] }>(`/modules/${moduleId}/lessons`),

  getLesson: (lessonId: string) =>
    api.get<LessonDetail>(`/lessons/${lessonId}`),

  getLessonContents: (lessonId: string) =>
    api.get<{ contents: LessonContent[] }>(`/lessons/${lessonId}/contents`),

  enrollInCourse: (courseId: string) =>
    api.post(`/progress/courses/${courseId}/enroll`),

  unenrollFromCourse: (courseId: string) =>
    api.delete(`/progress/courses/${courseId}/unenroll`),
};
