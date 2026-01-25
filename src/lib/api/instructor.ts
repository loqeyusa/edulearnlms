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
  lessonType: "TEXT" | "VIDEO" | "MIXED";
  orderIndex: number;
  isPublished: boolean;
  createdAt: string;
}

export interface CreateLessonRequest {
  title: string;
  description?: string;
  lessonType: "TEXT" | "VIDEO" | "MIXED";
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
  isPublished: boolean;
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
  quizType: "NORMAL" | "LEADERBOARD";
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
  quizType?: "NORMAL" | "LEADERBOARD";
  timeLimitSeconds?: number;
  maxAttempts?: number;
  passThreshold?: number;
}

export interface UpdateQuizRequest {
  title?: string;
  description?: string;
  quizType?: "NORMAL" | "LEADERBOARD";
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
  questionType?: "MCQ" | "MULTI_SELECT";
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
  isPublished: boolean;
  createdAt: string;
  submissionCount?: number;
  pendingCount?: number;
  lesson?: {
    id: string;
    title: string;
    orderIndex: number;
    module?: {
      id: string;
      title: string;
      course?: {
        id: string;
        title: string;
      };
    };
  };
  submissions?: AssignmentSubmission[];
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
  score?: number; // Alias for grade
  grade?: number; // Actual property from backend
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
  startAt: string;
  actualStart?: string;
  actualEnd?: string;
  attendanceCount?: number;
}

export interface CreateLiveSessionRequest {
  courseId: string;
  title: string;
  description?: string;
  startAt: string;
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
    api.get<{ data: InstructorCourse[] }>("/courses"),

  createCourse: (data: CreateCourseRequest) =>
    api.post<InstructorCourse>("/courses", data),

  getCourse: (id: string) =>
    api.get<InstructorCourse>(`/courses/${id}`),

  updateCourse: (id: string, data: UpdateCourseRequest) =>
    api.put<InstructorCourse>(`/courses/${id}`, data),

  deleteCourse: (id: string) =>
    api.delete(`/courses/${id}`),

  publishCourse: (id: string) =>
    api.post(`/courses/${id}/publish`),

  getModules: (courseId: string) =>
    api.get<{ data: InstructorModule[] }>(`/courses/${courseId}/modules`),

  createModule: (courseId: string, data: CreateModuleRequest) =>
    api.post<InstructorModule>(`/courses/${courseId}/modules`, data),

  updateModule: (courseId: string, moduleId: string, data: UpdateModuleRequest) =>
    api.put<InstructorModule>(`/courses/${courseId}/modules/${moduleId}`, data),

  deleteModule: (courseId: string, moduleId: string) =>
    api.delete(`/courses/${courseId}/modules/${moduleId}`),

  getLessons: (moduleId: string) =>
    api.get<{ data: InstructorLesson[] }>(`/modules/${moduleId}/lessons`),

  createLesson: (moduleId: string, data: CreateLessonRequest) =>
    api.post<InstructorLesson>(`/modules/${moduleId}/lessons`, data),

  updateLesson: (moduleId: string, lessonId: string, data: UpdateLessonRequest) =>
    api.put<InstructorLesson>(`/modules/${moduleId}/lessons/${lessonId}`, data),

  deleteLesson: (moduleId: string, lessonId: string) =>
    api.delete(`/modules/${moduleId}/lessons/${lessonId}`),

  getLessonContents: (lessonId: string) =>
    api.get<{ contents: LessonContentVersion[] }>(`/lessons/${lessonId}/contents`),

  createContent: (lessonId: string, data: CreateContentRequest) =>
    api.post<LessonContentVersion>(`/lessons/${lessonId}/contents`, data),

  activateContent: (lessonId: string, contentId: string) =>
    api.post(`/lessons/${lessonId}/contents/${contentId}/publish`),

  deleteContent: (lessonId: string, contentId: string) =>
    api.delete(`/lessons/${lessonId}/contents/${contentId}`),

  getQuizzesByCourse: (courseId: string) =>
    api.get<{ quizzes: InstructorQuiz[] }>(`/quizzes/course/${courseId}`),

  createQuiz: (data: CreateQuizRequest) =>
    api.post<InstructorQuiz>("/quizzes", data),

  getQuiz: (id: string) =>
    api.get<InstructorQuiz & { questions: QuizQuestion[] }>(`/quizzes/${id}`),

  updateQuiz: (id: string, data: UpdateQuizRequest) =>
    api.put<InstructorQuiz>(`/quizzes/${id}`, data),

  deleteQuiz: (id: string) =>
    api.delete(`/quizzes/${id}`),

  publishQuiz: (id: string) =>
    api.post(`/quizzes/${id}/publish`),

