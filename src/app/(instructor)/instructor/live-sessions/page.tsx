"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Video,
  Plus,
  Loader2,
  Calendar,
  Users,
  Play,
  Square,
  X,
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
import type { InstructorLiveSession, InstructorCourse } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function InstructorLiveSessionsPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<InstructorLiveSession[]>([]);
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState("");
  const [newSessionDescription, setNewSessionDescription] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [scheduledStart, setScheduledStart] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sessionsRes, coursesRes] = await Promise.all([
          instructorApi.getMySessions(),
          instructorApi.getMyCourses(),
        ]);
        setSessions(sessionsRes.data.sessions || []);
        setCourses(coursesRes.data.data || []);
      } catch (error) {
        console.error("Failed to fetch sessions:", error);
        toast.error("Failed to load sessions");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCreateSession = async () => {
    if (!newSessionTitle.trim() || !selectedCourseId || !scheduledStart) {
      toast.error("Please fill in all required fields");
      return;
    }

    setCreating(true);
    try {
      const res = await instructorApi.createSession({
        courseId: selectedCourseId,
        title: newSessionTitle,
        description: newSessionDescription || undefined,
        startAt: new Date(scheduledStart).toISOString(),
      });
      setSessions([...sessions, res.data]);
      setShowCreateModal(false);
      setNewSessionTitle("");
      setNewSessionDescription("");
      setSelectedCourseId("");
      setScheduledStart("");
      toast.success("Session scheduled!");
    } catch (error) {
      toast.error("Failed to create session");
    } finally {
      setCreating(false);
    }
  };

  const handleStartSession = async (id: string) => {
    try {
      await instructorApi.startSession(id);
      setSessions(
        sessions.map((s) => (s.id === id ? { ...s, status: "LIVE" as const } : s))
      );
      toast.success("Session started!");
      router.push(`/instructor/live-sessions/${id}`);
    } catch (error) {
      toast.error("Failed to start session");
    }
  };

  const handleEndSession = async (id: string) => {
    try {
      await instructorApi.endSession(id);
      setSessions(
        sessions.map((s) => (s.id === id ? { ...s, status: "ENDED" as const } : s))
      );
      toast.success("Session ended");
    } catch (error) {
      toast.error("Failed to end session");
    }
  };

  const handleCancelSession = async (id: string) => {
    try {
      await instructorApi.cancelSession(id);
      setSessions(
        sessions.map((s) => (s.id === id ? { ...s, status: "CANCELLED" as const } : s))
      );
      toast.success("Session cancelled");
    } catch (error) {
      toast.error("Failed to cancel session");
    }
  };

  const scheduledSessions = sessions.filter((s) => s.status === "SCHEDULED");
  const liveSessions = sessions.filter((s) => s.status === "LIVE");
  const pastSessions = sessions.filter(
    (s) => s.status === "ENDED" || s.status === "CANCELLED"
  );

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const SessionCard = ({ session }: { session: InstructorLiveSession }) => {
    const course = courses.find((c) => c.id === session.courseId);

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg line-clamp-2">{session.title}</CardTitle>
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
          {course && (
            <CardDescription className="line-clamp-1">
              {course.title}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {new Date(session.startAt).toLocaleString()}
          </div>
          {session.attendanceCount !== undefined && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              {session.attendanceCount} attendees
            </div>
          )}

          <div className="flex gap-2">
            {session.status === "SCHEDULED" && (
              <>
                <Button
                  size="sm"
                  onClick={() => handleStartSession(session.id)}
                  className="flex-1"
                >
                  <Play className="mr-2 h-4 w-4" />
                  Start
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCancelSession(session.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </>
            )}
            {session.status === "LIVE" && (
              <>
                <Link href={`/instructor/live-sessions/${session.id}`} className="flex-1">
                  <Button size="sm" className="w-full">
                    <Video className="mr-2 h-4 w-4" />
                    Join
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleEndSession(session.id)}
                >
                  <Square className="h-4 w-4" />
                </Button>
              </>
            )}
            {(session.status === "ENDED" || session.status === "CANCELLED") && (
              <Link href={`/instructor/live-sessions/${session.id}`} className="flex-1">
                <Button size="sm" variant="outline" className="w-full">
                  View Details
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Live Sessions</h1>
          <p className="text-muted-foreground">Schedule and manage live sessions</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Schedule Session
        </Button>
      </div>

      {showCreateModal && (
        <Card>
          <CardHeader>
            <CardTitle>Schedule New Session</CardTitle>
            <CardDescription>Create a live session for your students</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <select
              className="w-full rounded-md border p-2"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              <option value="">Select a course</option>
              {courses
                .filter(course => course.status === 'PUBLISHED')
                .map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
            </select>
            <Input
              placeholder="Session title"
              value={newSessionTitle}
              onChange={(e) => setNewSessionTitle(e.target.value)}
            />
            <Input
              placeholder="Description (optional)"
              value={newSessionDescription}
              onChange={(e) => setNewSessionDescription(e.target.value)}
            />
            <Input
              type="datetime-local"
              value={scheduledStart}
              onChange={(e) => setScheduledStart(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={handleCreateSession} disabled={creating}>
                {creating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Schedule Session"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewSessionTitle("");
                  setNewSessionDescription("");
                  setSelectedCourseId("");
                  setScheduledStart("");
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="scheduled">
        <TabsList>
          <TabsTrigger value="live">
            Live Now {liveSessions.length > 0 && `(${liveSessions.length})`}
          </TabsTrigger>
          <TabsTrigger value="scheduled">
            Scheduled ({scheduledSessions.length})
          </TabsTrigger>
          <TabsTrigger value="past">Past ({pastSessions.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="mt-4">
          {liveSessions.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Video className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No live sessions right now</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {liveSessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="scheduled" className="mt-4">
          {scheduledSessions.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No scheduled sessions</p>
                <Button
                  variant="link"
                  className="mt-2"
                  onClick={() => setShowCreateModal(true)}
                >
                  Schedule your first session
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {scheduledSessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-4">
          {pastSessions.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Video className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No past sessions</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pastSessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
