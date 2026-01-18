import { apiClient } from "./client";

export interface QuizQuestion {
  id: string;
  questionText: string;
  questionType: "MCQ" | "MULTI_SELECT";
  options: string[];
  points: number;
  orderIndex: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  lessonId?: string;
  title: string;
  description?: string;
  quizType: "PRACTICE" | "GRADED";
  timeLimitSeconds: number;
  maxAttempts: number;
  isPublished: boolean;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  startedAt: string;
  submittedAt?: string;
  score?: number;
  totalPoints?: number;
  earnedPoints?: number;
  status: "IN_PROGRESS" | "SUBMITTED" | "GRADED";
}

export interface QuizResultAnswer {
  questionId: string;
  isCorrect: boolean;
  earnedPoints: number;
  correctAnswer: string | string[];
}

export interface QuizSubmissionResult {
  attemptId: string;
  score: number;
  totalPoints: number;
  earnedPoints: number;
  passed: boolean;
  submittedAt: string;
  results: QuizResultAnswer[];
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  fullName: string;
  score: number;
  completedAt: string;
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
}

export const quizzesApi = {
  getByCourse: (courseId: string) =>
    apiClient.get<{ quizzes: Quiz[] }>(`/quizzes/course/${courseId}`),

  getQuiz: (id: string) =>
    apiClient.get<Quiz>(`/quizzes/${id}`),

  startAttempt: (quizId: string) =>
    apiClient.post<QuizAttempt>(`/quizzes/${quizId}/attempts`),

  submitAttempt: (attemptId: string, answers: { questionId: string; answer: string | string[] }[]) =>
    apiClient.post<QuizSubmissionResult>(`/quizzes/attempts/${attemptId}/submit`, { answers }),

  getAttempt: (attemptId: string) =>
    apiClient.get<QuizAttempt>(`/quizzes/attempts/${attemptId}`),

  getMyAttempts: (quizId: string) =>
    apiClient.get<{ attempts: QuizAttempt[] }>(`/quizzes/${quizId}/my-attempts`),

  getLeaderboard: (quizId: string) =>
    apiClient.get<LeaderboardResponse>(`/quizzes/${quizId}/leaderboard`),
};
