"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAgora } from "@/hooks/use-agora";
import {
  ArrowLeft,
  Video,
  Users,
  Calendar,
  Play,
  Square,
  Loader2,
  Download,
  Link as LinkIcon,
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Maximize2,
  Minimize2,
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

const MediaPlayer = ({
  videoTrack,
  audioTrack,
  playerName
}: {
  videoTrack: any;
  audioTrack: any;
  playerName: string
}) => {
  const container = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    videoTrack?.play(container.current);
    return () => {
      videoTrack?.stop();
    };
  }, [videoTrack]);

  useEffect(() => {
    audioTrack?.play();
    return () => {
      audioTrack?.stop();
    };
  }, [audioTrack]);

  const toggleFullscreen = () => {
    if (!container.current) return;
    if (!document.fullscreenElement) {
      container.current.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  return (
    <div ref={container} className="relative h-full w-full bg-slate-900 rounded-lg overflow-hidden group">
      <div className="absolute inset-0 z-0" /> {/* Video plays here */}

      {/* Overlay */}
      <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="secondary" size="icon" className="h-8 w-8 bg-black/50 text-white hover:bg-black/70" onClick={toggleFullscreen}>
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>
      </div>

      <div className="absolute bottom-2 left-2 z-10 bg-black/60 text-white px-2 py-1 rounded text-sm pointer-events-none">
        {playerName}
      </div>
    </div>
  );
};

export default function InstructorSessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const {
    localAudioTrack,
    localVideoTrack,
    joinState,
    leaveChannel,
    joinChannel,
    remoteUsers,
  } = useAgora();

  const [session, setSession] = useState<InstructorLiveSession | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [recording, setRecording] = useState<{ recordingUrl?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [recordingUrl, setRecordingUrl] = useState("");
  const [savingRecording, setSavingRecording] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);

  const [currentUserId, setCurrentUserId] = useState("");
  const [participantsMap, setParticipantsMap] = useState<Record<string, string>>({});

  const fetchAttendance = useCallback(async () => {
    try {
      const res = await instructorApi.getSessionAttendance(sessionId);
      const records = res.data.attendance || [];
      setAttendance(records);

      // Update participants map
      const map: Record<string, string> = {};
      records.forEach(r => {
        map[r.userId] = r.fullName;
      });
      // Also fetch profile to ensure we have current user (instructor) name if not in attendance yet
      setParticipantsMap(prev => ({ ...prev, ...map }));
    } catch (e) {
      console.error("Failed to fetch attendance", e);
    }
  }, [sessionId]);

  // Poll attendance when Live
  useEffect(() => {
    if (session?.status === "LIVE") {
      const interval = setInterval(fetchAttendance, 10000); // 10s poll
      return () => clearInterval(interval);
    }
  }, [session?.status, fetchAttendance]);

  // Also fetch attendance when remote users change (new joiner)
  useEffect(() => {
    if (remoteUsers.length > 0) {
      fetchAttendance();
    }
  }, [remoteUsers.length, fetchAttendance]);


  const fetchData = useCallback(async () => {
    try {
      const [sessionRes, attendanceRes, profileRes] = await Promise.all([
        instructorApi.getSession(sessionId),
        instructorApi.getSessionAttendance(sessionId).catch(() => ({ data: { attendance: [] } })),
        instructorApi.getProfile().catch(() => ({ data: { id: "", firstName: "Instructor", lastName: "" } })),
      ]);
      setSession(sessionRes.data);
      const att = attendanceRes.data.attendance || [];
      setAttendance(att);

      const pData = profileRes.data as any;
      if (pData.id) {
        setCurrentUserId(pData.id);
        // Pre-fill instructor name in map
        setParticipantsMap(prev => ({
          ...prev,
          [pData.id]: `${pData.firstName} ${pData.lastName}`.trim() || "Instructor"
        }));
      }

      // Populate map from initial attendance
      const map: Record<string, string> = {};
      att.forEach(r => {
        map[r.userId] = r.fullName;
      });
      setParticipantsMap(prev => ({ ...prev, ...map }));


      if (sessionRes.data.status === "ENDED") {
        const recordingRes = await instructorApi.getRecording(sessionId).catch(() => ({ data: {} as { recordingUrl?: string } }));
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

  const joinSession = async (currentSession: InstructorLiveSession) => {
    try {
      const res = await instructorApi.getToken(currentSession.id);
      const { token, uid, channelName } = res.data;

      if (uid) setCurrentUserId(uid);

      await joinChannel(channelName, token, uid, 'BROADCASTER');
      // Trigger a fresh attendance fetch after joining
      fetchAttendance();
    } catch (error) {
      console.error("Failed to join channel:", error);
      toast.error("Failed to join video channel");
    }
  }

  const handleStartSession = async () => {
    if (!session) return;
    setActionLoading(true);
    try {
      await instructorApi.startSession(sessionId);
      setSession((prev) => (prev ? { ...prev, status: "LIVE" } : prev));
      await joinSession(session);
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
      await leaveChannel();
      setSession((prev) => (prev ? { ...prev, status: "ENDED" } : prev));
      toast.success("Session ended");
    } catch (error) {
      toast.error("Failed to end session");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleMic = () => {
    if (localAudioTrack) {
      localAudioTrack.setEnabled(!isMicOn);
      setIsMicOn(!isMicOn);
    }
  };

  const handleToggleCamera = () => {
    if (localVideoTrack) {
      localVideoTrack.setEnabled(!isCameraOn);
      setIsCameraOn(!isCameraOn);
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
          {joinState && (
            <div className="flex items-center gap-2 mr-4">
              <Button variant={isMicOn ? "secondary" : "destructive"} size="icon" onClick={handleToggleMic}>
                {isMicOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>
              <Button variant={isCameraOn ? "secondary" : "destructive"} size="icon" onClick={handleToggleCamera}>
                {isCameraOn ? <VideoIcon className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              </Button>
            </div>
          )}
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

      {joinState && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[400px]">
          <div className="relative rounded-lg overflow-hidden border bg-black">
            <MediaPlayer
              videoTrack={localVideoTrack}
              audioTrack={localAudioTrack}
              playerName="You (Instructor)"
            />
          </div>
          {remoteUsers.map(user => (
            <div key={user.uid} className="relative rounded-lg overflow-hidden border bg-black">
              <MediaPlayer
                videoTrack={user.videoTrack}
                audioTrack={user.audioTrack}
                playerName={participantsMap[String(user.uid)] || `Student ${user.uid}`}
              />
            </div>
          ))}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Scheduled</span>
            </div>
            <p className="mt-1 font-medium">
              {new Date(session.startAt).toLocaleString()}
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
          {!joinState && (
            <Button onClick={() => joinSession(session)} disabled={actionLoading}>
              <Video className="mr-2 h-4 w-4" />
              Join Video Room
            </Button>
          )}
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
