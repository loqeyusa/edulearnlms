import { api } from "./client";

export enum AIGenerationType {
    NOTES = "NOTES",
    QUIZ = "QUIZ",
    COURSE_CONTENT = "COURSE_CONTENT",
}

export enum DifficultyLevel {
    EASY = "EASY",
    MEDIUM = "MEDIUM",
    HARD = "HARD",
}

export interface GenerateCourseContentDto {
    title: string;
    description: string;
    targetAudience?: string;
    difficulty?: DifficultyLevel;
    maxTokens?: number;
}

export interface GeneratedLesson {
    title: string;
    lesson_type: "TEXT" | "VIDEO" | "MIXED";
    order_index: number;
    content?: string;
}

export interface GeneratedModule {
    title: string;
    order_index: number;
    lessons: GeneratedLesson[];
}

export interface GenerateCourseContentResponse {
    generationId: string;
    modules: GeneratedModule[];
    tokensUsed: number;
    model: string;
    createdAt: string;
}

export const aiToolsApi = {
    generateCourseContent: async (data: GenerateCourseContentDto) => {
        return api.post<GenerateCourseContentResponse>("/ai-tools/generate/course-content", data, { timeout: 120000 });
    },
};
