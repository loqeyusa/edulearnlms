import { api } from "./client";

export interface Assignment {
  id: string;
  lessonId: string;
  courseId: string;
  title: string;
  instructions: string;
  maxPoints: number;
  dueDate: string;
  allowResubmission: boolean;
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  textContent?: string;
  fileUrls?: string[];
  status: "DRAFT" | "SUBMITTED" | "GRADED";
  submittedAt?: string;
  score?: number;
  feedback?: string;
  gradedAt?: string;
  gradedBy?: string;
}

export const assignmentsApi = {
  getAssignment: (id: string) =>
    api.get<Assignment>(`/assignments/${id}`),

  submit: (id: string, data: { textContent?: string; fileUrls?: string[] }) =>
    api.post<AssignmentSubmission>(`/assignments/${id}/submissions`, data),

  getMySubmissions: (id: string) =>
    api.get<{ submissions: AssignmentSubmission[] }>(`/assignments/${id}/my-submissions`),
};
