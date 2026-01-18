import { apiClient } from "./client";

export interface InstructorCourse {
  id: string;
  title: string;
  description?: string;
  instructorId: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
  enrollmentCount?: number;
}

export interface CreateCourseRequest {
  title: string;
  description?: string;
}

export interface UpdateCourseRequest {
  title?: string;
  description?: string;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

export interface InstructorModule {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  orderIndex: number;
  createdAt: string;
}

export interface CreateModuleRequest {
  title: string;
  description?: string;
  orderIndex: number;
}

export interface UpdateModuleRequest {
  title?: string;
  description?: string;
  orderIndex?: number;
}

export interface InstructorLesson {
  id: string;
  moduleId: string;
  title: string;
  description?: string;
  orderIndex: number;
  isPublished: boolean;
  createdAt: string;
}

export interface CreateLessonRequest {
  title: string;
  description?: string;
  orderIndex: number;
}

export interface UpdateLessonRequest {
  title?: string;
  description?: string;
  orderIndex?: number;
  isPublished?: boolean;
}

export interface LessonContentVersion {
  id: string;
  lessonId: string;
  contentType: "TEXT" | "VIDEO" | "FILE" | "EMBED";
  contentData: Record<string, unknown>;
  version: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreateContentRequest {
  contentType: "TEXT" | "VIDEO" | "FILE" | "EMBED";
  contentData: Record<string, unknown>;
}

export interface InstructorQuiz {
  id: string;
  courseId: string;
  lessonId?: string;
  title: string;
  description?: string;
  quizType: "PRACTICE" | "GRADED";
  timeLimitSeconds: number;
  maxAttempts: number;
  passThreshold: number;
  isPublished: boolean;
  createdAt: string;
  questionCount?: number;
}

export interface CreateQuizRequest {
  courseId: string;
  lessonId?: string;
  title: string;
  description?: string;
  quizType?: "PRACTICE" | "GRADED";
  timeLimitSeconds?: number;
  maxAttempts?: number;
  passThreshold?: number;
}

export interface UpdateQuizRequest {
  title?: string;
  description?: string;
  quizType?: "PRACTICE" | "GRADED";
  timeLimitSeconds?: number;
  maxAttempts?: number;
  passThreshold?: number;
  isPublished?: boolean;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  questionText: string;
  questionType: "MCQ" | "MULTI_SELECT";
  options: string[];
  correctAnswer: string | string[];
  points: number;
  orderIndex: number;
}

export interface CreateQuestionRequest {
  questionText: string;
  questionType: "MCQ" | "MULTI_SELECT";
  options: string[];
  correctAnswer: string | string[];
  points?: number;
  orderIndex: number;
}

export interface UpdateQuestionRequest {
  questionText?: string;
  options?: string[];
  correctAnswer?: string | string[];
  points?: number;
  orderIndex?: number;
}

export interface InstructorAssignment {
  id: string;
  lessonId: string;
  title: string;
  instructions?: string;
  maxPoints: number;
  dueDate?: string;
  allowResubmission: boolean;
  createdAt: string;
  submissionCount?: number;
  pendingCount?: number;
}

export interface CreateAssignmentRequest {
  lessonId: string;
  title: string;
  instructions?: string;
  maxPoints?: number;
  dueDate?: string;
  allowResubmission?: boolean;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  student?: {
    email: string;
    fullName: string;
  };
  textContent?: string;
  fileUrls?: string[];
  status: "SUBMITTED" | "GRADED" | "RESUBMITTED";
  score?: number;
  feedback?: string;
  submittedAt: string;
  gradedAt?: string;
}

export interface GradeSubmissionRequest {
  score: number;
  feedback?: string;
}

export interface QuizAnalytics {
  quizId: string;
  title: string;
  totalAttempts: number;
  averageScore: number;
  passRate: number;
  passThreshold: number;
}

export interface CourseCompletionAnalytics {
  courseId: string;
  title: string;
  totalEnrolled: number;
  completedCount: number;
  completionRate: number;
  averageProgress: number;
}

export interface InstructorLiveSession {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  status: "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
  scheduledStart: string;
  actualStart?: string;
  actualEnd?: string;
  attendanceCount?: number;
}

export interface CreateLiveSessionRequest {
  courseId: string;
  title: string;
  description?: string;
  scheduledStart: string;
}

export interface GenerateNotesRequest {
  topic: string;
  context?: string;
  lessonId?: string;
  difficulty?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  maxTokens?: number;
}

export interface GenerateQuizRequest {
  topic: string;
  context?: string;
  lessonId?: string;
  questionCount?: number;
  difficulty?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  questionTypes?: ("MCQ" | "MULTI_SELECT")[];
}

export interface AIGenerationResponse {
  generationId: string;
  notes: {
    title: string;
    summary: string;
    sections: Array<{
      heading: string;
      content: string;
      keyPoints: string[];
    }>;
    keyTerms: Array<{
      term: string;
      definition: string;
    }>;
  };
  tokensUsed: number;
  model: string;
  createdAt: string;
}

export interface AIQuizGenerationResponse {
  generationId: string;
  quiz: {
    title: string;
    description: string;
    questions: Array<{
      questionText: string;
      questionType: "MCQ" | "MULTI_SELECT";
      options: string[];
      correctAnswer: string | string[];
      explanation: string;
    }>;
  };
  tokensUsed: number;
  model: string;
  createdAt: string;
}

export interface AIUsageResponse {
  totalTokensUsed: number;
  totalGenerations: number;
  breakdown: {
    notes: { count: number; tokens: number };
    quiz: { count: number; tokens: number };
  };
}

export interface AIGeneration {
  id: string;
  type: "notes" | "quiz";
  topic: string;
  tokensUsed: number;
  createdAt: string;
  published: boolean;
}

export const instructorApi = {
  getMyCourses: () =>
    apiClient.get<{ courses: InstructorCourse[] }>("/courses"),

  createCourse: (data: CreateCourseRequest) =>
    apiClient.post<InstructorCourse>("/courses", data),

  getCourse: (id: string) =>
    apiClient.get<InstructorCourse>(`/courses/${id}`),

  updateCourse: (id: string, data: UpdateCourseRequest) =>
    apiClient.put<InstructorCourse>(`/courses/${id}`, data),

  publishCourse: (id: string) =>
    apiClient.post(`/courses/${id}/publish`),

  getModules: (courseId: string) =>
    apiClient.get<{ modules: InstructorModule[] }>(`/courses/${courseId}/modules`),

  createModule: (courseId: string, data: CreateModuleRequest) =>
    apiClient.post<InstructorModule>(`/courses/${courseId}/modules`, data),

  updateModule: (courseId: string, moduleId: string, data: UpdateModuleRequest) =>
    apiClient.put<InstructorModule>(`/courses/${courseId}/modules/${moduleId}`, data),

  deleteModule: (courseId: string, moduleId: string) =>
    apiClient.delete(`/courses/${courseId}/modules/${moduleId}`),

  getLessons: (moduleId: string) =>
    apiClient.get<{ lessons: InstructorLesson[] }>(`/modules/${moduleId}/lessons`),

  createLesson: (moduleId: string, data: CreateLessonRequest) =>
    apiClient.post<InstructorLesson>(`/modules/${moduleId}/lessons`, data),

  updateLesson: (moduleId: string, lessonId: string, data: UpdateLessonRequest) =>
    apiClient.put<InstructorLesson>(`/modules/${moduleId}/lessons/${lessonId}`, data),

  deleteLesson: (moduleId: string, lessonId: string) =>
    apiClient.delete(`/modules/${moduleId}/lessons/${lessonId}`),

  getLessonContents: (lessonId: string) =>
    apiClient.get<{ contents: LessonContentVersion[] }>(`/lessons/${lessonId}/contents`),

  createContent: (lessonId: string, data: CreateContentRequest) =>
    apiClient.post<LessonContentVersion>(`/lessons/${lessonId}/contents`, data),

  activateContent: (contentId: string) =>
    apiClient.post(`/lessons/contents/${contentId}/activate`),

  getQuizzesByCourse: (courseId: string) =>
    apiClient.get<{ quizzes: InstructorQuiz[] }>(`/quizzes/course/${courseId}`),

  createQuiz: (data: CreateQuizRequest) =>
    apiClient.post<InstructorQuiz>("/quizzes", data),

  getQuiz: (id: string) =>
    apiClient.get<InstructorQuiz & { questions: QuizQuestion[] }>(`/quizzes/${id}`),

  updateQuiz: (id: string, data: UpdateQuizRequest) =>
    apiClient.put<InstructorQuiz>(`/quizzes/${id}`, data),

  publishQuiz: (id: string) =>
    apiClient.post(`/quizzes/${id}/publish`),

  addQuestion: (quizId: string, data: CreateQuestionRequest) =>
    apiClient.post<QuizQuestion>(`/quizzes/${quizId}/questions`, data),

  updateQuestion: (quizId: string, questionId: string, data: UpdateQuestionRequest) =>
    apiClient.put<QuizQuestion>(`/quizzes/${quizId}/questions/${questionId}`, data),

  deleteQuestion: (quizId: string, questionId: string) =>
    apiClient.delete(`/quizzes/${quizId}/questions/${questionId}`),

  getQuizLeaderboard: (quizId: string) =>
    apiClient.get<{ leaderboard: Array<{ rank: number; userId: string; fullName: string; score: number; completedAt: string }> }>(`/quizzes/${quizId}/leaderboard`),

  getAssignmentsByLesson: (lessonId: string) =>
    apiClient.get<{ assignments: InstructorAssignment[] }>(`/lessons/${lessonId}/assignments`),

  createAssignment: (data: CreateAssignmentRequest) =>
    apiClient.post<InstructorAssignment>("/assignments", data),

  getAssignment: (id: string) =>
    apiClient.get<InstructorAssignment>(`/assignments/${id}`),

  getSubmissions: (assignmentId: string) =>
    apiClient.get<{ submissions: AssignmentSubmission[] }>(`/assignments/${assignmentId}/submissions`),

  gradeSubmission: (submissionId: string, data: GradeSubmissionRequest) =>
    apiClient.post<AssignmentSubmission>(`/assignments/submissions/${submissionId}/grade`, data),

  getQuizAnalytics: (courseId?: string) =>
    apiClient.get<{ quizzes: QuizAnalytics[] }>(`/analytics/quizzes${courseId ? `?courseId=${courseId}` : ""}`),

  getCourseCompletion: () =>
    apiClient.get<{ courses: CourseCompletionAnalytics[] }>("/analytics/courses/completion"),

  getMySessions: () =>
    apiClient.get<{ sessions: InstructorLiveSession[] }>("/live-sessions/my-sessions"),

  createSession: (data: CreateLiveSessionRequest) =>
    apiClient.post<InstructorLiveSession>("/live-sessions", data),

  startSession: (id: string) =>
    apiClient.post<{ agoraToken: string }>(`/live-sessions/${id}/start`),

  endSession: (id: string) =>
    apiClient.post(`/live-sessions/${id}/end`),

  cancelSession: (id: string) =>
    apiClient.post(`/live-sessions/${id}/cancel`),

  getSessionAttendance: (id: string) =>
    apiClient.get<{ attendance: Array<{ userId: string; fullName: string; joinedAt: string; leftAt?: string; durationMinutes: number }> }>(`/live-sessions/${id}/attendance`),

  getSession: (id: string) =>
    apiClient.get<InstructorLiveSession>(`/live-sessions/${id}`),

  setRecording: (id: string, data: { recordingUrl: string; resourceId?: string; sid?: string }) =>
    apiClient.post(`/live-sessions/${id}/recording`, data),

  getRecording: (id: string) =>
    apiClient.get<{ recordingUrl?: string }>(`/live-sessions/${id}/recording`),

  generateNotes: (data: GenerateNotesRequest) =>
    apiClient.post<AIGenerationResponse>("/ai-tools/generate/notes", data),

  generateQuiz: (data: GenerateQuizRequest) =>
    apiClient.post<AIQuizGenerationResponse>("/ai-tools/generate/quiz", data),

  getAIUsage: () =>
    apiClient.get<AIUsageResponse>("/ai-tools/usage"),
};
