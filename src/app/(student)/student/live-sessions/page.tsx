"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format, isPast, isFuture, isToday } from "date-fns";
import {
  Video,
  Calendar,
  Clock,
  Users,
  PlayCircle,
  Loader2,
  Radio,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { liveSessionsApi } from "@/lib/api";
import type { LiveSession } from "@/lib/api/live-sessions";
import { toast } from "@/lib/toast";

export default function LiveSessionsPage() {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await liveSessionsApi.getUpcoming();
        setSessions(res.data.sessions || []);
      } catch (error) {
        console.error("Failed to fetch sessions:", error);
        toast.error("Failed to load live sessions");
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const liveSessions = sessions.filter((s) => s.status === "LIVE");
  const upcomingSessions = sessions.filter((s) => s.status === "SCHEDULED");
  const pastSessions = sessions.filter(
    (s) => s.status === "ENDED" || s.status === "CANCELLED"
  );

  const getStatusBadge = (session: LiveSession) => {
    switch (session.status) {
      case "LIVE":
        return (
          <Badge className="bg-red-500 text-white animate-pulse">
            <Radio className="mr-1 h-3 w-3" />
            Live Now
          </Badge>
        );
      case "SCHEDULED":
        return <Badge variant="secondary">Scheduled</Badge>;
      case "ENDED":
        return <Badge variant="outline">Ended</Badge>;
      case "CANCELLED":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return null;
    }
  };

  const formatSessionTime = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) {
      return `Today at ${format(date, "h:mm a")}`;
    }
    return format(date, "MMM d, yyyy 'at' h:mm a");
  };

  const SessionCard = ({ session }: { session: LiveSession }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{session.title}</CardTitle>
            {session.course && (
              <CardDescription>{session.course.title}</CardDescription>
            )}
          </div>
          {getStatusBadge(session)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {session.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {session.description}
          </p>
        )}

        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{formatSessionTime(session.startAt || session.scheduledStart)}</span>
          </div>
          {session.instructor && (
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{session.instructor.fullName}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          {session.status === "LIVE" ? (
            <Link href={`/student/live-sessions/${session.id}`} className="flex-1">
              <Button className="w-full bg-red-500 hover:bg-red-600">
                <Video className="mr-2 h-4 w-4" />
                Join Live
              </Button>
            </Link>
          ) : session.status === "SCHEDULED" ? (
            <Link href={`/student/live-sessions/${session.id}`} className="flex-1">
              <Button variant="outline" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                View Details
              </Button>
            </Link>
          ) : session.status === "ENDED" ? (
            <Link href={`/student/live-sessions/${session.id}`} className="flex-1">
              <Button variant="outline" className="w-full">
                <PlayCircle className="mr-2 h-4 w-4" />
                Watch Recording
              </Button>
            </Link>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Live Sessions</h1>
        <p className="text-muted-foreground">
          Join live classes and watch recordings
        </p>
      </div>

      {liveSessions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-red-500 animate-pulse" />
            <h2 className="text-lg font-semibold">Live Now</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {liveSessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        </div>
      )}

      <Tabs defaultValue="upcoming" className="space-y-4">
        <TabsList>
          <TabsTrigger value="upcoming">
            Upcoming ({upcomingSessions.length})
          </TabsTrigger>
          <TabsTrigger value="past">
            Past Sessions ({pastSessions.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingSessions.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  No upcoming sessions scheduled
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingSessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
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
