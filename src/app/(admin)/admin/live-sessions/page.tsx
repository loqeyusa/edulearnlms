"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, AdminLiveSession } from "@/lib/api/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { showSuccess, showError } from "@/lib/toast";
import { Video, Users, Clock, XCircle, Loader2 } from "lucide-react";

export default function AdminLiveSessionsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [forceEndDialog, setForceEndDialog] = useState<AdminLiveSession | null>(null);
  const [reason, setReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "live-sessions", statusFilter],
    queryFn: async () => {
      const params = statusFilter !== "all" ? { status: statusFilter } : {};
      const response = await adminApi.getLiveSessions(params);
      return response.data;
    },
  });

  const forceEndMutation = useMutation({
    mutationFn: (params: { sessionId: string; reason: string }) =>
      adminApi.forceEndSession(params.sessionId, { reason: params.reason }),
    onSuccess: () => {
      showSuccess("Session force ended successfully");
      queryClient.invalidateQueries({ queryKey: ["admin", "live-sessions"] });
      setForceEndDialog(null);
      setReason("");
    },
    onError: () => {
      showError("Failed to force end session");
    },
  });

  const handleForceEnd = () => {
    if (!forceEndDialog || !reason.trim()) return;
    forceEndMutation.mutate({ sessionId: forceEndDialog.id, reason: reason.trim() });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "LIVE":
        return <Badge className="bg-red-500">Live</Badge>;
      case "SCHEDULED":
        return <Badge variant="secondary">Scheduled</Badge>;
      case "ENDED":
        return <Badge variant="outline">Ended</Badge>;
      case "CANCELLED":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const liveSessions = data?.sessions?.filter((s) => s.status === "LIVE") || [];
  const otherSessions = data?.sessions?.filter((s) => s.status !== "LIVE") || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Live Sessions Oversight</h1>
        <p className="text-muted-foreground">
          Monitor and manage live sessions across the platform
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sessions</SelectItem>
            <SelectItem value="LIVE">Live Now</SelectItem>
            <SelectItem value="SCHEDULED">Scheduled</SelectItem>
            <SelectItem value="ENDED">Ended</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-6">
          {liveSessions.length > 0 && (
            <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
                  <Video className="h-5 w-5" />
                  Live Now ({liveSessions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {liveSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between rounded-lg border border-red-200 bg-white p-4 dark:border-red-800 dark:bg-red-950/30"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{session.title}</span>
                          {getStatusBadge(session.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Instructor: {session.instructor.fullName} ({session.instructor.email})
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {session.attendanceCount} attendees
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            Started: {new Date(session.scheduledStart).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setForceEndDialog(session)}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Force End
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>All Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {otherSessions.length === 0 && liveSessions.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">No sessions found</p>
              ) : (
                <div className="space-y-4">
                  {[...liveSessions, ...otherSessions].map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{session.title}</span>
                          {getStatusBadge(session.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Instructor: {session.instructor.fullName}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {session.attendanceCount} attendees
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {new Date(session.scheduledStart).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      {session.status === "LIVE" && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setForceEndDialog(session)}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Force End
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={!!forceEndDialog} onOpenChange={() => setForceEndDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Force End Session</DialogTitle>
            <DialogDescription>
              This will immediately end the live session "{forceEndDialog?.title}" and disconnect
              all participants. This action is logged.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Reason (required)</label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for force ending this session..."
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setForceEndDialog(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleForceEnd}
              disabled={!reason.trim() || forceEndMutation.isPending}
            >
              {forceEndMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Force End Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
