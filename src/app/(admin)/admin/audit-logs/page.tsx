"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi, AuditLog } from "@/lib/api/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Eye,
  Shield,
  User,
  BookOpen,
  HelpCircle,
  Bell,
  Brain,
  Video,
} from "lucide-react";

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const limit = 20;

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "audit-logs", page, actionFilter],
    queryFn: async () => {
      const params: Record<string, unknown> = { page, limit };
      if (actionFilter !== "all") params.action = actionFilter;
      const response = await adminApi.getAuditLogs(params as Parameters<typeof adminApi.getAuditLogs>[0]);
      return response.data;
    },
  });

  const getActionBadge = (action: string) => {
    const lowerAction = action.toLowerCase();
    if (lowerAction.includes("delete") || lowerAction.includes("suspend") || lowerAction.includes("disable") || lowerAction.includes("force")) {
      return <Badge variant="destructive">{action}</Badge>;
    }
    if (lowerAction.includes("create") || lowerAction.includes("activate") || lowerAction.includes("enable") || lowerAction.includes("publish")) {
      return <Badge className="bg-green-500">{action}</Badge>;
    }
    if (lowerAction.includes("update") || lowerAction.includes("archive")) {
      return <Badge variant="secondary">{action}</Badge>;
    }
    return <Badge variant="outline">{action}</Badge>;
  };

  const getTargetIcon = (targetType: string | null | undefined) => {
    if (!targetType) return <Shield className="h-4 w-4" />;
    switch (targetType.toUpperCase()) {
      case "USER":
        return <User className="h-4 w-4" />;
      case "COURSE":
        return <BookOpen className="h-4 w-4" />;
      case "QUIZ":
        return <HelpCircle className="h-4 w-4" />;
      case "NOTIFICATION":
        return <Bell className="h-4 w-4" />;
      case "AI":
        return <Brain className="h-4 w-4" />;
      case "SESSION":
        return <Video className="h-4 w-4" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-muted-foreground">
          Immutable record of all administrative actions on the platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5" />
                Action History
              </CardTitle>
              <CardDescription>
                All admin actions are logged and cannot be modified
              </CardDescription>
            </div>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="USER_SUSPENDED">User Suspended</SelectItem>
                <SelectItem value="USER_ACTIVATED">User Activated</SelectItem>
                <SelectItem value="COURSE_PUBLISHED">Course Published</SelectItem>
                <SelectItem value="COURSE_ARCHIVED">Course Archived</SelectItem>
                <SelectItem value="COURSE_DELETED">Course Deleted</SelectItem>
                <SelectItem value="QUIZ_RESET">Quiz Reset</SelectItem>
                <SelectItem value="SESSION_FORCE_ENDED">Session Force Ended</SelectItem>
                <SelectItem value="AI_ACCESS_DISABLED">AI Access Disabled</SelectItem>
                <SelectItem value="AI_ACCESS_ENABLED">AI Access Enabled</SelectItem>
                <SelectItem value="NOTIFICATION_BROADCAST">Notification Broadcast</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : !data?.logs?.length ? (
            <p className="py-12 text-center text-muted-foreground">No audit logs found</p>
          ) : (
            <div className="space-y-4">
              {data.logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-start gap-4">
                    <div className="rounded-full bg-muted p-2">
                      {getTargetIcon(log.targetType)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {getActionBadge(log.action)}
                        <span className="text-sm text-muted-foreground">
                          on {log.targetType || "Unknown"}
                        </span>
                      </div>
                      <p className="text-sm">
                        <span className="font-medium">{log.admin.fullName}</span>
                        <span className="text-muted-foreground"> ({log.admin.email})</span>
                      </p>
                      {log.reason && (
                        <p className="text-sm text-muted-foreground">
                          Reason: {log.reason.length > 50 ? `${log.reason.slice(0, 50)}...` : log.reason}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">{formatDate(log.createdAt)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedLog(log)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              {data.pagination && data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {data.pagination.page} of {data.pagination.totalPages} (
                    {data.pagination.total} total)
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={page >= data.pagination.totalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Audit Log Details</DialogTitle>
            <DialogDescription>
              Complete record of this administrative action
            </DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Action</p>
                  <div className="mt-1">{getActionBadge(selectedLog.action)}</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Target Type</p>
                  <div className="mt-1 flex items-center gap-2">
                    {getTargetIcon(selectedLog.targetType)}
                    <span>{selectedLog.targetType || "Unknown"}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Target ID</p>
                  <p className="mt-1 font-mono text-sm">{selectedLog.targetId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Timestamp</p>
                  <p className="mt-1 text-sm">{formatDate(selectedLog.createdAt)}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Performed By</p>
                <p className="mt-1">
                  {selectedLog.admin.fullName} ({selectedLog.admin.email})
                </p>
              </div>

              {selectedLog.reason && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Reason</p>
                  <p className="mt-1 rounded-lg bg-muted p-3 text-sm">{selectedLog.reason}</p>
                </div>
              )}

              {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Additional Data</p>
                  <pre className="mt-1 overflow-auto rounded-lg bg-muted p-3 text-xs">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/20">
                <p className="text-sm text-amber-700 dark:text-amber-400">
                  This record is immutable and cannot be modified or deleted.
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