  addQuestion: (quizId: string, data: CreateQuestionRequest) =>
    api.post<QuizQuestion>(`/quizzes/${quizId}/questions`, data),

  updateQuestion: (quizId: string, questionId: string, data: UpdateQuestionRequest) =>
    api.put<QuizQuestion>(`/quizzes/${quizId}/questions/${questionId}`, data),

  deleteQuestion: (quizId: string, questionId: string) =>
    api.delete(`/quizzes/${quizId}/questions/${questionId}`),

  getQuizLeaderboard: (quizId: string) =>
    api.get<{ leaderboard: Array<{ rank: number; userId: string; fullName: string; score: number; completedAt: string }> }>(`/quizzes/${quizId}/leaderboard`),

  getAssignmentsByLesson: (lessonId: string) =>
    api.get<{ assignments: InstructorAssignment[] }>(`/lessons/${lessonId}/assignments`),

  getMyAssignments: (courseId?: string) =>
    api.get<{ data: InstructorAssignment[] }>(
      `/assignments/my/assignments${courseId ? `?courseId=${courseId}` : ""}`
    ),

  getCoursesWithAssignments: () =>
    api.get<{ data: Array<{ id: string; title: string }> }>("/assignments/my/courses"),

  createAssignment: (data: CreateAssignmentRequest) =>
    api.post<InstructorAssignment>("/assignments", data),

  updateAssignment: (id: string, data: Partial<CreateAssignmentRequest>) =>
    api.put<{ data: InstructorAssignment }>(`/assignments/${id}`, data),

  deleteAssignment: (id: string) =>
    api.delete(`/assignments/${id}`),

  publishAssignment: (id: string) =>
    api.post<{ data: InstructorAssignment }>(`/assignments/${id}/publish`),

  getAssignment: (id: string) =>
    api.get<InstructorAssignment>(`/assignments/${id}`),

  getSubmissions: (assignmentId: string) =>
    api.get<{ submissions: AssignmentSubmission[] }>(`/assignments/${assignmentId}/submissions`),

  gradeSubmission: (submissionId: string, data: GradeSubmissionRequest) =>
    api.post<AssignmentSubmission>(`/assignments/submissions/${submissionId}/grade`, data),

  getQuizAnalytics: (courseId?: string) =>
    api.get<{ quizzes: QuizAnalytics[] }>(`/analytics/quizzes${courseId ? `?courseId=${courseId}` : ""}`),

  getCourseCompletion: () =>
    api.get<{ courses: CourseCompletionAnalytics[] }>("/analytics/courses/completion"),

  getMySessions: () =>
    api.get<{ sessions: InstructorLiveSession[] }>("/live-sessions/my-sessions"),

  createSession: (data: CreateLiveSessionRequest) =>
    api.post<InstructorLiveSession>("/live-sessions", data),

  startSession: (id: string) =>
    api.post<{ agoraToken: string }>(`/live-sessions/${id}/start`),

  endSession: (id: string) =>
    api.post(`/live-sessions/${id}/end`),

  cancelSession: (id: string) =>
    api.post(`/live-sessions/${id}/cancel`),

  getSessionAttendance: (id: string) =>
    api.get<{ attendance: Array<{ userId: string; fullName: string; joinedAt: string; leftAt?: string; durationMinutes: number }> }>(`/live-sessions/${id}/attendance`),

  getSession: (id: string) =>
    api.get<InstructorLiveSession>(`/live-sessions/${id}`),

  getToken: (id: string) =>
    api.get<{ token: string; channelName: string; uid: string }>(`/live-sessions/${id}/token`),

  setRecording: (id: string, data: { recordingUrl: string; resourceId?: string; sid?: string }) =>
    api.post(`/live-sessions/${id}/recording`, data),

  getRecording: (id: string) =>
    api.get<{ recordingUrl?: string }>(`/live-sessions/${id}/recording`),

  generateNotes: (data: GenerateNotesRequest) =>
    api.post<AIGenerationResponse>("/ai-tools/generate/notes", data),

  generateQuiz: (data: GenerateQuizRequest) =>
    api.post<AIQuizGenerationResponse>("/ai-tools/generate/quiz", data),

  getAIUsage: () =>
    api.get<AIUsageResponse>("/ai-tools/usage"),

  getProfile: () =>
    api.get<{ data: { id: string; email: string; firstName: string; lastName: string; bio: string; profilePictureUrl: string | null; phoneNumber: string; location: string; expertise: string; qualifications: string } }>("/auth/profile"),

  updateProfile: (data: { firstName: string; lastName: string; bio: string; phoneNumber?: string; location?: string; expertise?: string; qualifications?: string }) =>
    api.patch("/auth/profile", data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post("/auth/change-password", data),
};
