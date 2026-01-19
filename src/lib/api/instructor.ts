import { api } from "./client";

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
    api.get<{ courses: InstructorCourse[] }>("/instructor/courses"),

  createCourse: (data: CreateCourseRequest) =>
    api.post<InstructorCourse>("/instructor/courses", data),

  getCourse: (id: string) =>
    api.get<InstructorCourse>(`/instructor/courses/${id}`),

  updateCourse: (id: string, data: UpdateCourseRequest) =>
    api.put<InstructorCourse>(`/instructor/courses/${id}`, data),

  publishCourse: (id: string) =>
    api.post(`/instructor/courses/${id}/publish`),

  getModules: (courseId: string) =>
    api.get<{ modules: InstructorModule[] }>(`/instructor/courses/${courseId}/modules`),

  createModule: (courseId: string, data: CreateModuleRequest) =>
    api.post<InstructorModule>(`/instructor/courses/${courseId}/modules`, data),

  updateModule: (courseId: string, moduleId: string, data: UpdateModuleRequest) =>
    api.put<InstructorModule>(`/instructor/courses/${courseId}/modules/${moduleId}`, data),

  deleteModule: (courseId: string, moduleId: string) =>
    api.delete(`/instructor/courses/${courseId}/modules/${moduleId}`),

  getLessons: (moduleId: string) =>
    api.get<{ lessons: InstructorLesson[] }>(`/instructor/modules/${moduleId}/lessons`),

  createLesson: (moduleId: string, data: CreateLessonRequest) =>
    api.post<InstructorLesson>(`/instructor/modules/${moduleId}/lessons`, data),

  updateLesson: (moduleId: string, lessonId: string, data: UpdateLessonRequest) =>
    api.put<InstructorLesson>(`/instructor/modules/${moduleId}/lessons/${lessonId}`, data),

  deleteLesson: (moduleId: string, lessonId: string) =>
    api.delete(`/instructor/modules/${moduleId}/lessons/${lessonId}`),

  getLessonContents: (lessonId: string) =>
    api.get<{ contents: LessonContentVersion[] }>(`/instructor/lessons/${lessonId}/contents`),

  createContent: (lessonId: string, data: CreateContentRequest) =>
    api.post<LessonContentVersion>(`/instructor/lessons/${lessonId}/contents`, data),

  activateContent: (contentId: string) =>
    api.post(`/instructor/lessons/contents/${contentId}/activate`),

  getQuizzesByCourse: (courseId: string) =>
    api.get<{ quizzes: InstructorQuiz[] }>(`/instructor/quizzes/course/${courseId}`),

  createQuiz: (data: CreateQuizRequest) =>
    api.post<InstructorQuiz>("/instructor/quizzes", data),

  getQuiz: (id: string) =>
    api.get<InstructorQuiz & { questions: QuizQuestion[] }>(`/instructor/quizzes/${id}`),

  updateQuiz: (id: string, data: UpdateQuizRequest) =>
    api.put<InstructorQuiz>(`/instructor/quizzes/${id}`, data),

  publishQuiz: (id: string) =>
    api.post(`/instructor/quizzes/${id}/publish`),

  addQuestion: (quizId: string, data: CreateQuestionRequest) =>
    api.post<QuizQuestion>(`/instructor/quizzes/${quizId}/questions`, data),

  updateQuestion: (quizId: string, questionId: string, data: UpdateQuestionRequest) =>
    api.put<QuizQuestion>(`/instructor/quizzes/${quizId}/questions/${questionId}`, data),

  deleteQuestion: (quizId: string, questionId: string) =>
    api.delete(`/instructor/quizzes/${quizId}/questions/${questionId}`),

  getQuizLeaderboard: (quizId: string) =>
    api.get<{ leaderboard: Array<{ rank: number; userId: string; fullName: string; score: number; completedAt: string }> }>(`/instructor/quizzes/${quizId}/leaderboard`),

  getAssignmentsByLesson: (lessonId: string) =>
    api.get<{ assignments: InstructorAssignment[] }>(`/instructor/lessons/${lessonId}/assignments`),

  createAssignment: (data: CreateAssignmentRequest) =>
    api.post<InstructorAssignment>("/instructor/assignments", data),

  getAssignment: (id: string) =>
    api.get<InstructorAssignment>(`/instructor/assignments/${id}`),

  getSubmissions: (assignmentId: string) =>
    api.get<{ submissions: AssignmentSubmission[] }>(`/instructor/assignments/${assignmentId}/submissions`),

  gradeSubmission: (submissionId: string, data: GradeSubmissionRequest) =>
    api.post<AssignmentSubmission>(`/instructor/assignments/submissions/${submissionId}/grade`, data),

  getQuizAnalytics: (courseId?: string) =>
    api.get<{ quizzes: QuizAnalytics[] }>(`/instructor/analytics/quizzes${courseId ? `?courseId=${courseId}` : ""}`),

  getCourseCompletion: () =>
    api.get<{ courses: CourseCompletionAnalytics[] }>("/instructor/analytics/courses/completion"),

  getMySessions: () =>
    api.get<{ sessions: InstructorLiveSession[] }>("/instructor/live-sessions"),

  createSession: (data: CreateLiveSessionRequest) =>
    api.post<InstructorLiveSession>("/instructor/live-sessions", data),

  startSession: (id: string) =>
    api.post<{ agoraToken: string }>(`/instructor/live-sessions/${id}/start`),

  endSession: (id: string) =>
    api.post(`/instructor/live-sessions/${id}/end`),

  cancelSession: (id: string) =>
    api.post(`/instructor/live-sessions/${id}/cancel`),

  getSessionAttendance: (id: string) =>
    api.get<{ attendance: Array<{ userId: string; fullName: string; joinedAt: string; leftAt?: string; durationMinutes: number }> }>(`/instructor/live-sessions/${id}/attendance`),

  getSession: (id: string) =>
    api.get<InstructorLiveSession>(`/instructor/live-sessions/${id}`),

  setRecording: (id: string, data: { recordingUrl: string; resourceId?: string; sid?: string }) =>
    api.post(`/instructor/live-sessions/${id}/recording`, data),

  getRecording: (id: string) =>
    api.get<{ recordingUrl?: string }>(`/instructor/live-sessions/${id}/recording`),

  generateNotes: (data: GenerateNotesRequest) =>
    api.post<AIGenerationResponse>("/instructor/ai-tools/generate/notes", data),

  generateQuiz: (data: GenerateQuizRequest) =>
    api.post<AIQuizGenerationResponse>("/instructor/ai-tools/generate/quiz", data),

  getAIUsage: () =>
    api.get<AIUsageResponse>("/instructor/ai-tools/usage"),
};
