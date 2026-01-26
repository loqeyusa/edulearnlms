"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { useAgora } from "@/hooks/use-agora";
import {
  ArrowLeft,
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Users,
  Calendar,
  Clock,
  PlayCircle,
  Loader2,
  Radio,
  AlertCircle,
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
import { Badge } from "@/components/ui/badge";
import { liveSessionsApi } from "@/lib/api";
import type { LiveSession, SessionRecording } from "@/lib/api/live-sessions";
import { toast } from "@/lib/toast";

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

export default function LiveSessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const {
    localAudioTrack,
    localVideoTrack,
    joinState,
    leaveChannel,
    joinChannel,
    remoteUsers,
  } = useAgora();

  const [session, setSession] = useState<LiveSession | null>(null);
  const [recording, setRecording] = useState<SessionRecording | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);

  const [participantsMap, setParticipantsMap] = useState<Record<string, string>>({});

  const fetchAttendance = useCallback(async () => {
    if (!sessionId) return;
    try {
      // Assuming getAttendance is added to liveSessionsApi
      const res = await liveSessionsApi.getAttendance(sessionId);
      const records = res.data.attendance || [];
      const map: Record<string, string> = {};
      records.forEach(r => {
        map[r.userId] = r.fullName;
      });
      setParticipantsMap(prev => ({ ...prev, ...map }));
    } catch (e) {
      console.error("Failed to fetch attendance names", e);
    }
  }, [sessionId]);

  // Poll attendance when Live
  useEffect(() => {
    if (session?.status === "LIVE" || joinState) {
      const interval = setInterval(fetchAttendance, 10000); // 10s poll
      return () => clearInterval(interval);
    }
  }, [session?.status, joinState, fetchAttendance]);

  // Fetch when remote users change
  useEffect(() => {
    if (remoteUsers.length > 0) {
      fetchAttendance();
    }
  }, [remoteUsers.length, fetchAttendance]);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await liveSessionsApi.getSession(sessionId);
        setSession(res.data);

        // Initial attendance fetch to populate names
        fetchAttendance();

        if (res.data.status === "ENDED") {
          try {
            const recRes = await liveSessionsApi.getRecording(sessionId);
            setRecording(recRes.data as unknown as SessionRecording);
          } catch (e) {
            console.log("No recording available");
          }
        }
      } catch (error) {
        console.error("Failed to fetch session:", error);
        toast.error("Failed to load session");
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [sessionId, fetchAttendance]);

  const joinSession = async () => {
    if (!session) return;
    setJoining(true);
    try {
      const joinRes = await liveSessionsApi.join(sessionId);
      const { agoraToken, channelName, uid } = joinRes.data;

      await joinChannel(channelName, agoraToken, uid, 'BROADCASTER');
      toast.success("Joined session successfully!");
    } catch (error: any) {
      console.error("Failed to join session:", error);
      if (error.response?.status === 400) {
        toast.error("Session is not live yet");
      } else {
        toast.error("Failed to join session");
      }
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveSession = async () => {
    await leaveChannel();
    router.push('/student/live-sessions');
  };

  const toggleMic = () => {
    if (localAudioTrack) {
      localAudioTrack.setEnabled(!isMicOn);
      setIsMicOn(!isMicOn);
    }
  };

  const toggleCamera = () => {
    if (localVideoTrack) {
      localVideoTrack.setEnabled(!isCameraOn);
      setIsCameraOn(!isCameraOn);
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

  if (session.status === "ENDED" || session.status === "CANCELLED") {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Sessions
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>{session.title}</CardTitle>
                {session.course && (
                  <CardDescription>{session.course.title}</CardDescription>
                )}
              </div>
              <Badge variant={session.status === "ENDED" ? "secondary" : "destructive"}>
                {session.status === "ENDED" ? "Ended" : "Cancelled"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {session.description && (
              <p className="text-muted-foreground">{session.description}</p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>
                  {format(new Date(session.startAt || session.scheduledStart), "MMM d, yyyy 'at' h:mm a")}
                </span>
              </div>
              {session.instructor && (
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{session.instructor.fullName}</span>
                </div>
              )}
            </div>

            {session.status === "ENDED" && recording?.recordingUrl ? (
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <PlayCircle className="h-5 w-5" />
                  Session Recording
                </h3>
                <div className="aspect-video rounded-lg overflow-hidden bg-black">
                  <video
                    src={recording.recordingUrl}
                    controls
                    className="w-full h-full"
                    poster="/video-poster.png"
                  >
                    Your browser does not support video playback.
                  </video>
                </div>
              </div>
            ) : session.status === "ENDED" ? (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  Recording is not yet available for this session.
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (session.status === "SCHEDULED") {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Sessions
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>{session.title}</CardTitle>
                {session.course && (
                  <CardDescription>{session.course.title}</CardDescription>
                )}
              </div>
              <Badge variant="secondary">Scheduled</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {session.description && (
              <p className="text-muted-foreground">{session.description}</p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>
                  {format(new Date(session.startAt || session.scheduledStart), "EEEE, MMM d, yyyy")}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{format(new Date(session.startAt || session.scheduledStart), "h:mm a")}</span>
              </div>
              {session.instructor && (
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{session.instructor.fullName}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <p className="text-sm text-blue-700 dark:text-blue-300">
                This session has not started yet. Please check back at the scheduled
                time.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <Badge className="bg-red-500 text-white animate-pulse">
          <Radio className="mr-1 h-3 w-3" />
          Live
        </Badge>
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{session.title}</h1>
        {session.instructor && (
          <p className="text-muted-foreground">
            Hosted by {session.instructor.fullName}
          </p>
        )}
      </div>

      {!joinState ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 space-y-6">
            <div className="rounded-full bg-red-100 p-6 dark:bg-red-900/20">
              <Video className="h-12 w-12 text-red-600 dark:text-red-400" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold">Ready to Join?</h2>
              <p className="text-muted-foreground max-w-md">
                You&apos;ll be joining as a participant. Your camera and microphone will be enabled by default.
              </p>
            </div>
            <Button
              size="lg"
              className="bg-red-500 hover:bg-red-600"
              onClick={joinSession}
              disabled={joining}
            >
              {joining ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  <Video className="mr-2 h-4 w-4" />
                  Join Session
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[400px]">
            <div className="relative rounded-lg overflow-hidden border bg-black">
              <MediaPlayer
                videoTrack={localVideoTrack}
                audioTrack={localAudioTrack}
                playerName="You"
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

          <div className="flex items-center justify-center gap-4">
            <Button
              variant={isCameraOn ? "outline" : "destructive"}
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={toggleCamera}
            >
              {isCameraOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </Button>
            <Button
              variant={isMicOn ? "outline" : "destructive"}
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={toggleMic}
            >
              {isMicOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </Button>
            <Button
              variant="destructive"
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={handleLeaveSession}
            >
              <PhoneOff className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{remoteUsers.length + 1} participants</span>
          </div>
        </div>
      )}
    </div>
  );
}
