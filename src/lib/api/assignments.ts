import { api } from "./client";

export interface Assignment {
  id: string;
  lessonId: string;
  courseId: string;
  courseTitle?: string;
  lessonTitle?: string;
  title: string;
  instructions: string;
  maxPoints: number;
  dueDate: string;
  allowResubmission: boolean;
  createdAt: string;
  status?: "NOT_STARTED" | "DRAFT" | "SUBMITTED" | "GRADED";
  submissionId?: string;
  score?: number;
  submittedAt?: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  textContent?: string;
  fileUrls?: string[];
  status: "DRAFT" | "SUBMITTED" | "GRADED";
  submittedAt?: string;
  score?: number; // Alias for grade
  grade?: number; // Actual property from backend
  feedback?: string;
  gradedAt?: string;
  gradedBy?: string;
  createdAt: string;
}

export interface AssignmentGrade {
  id: string;
  assignmentId: string;
  title: string;
  maxPoints: number;
  score: number;
  percentage: number;
  courseTitle: string;
  courseId: string;
  lessonTitle: string;
  submittedAt: string;
  gradedAt: string;
  feedback?: string;
}

export const assignmentsApi = {
  getMyAssignments: () =>
    api.get<{ assignments: Assignment[] }>(`/assignments/student/my-assignments`),

  getMyGrades: () =>
    api.get<{ grades: AssignmentGrade[] }>(`/assignments/student/my-grades`),

  getAssignment: (id: string) =>
    api.get<Assignment>(`/assignments/${id}`),

  submit: (id: string, data: { textContent?: string; fileUrls?: string[] }) =>
    api.post<AssignmentSubmission>(`/assignments/${id}/submissions`, data),

  getMySubmissions: (id: string) =>
    api.get<{ submissions: AssignmentSubmission[] }>(`/assignments/${id}/my-submissions`),
};
