import { api } from "./client";

export interface StudentAssignment {
  id: string;
  lessonId: string;
  title: string;
  instructions?: string;
  maxPoints: number;
  dueDate?: string;
  allowResubmission: boolean;
  createdAt: string;
  lesson?: {
    id: string;
    title: string;
    module?: {
      id: string;
      title: string;
      course?: {
        id: string;
        title: string;
      };
    };
  };
  mySubmission?: StudentSubmission;
}

export interface StudentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  textContent?: string;
  fileUrls?: string[];
  status: "SUBMITTED" | "GRADED" | "RESUBMITTED";
  grade?: number;
  feedback?: string;
  submittedAt: string;
  gradedAt?: string;
}

export interface CreateSubmissionRequest {
  textContent?: string;
  fileUrls?: string[];
}

export const studentApi = {
  // Get assignments for a specific lesson
  getAssignmentsByLesson: (lessonId: string) =>
    api.get<{ assignments: StudentAssignment[] }>(`/assignments/lesson/${lessonId}`),

  // Get single assignment details
  getAssignment: (id: string) =>
    api.get<{ data: StudentAssignment }>(`/assignments/${id}`),

  // Submit assignment
  submitAssignment: (assignmentId: string, data: CreateSubmissionRequest) =>
    api.post<{ data: StudentSubmission }>(`/assignments/${assignmentId}/submissions`, data),

  // Get my submissions for an assignment
  getMySubmissions: (assignmentId: string) =>
    api.get<{ data: StudentSubmission[] }>(`/assignments/${assignmentId}/my-submissions`),
};
