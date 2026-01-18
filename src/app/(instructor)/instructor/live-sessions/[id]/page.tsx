"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Video,
  Users,
  Calendar,
  Clock,
  Play,
  Square,
  Loader2,
  Download,
  Link as LinkIcon,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { instructorApi } from "@/lib/api/instructor";
import type { InstructorLiveSession } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

interface AttendanceRecord {
  userId: string;
  fullName: string;
  joinedAt: string;
  leftAt?: string;
  durationMinutes: number;
}

export default function InstructorSessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [session, setSession] = useState<InstructorLiveSession | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [recording, setRecording] = useState<{ recordingUrl?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [recordingUrl, setRecordingUrl] = useState("");
  const [savingRecording, setSavingRecording] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [sessionRes, attendanceRes] = await Promise.all([
        instructorApi.getSession(sessionId),
        instructorApi.getSessionAttendance(sessionId).catch(() => ({ data: { attendance: [] } })),
      ]);
      setSession(sessionRes.data);
      setAttendance(attendanceRes.data.attendance || []);

      if (sessionRes.data.status === "ENDED") {
        const recordingRes = await instructorApi.getRecording(sessionId).catch(() => ({ data: {} }));
        setRecording(recordingRes.data);
        if (recordingRes.data?.recordingUrl) {
          setRecordingUrl(recordingRes.data.recordingUrl);
        }
      }
    } catch (error) {
      console.error("Failed to fetch session:", error);
      toast.error("Failed to load session");
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStartSession = async () => {
    setActionLoading(true);
    try {
      await instructorApi.startSession(sessionId);
      setSession((prev) => (prev ? { ...prev, status: "LIVE" } : prev));
      toast.success("Session started!");
    } catch (error) {
      toast.error("Failed to start session");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEndSession = async () => {
    setActionLoading(true);
    try {
      await instructorApi.endSession(sessionId);
      setSession((prev) => (prev ? { ...prev, status: "ENDED" } : prev));
      toast.success("Session ended");
    } catch (error) {
      toast.error("Failed to end session");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelSession = async () => {
    setActionLoading(true);
    try {
      await instructorApi.cancelSession(sessionId);
      setSession((prev) => (prev ? { ...prev, status: "CANCELLED" } : prev));
      toast.success("Session cancelled");
    } catch (error) {
      toast.error("Failed to cancel session");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveRecording = async () => {
    if (!recordingUrl.trim()) {
      toast.error("Please enter a recording URL");
      return;
    }

    setSavingRecording(true);
    try {
      await instructorApi.setRecording(sessionId, { recordingUrl });
      setRecording({ recordingUrl });
      toast.success("Recording saved!");
    } catch (error) {
      toast.error("Failed to save recording");
    } finally {
      setSavingRecording(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <p className="text-muted-foreground">Session not found</p>
        <Button variant="link" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/instructor/live-sessions")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex items-center gap-2">
          <Badge
            className={
              session.status === "LIVE"
                ? "bg-red-500 text-white"
                : session.status === "SCHEDULED"
                  ? "bg-blue-500 text-white"
                  : session.status === "CANCELLED"
                    ? "bg-gray-500 text-white"
                    : ""
            }
            variant={session.status === "ENDED" ? "secondary" : "default"}
          >
            {session.status}
          </Badge>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold">{session.title}</h1>
        {session.description && (
          <p className="text-muted-foreground mt-1">{session.description}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Scheduled</span>
            </div>
            <p className="mt-1 font-medium">
              {new Date(session.scheduledStart).toLocaleString()}
            </p>
          </CardContent>
        </Card>

        {session.actualStart && (
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <Play className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Started</span>
              </div>
              <p className="mt-1 font-medium">
                {new Date(session.actualStart).toLocaleString()}
              </p>
            </CardContent>
          </Card>
        )}

        {session.actualEnd && (
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <Square className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Ended</span>
              </div>
              <p className="mt-1 font-medium">
                {new Date(session.actualEnd).toLocaleString()}
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Attendees</span>
            </div>
            <p className="mt-1 font-medium">{attendance.length}</p>
          </CardContent>
        </Card>
      </div>

      {session.status === "SCHEDULED" && (
        <div className="flex gap-2">
          <Button onClick={handleStartSession} disabled={actionLoading}>
            {actionLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Play className="mr-2 h-4 w-4" />
            )}
            Start Session
          </Button>
          <Button variant="outline" onClick={handleCancelSession} disabled={actionLoading}>
            Cancel Session
          </Button>
        </div>
      )}

      {session.status === "LIVE" && (
        <div className="flex gap-2">
          <Button variant="destructive" onClick={handleEndSession} disabled={actionLoading}>
            {actionLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Square className="mr-2 h-4 w-4" />
            )}
            End Session
          </Button>
        </div>
      )}

      <Tabs defaultValue="attendance">
        <TabsList>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="recording">Recording</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Log</CardTitle>
              <CardDescription>Students who attended this session</CardDescription>
            </CardHeader>
            <CardContent>
              {attendance.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No attendance records yet
                </p>
              ) : (
                <div className="space-y-2">
                  {attendance.map((record) => (
                    <div
                      key={record.userId}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div>
                        <p className="font-medium">{record.fullName}</p>
                        <p className="text-sm text-muted-foreground">
                          Joined: {new Date(record.joinedAt).toLocaleTimeString()}
                          {record.leftAt && (
                            <> - Left: {new Date(record.leftAt).toLocaleTimeString()}</>
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{record.durationMinutes} min</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recording" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Recording</CardTitle>
              <CardDescription>
                {session.status === "ENDED"
                  ? "Manage the recording for this session"
                  : "Recording will be available after the session ends"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {session.status !== "ENDED" ? (
                <p className="text-center text-muted-foreground py-8">
                  Recording is not available until the session ends
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Recording URL"
                      value={recordingUrl}
                      onChange={(e) => setRecordingUrl(e.target.value)}
                      className="flex-1"
                    />
                    <Button onClick={handleSaveRecording} disabled={savingRecording}>
                      {savingRecording ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <LinkIcon className="mr-2 h-4 w-4" />
                          Save
                        </>
                      )}
                    </Button>
                  </div>
                  {recording?.recordingUrl && (
                    <div className="rounded-lg border p-4">
                      <p className="text-sm text-muted-foreground mb-2">
                        Current recording:
                      </p>
                      <a
                        href={recording.recordingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-2"
                      >
                        <Download className="h-4 w-4" />
                        {recording.recordingUrl}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
