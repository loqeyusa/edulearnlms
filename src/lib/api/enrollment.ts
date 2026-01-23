import { api } from "./client";

export interface EnrollmentCheckResponse {
  isEnrolled: boolean;
  courseTitle?: string;
}

export const enrollmentApi = {
  checkEnrollment: async (courseId: string): Promise<boolean> => {
    try {
      // Check if user has course progress (indicates enrollment)
      const response = await api.get(`/progress/courses/${courseId}`);
      return true; // If we get a response, user is enrolled
    } catch (error: any) {
      // If 404 or error, user is not enrolled
      return false;
    }
  },

  getCourseTitle: async (courseId: string): Promise<string> => {
    try {
      const response = await api.get<{ title: string }>(`/courses/${courseId}`);
      return (response as any).data?.title || 'this course';
    } catch {
      return 'this course';
    }
  }
};
