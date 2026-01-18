import { apiClient } from "./client";

export interface LiveSession {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  scheduledStart: string;
  scheduledEnd?: string;
  status: "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
  agoraToken?: string;
  actualStart?: string;
  actualEnd?: string;
}

export interface UpcomingSessionsResponse {
  sessions: LiveSession[];
}

export const liveSessionsApi = {
  getUpcoming: () =>
    apiClient.get<UpcomingSessionsResponse>("/live-sessions/upcoming"),

  getByCourse: (courseId: string) =>
    apiClient.get<{ sessions: LiveSession[] }>(`/live-sessions/course/${courseId}`),

  getSession: (id: string) =>
    apiClient.get<LiveSession>(`/live-sessions/${id}`),

  join: (id: string) =>
    apiClient.post<{ agoraToken: string }>(`/live-sessions/${id}/join`),

  leave: (id: string) =>
    apiClient.post(`/live-sessions/${id}/leave`),
};
