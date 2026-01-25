import { api } from "./client";

export interface LiveSession {
  id: string;
  courseId: string;
  instructorId?: string;
  title: string;
  description?: string;
  scheduledStart: string;
  scheduledEnd?: string;
  startAt?: string;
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
    api.get<UpcomingSessionsResponse>("/live-sessions/upcoming"),

  getByCourse: (courseId: string) =>
    api.get<{ sessions: LiveSession[] }>(`/live-sessions/course/${courseId}`),

  getSession: (id: string) =>
    api.get<LiveSession>(`/live-sessions/${id}`),

  join: (id: string) =>
    api.post<JoinSessionResponse>(`/live-sessions/${id}/join`),

  leave: (id: string) =>
    api.post(`/live-sessions/${id}/leave`),

  getAttendance: (id: string) =>
    api.get<{ attendance: AttendanceRecord[] }>(`/live-sessions/${id}/attendance`),

  getRecording: (id: string) =>
    api.get<{ recordingUrl?: string }>(`/live-sessions/${id}/recording`),
};

