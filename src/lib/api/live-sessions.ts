import { apiClient } from "./client";

export interface LiveSession {
  id: string;
  courseId: string;
  instructorId?: string;
  title: string;
  description?: string;
  scheduledStart: string;
  scheduledEnd?: string;
  status: "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
  channelName?: string;
  agoraToken?: string;
  actualStart?: string;
  actualEnd?: string;
  instructor?: {
    email: string;
    fullName: string;
  };
  course?: {
    id: string;
    title: string;
  };
}

export interface UpcomingSessionsResponse {
  sessions: LiveSession[];
}

export interface JoinSessionResponse {
  agoraToken: string;
  channelName: string;
  uid: number;
}

export interface AttendanceRecord {
  userId: string;
  fullName: string;
  joinedAt: string;
  leftAt?: string;
  durationMinutes: number;
}

export interface SessionRecording {
  recordingUrl: string;
  resourceId?: string;
  createdAt?: string;
}

export const liveSessionsApi = {
  getUpcoming: () =>
    apiClient.get<UpcomingSessionsResponse>("/live-sessions/upcoming"),

  getByCourse: (courseId: string) =>
    apiClient.get<{ sessions: LiveSession[] }>(`/live-sessions/course/${courseId}`),

  getSession: (id: string) =>
    apiClient.get<LiveSession>(`/live-sessions/${id}`),

  join: (id: string) =>
    apiClient.post<JoinSessionResponse>(`/live-sessions/${id}/join`),

  leave: (id: string) =>
    apiClient.post(`/live-sessions/${id}/leave`),

  getAttendance: (id: string) =>
    apiClient.get<{ attendance: AttendanceRecord[] }>(`/live-sessions/${id}/attendance`),

  getRecording: (id: string) =>
    apiClient.get<SessionRecording>(`/live-sessions/${id}/recording`),
};
