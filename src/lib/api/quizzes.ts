import { api } from "./client";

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

export interface QuizGrade {
  id: string;
  quizId: string;
  attemptId: string;
  title: string;
  courseTitle: string;
  courseId: string;
  quizType: "PRACTICE" | "GRADED" | "NORMAL" | "LEADERBOARD";
  score: number;
  maxScore: number;
  percentage: number;
  completedAt: string;
}

export const quizzesApi = {
  getMyQuizzes: () =>
    api.get<{ quizzes: any[] }>(`/quizzes/my-quizzes`),

  getMyGrades: () =>
    api.get<{ grades: QuizGrade[] }>(`/quizzes/student/my-grades`),

  getByCourse: (courseId: string) =>
    api.get<{ quizzes: Quiz[] }>(`/quizzes/course/${courseId}`),

  getQuiz: (id: string) =>
    api.get<Quiz>(`/quizzes/${id}`),

  startAttempt: (quizId: string) =>
    api.post<QuizAttempt>(`/quizzes/${quizId}/attempts`),

  submitAttempt: (attemptId: string, answers: { questionId: string; answer: string | string[] }[]) =>
    api.post<QuizSubmissionResult>(`/quizzes/attempts/${attemptId}/submit`, { answers }),

  getAttempt: (attemptId: string) =>
    api.get<QuizAttempt>(`/quizzes/attempts/${attemptId}`),

  getMyAttempts: (quizId: string) =>
    api.get<{ attempts: QuizAttempt[] }>(`/quizzes/${quizId}/my-attempts`),

  getLeaderboard: (quizId: string) =>
    api.get<LeaderboardResponse>(`/quizzes/${quizId}/leaderboard`),
};
