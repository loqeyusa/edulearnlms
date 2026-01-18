"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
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

interface AgoraState {
  joined: boolean;
  videoEnabled: boolean;
  audioEnabled: boolean;
  remoteUsers: number[];
}

export default function LiveSessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<LiveSession | null>(null);
  const [recording, setRecording] = useState<SessionRecording | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const [agoraState, setAgoraState] = useState<AgoraState>({
    joined: false,
    videoEnabled: true,
    audioEnabled: true,
    remoteUsers: [],
  });

  const agoraClientRef = useRef<any>(null);
  const localTracksRef = useRef<any>({ videoTrack: null, audioTrack: null });
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await liveSessionsApi.getSession(sessionId);
        setSession(res.data);

        if (res.data.status === "ENDED") {
          try {
            const recRes = await liveSessionsApi.getRecording(sessionId);
            setRecording(recRes.data);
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
  }, [sessionId]);

  const initAgora = useCallback(async () => {
    if (typeof window === "undefined") return null;
    const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;
    return AgoraRTC;
  }, []);

  const joinSession = async () => {
    if (!session) return;

    setJoining(true);
    try {
      const joinRes = await liveSessionsApi.join(sessionId);
      const { agoraToken, channelName, uid } = joinRes.data;

      const AgoraRTC = await initAgora();
      if (!AgoraRTC) {
        toast.error("Failed to load video SDK");
        setJoining(false);
        return;
      }

      const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
      agoraClientRef.current = client;

      client.on("user-published", async (user: any, mediaType: string) => {
        await client.subscribe(user, mediaType);
        if (mediaType === "video" && remoteVideoRef.current) {
          user.videoTrack?.play(remoteVideoRef.current);
        }
        if (mediaType === "audio") {
          user.audioTrack?.play();
        }
        setAgoraState((prev) => ({
          ...prev,
          remoteUsers: [...prev.remoteUsers, user.uid],
        }));
      });

      client.on("user-unpublished", (user: any) => {
        setAgoraState((prev) => ({
          ...prev,
          remoteUsers: prev.remoteUsers.filter((id) => id !== user.uid),
        }));
      });

      client.on("user-left", (user: any) => {
        setAgoraState((prev) => ({
          ...prev,
          remoteUsers: prev.remoteUsers.filter((id) => id !== user.uid),
        }));
      });

      const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || "";
      await client.join(appId, channelName, agoraToken, uid);

      const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
      localTracksRef.current = { audioTrack, videoTrack };

      if (localVideoRef.current) {
        videoTrack.play(localVideoRef.current);
      }

      await client.publish([audioTrack, videoTrack]);

      setAgoraState((prev) => ({
        ...prev,
        joined: true,
        videoEnabled: true,
        audioEnabled: true,
      }));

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

  const leaveSession = async () => {
    setLeaving(true);
    try {
      if (localTracksRef.current.audioTrack) {
        localTracksRef.current.audioTrack.close();
      }
      if (localTracksRef.current.videoTrack) {
        localTracksRef.current.videoTrack.close();
      }

      if (agoraClientRef.current) {
        await agoraClientRef.current.leave();
      }

      await liveSessionsApi.leave(sessionId);

      setAgoraState({
        joined: false,
        videoEnabled: true,
        audioEnabled: true,
        remoteUsers: [],
      });

      toast.success("Left session");
    } catch (error) {
      console.error("Failed to leave session:", error);
    } finally {
      setLeaving(false);
    }
  };

  const toggleVideo = async () => {
    if (localTracksRef.current.videoTrack) {
      await localTracksRef.current.videoTrack.setEnabled(!agoraState.videoEnabled);
      setAgoraState((prev) => ({ ...prev, videoEnabled: !prev.videoEnabled }));
    }
  };

  const toggleAudio = async () => {
    if (localTracksRef.current.audioTrack) {
      await localTracksRef.current.audioTrack.setEnabled(!agoraState.audioEnabled);
      setAgoraState((prev) => ({ ...prev, audioEnabled: !prev.audioEnabled }));
    }
  };

  useEffect(() => {
    return () => {
      if (localTracksRef.current.audioTrack) {
        localTracksRef.current.audioTrack.close();
      }
      if (localTracksRef.current.videoTrack) {
        localTracksRef.current.videoTrack.close();
      }
      if (agoraClientRef.current) {
        agoraClientRef.current.leave();
      }
    };
  }, []);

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
                  {format(new Date(session.scheduledStart), "MMM d, yyyy 'at' h:mm a")}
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
                  {format(new Date(session.scheduledStart), "EEEE, MMM d, yyyy")}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{format(new Date(session.scheduledStart), "h:mm a")}</span>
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

      {!agoraState.joined ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 space-y-6">
            <div className="rounded-full bg-red-100 p-6 dark:bg-red-900/20">
              <Video className="h-12 w-12 text-red-600 dark:text-red-400" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold">Ready to Join?</h2>
              <p className="text-muted-foreground max-w-md">
                You&apos;ll need to allow camera and microphone access to participate
                in this live session.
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
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <div
                ref={remoteVideoRef}
                className="aspect-video rounded-lg bg-black flex items-center justify-center"
              >
                {agoraState.remoteUsers.length === 0 && (
                  <p className="text-white/50">Waiting for instructor...</p>
                )}
              </div>
            </div>
            <div>
              <div
                ref={localVideoRef}
                className="aspect-video rounded-lg bg-gray-900"
              />
              <p className="text-center text-sm text-muted-foreground mt-2">
                You
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <Button
              variant={agoraState.videoEnabled ? "outline" : "destructive"}
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={toggleVideo}
            >
              {agoraState.videoEnabled ? (
                <Video className="h-5 w-5" />
              ) : (
                <VideoOff className="h-5 w-5" />
              )}
            </Button>
            <Button
              variant={agoraState.audioEnabled ? "outline" : "destructive"}
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={toggleAudio}
            >
              {agoraState.audioEnabled ? (
                <Mic className="h-5 w-5" />
              ) : (
                <MicOff className="h-5 w-5" />
              )}
            </Button>
            <Button
              variant="destructive"
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={leaveSession}
              disabled={leaving}
            >
              {leaving ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <PhoneOff className="h-5 w-5" />
              )}
            </Button>
          </div>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{agoraState.remoteUsers.length + 1} participants</span>
          </div>
        </div>
      )}
    </div>
  );
}
