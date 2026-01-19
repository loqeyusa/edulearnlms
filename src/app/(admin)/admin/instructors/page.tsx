"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, AdminUser } from "@/lib/api/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { showSuccess, showError } from "@/lib/toast";
import {
  UserCheck,
  UserX,
  Loader2,
  GraduationCap,
  Clock,
  AlertCircle,
  Filter,
  CheckCircle,
  XCircle,
  HourglassIcon,
  Mail,
} from "lucide-react";

type InstructorStatus = "ALL" | "PENDING_OTP" | "PENDING_PROFILE" | "PENDING_ENROLLMENT" | "ACTIVE" | "SUSPENDED";

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING_OTP: { label: "Awaiting Verification", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", icon: <Mail className="h-3 w-3" /> },
  PENDING_PROFILE: { label: "Incomplete Profile", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", icon: <HourglassIcon className="h-3 w-3" /> },
  PENDING_ENROLLMENT: { label: "Awaiting Approval", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", icon: <Clock className="h-3 w-3" /> },
  ACTIVE: { label: "Active", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: <CheckCircle className="h-3 w-3" /> },
  SUSPENDED: { label: "Suspended", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", icon: <XCircle className="h-3 w-3" /> },
};

export default function AdminInstructorsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<InstructorStatus>("ALL");
  const [actionDialog, setActionDialog] = useState<{
    instructor: AdminUser;
    action: "ACTIVATE" | "SUSPEND";
  } | null>(null);
  const [reason, setReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "instructors", statusFilter],
    queryFn: async () => {
      const params: { role: string; status?: string } = { role: "INSTRUCTOR" };
      if (statusFilter !== "ALL") {
        params.status = statusFilter;
      }
      const response = await adminApi.getUsers(params);
      const users = (response.data.users || []).map((user: AdminUser & { full_name?: string; created_at?: string }) => ({
        ...user,
        fullName: user.fullName || user.full_name || "Unknown",
        createdAt: user.createdAt || user.created_at || new Date().toISOString(),
      }));
      return { ...response.data, users };
    },
  });

  const statusMutation = useMutation({
    mutationFn: (params: { userId: string; status: "ACTIVE" | "SUSPENDED"; reason: string }) =>
      adminApi.enrollInstructor(params.userId, params.status, params.reason),
    onSuccess: (_, variables) => {
      showSuccess(
        variables.status === "ACTIVE"
          ? "Instructor activated successfully!"
          : "Instructor suspended"
      );
      queryClient.invalidateQueries({ queryKey: ["admin", "instructors"] });
      setActionDialog(null);
      setReason("");
    },
    onError: () => {
      showError("Failed to update instructor status");
    },
  });

  const handleStatusChange = () => {
    if (!actionDialog) return;
    if (actionDialog.action === "SUSPEND" && !reason.trim()) return;

    statusMutation.mutate({
      userId: actionDialog.instructor.id,
      status: actionDialog.action === "ACTIVATE" ? "ACTIVE" : "SUSPENDED",
      reason: reason.trim() || (actionDialog.action === "ACTIVATE" ? "Approved by admin" : ""),
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    const config = STATUS_CONFIG[status] || { label: status, color: "bg-gray-100 text-gray-800", icon: null };
    return (
      <Badge className={`flex items-center gap-1 ${config.color}`}>
        {config.icon}
        {config.label}
      </Badge>
    );
  };

  const canActivate = (status: string) => status === "PENDING_ENROLLMENT" || status === "SUSPENDED";
  const canSuspend = (status: string) => status === "ACTIVE";

  const instructors = data?.users || [];
  const pendingCount = instructors.filter(i => i.status === "PENDING_ENROLLMENT").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Instructor Management</h1>
          <p className="text-muted-foreground">
            Review and manage instructor accounts
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as InstructorStatus)}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Instructors</SelectItem>
              <SelectItem value="PENDING_OTP">Awaiting Verification</SelectItem>
              <SelectItem value="PENDING_PROFILE">Incomplete Profile</SelectItem>
              <SelectItem value="PENDING_ENROLLMENT">Awaiting Approval</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="SUSPENDED">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {pendingCount > 0 && statusFilter === "ALL" && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <AlertCircle className="h-5 w-5" />
              {pendingCount} Pending Approval{pendingCount > 1 ? "s" : ""}
            </CardTitle>
            <CardDescription>
              Instructors awaiting enrollment approval
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : !instructors.length ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No instructors found</h3>
            <p className="text-sm text-muted-foreground">
              {statusFilter === "ALL" 
                ? "No instructors have registered yet"
                : `No instructors with "${STATUS_CONFIG[statusFilter]?.label || statusFilter}" status`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Showing {instructors.length} instructor{instructors.length !== 1 ? "s" : ""}
          </p>
          
          {instructors.map((instructor) => (
            <Card key={instructor.id} className={instructor.status === "PENDING_ENROLLMENT" ? "border-amber-200 dark:border-amber-800" : ""}>
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{instructor.fullName}</h3>
                      {getStatusBadge(instructor.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{instructor.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Registered: {formatDate(instructor.createdAt)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {canSuspend(instructor.status) && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setActionDialog({ instructor, action: "SUSPEND" })}
                      >
                        <UserX className="mr-2 h-4 w-4" />
                        Suspend
                      </Button>
                    )}
                    {canActivate(instructor.status) && (
                      <Button
                        size="sm"
                        onClick={() => setActionDialog({ instructor, action: "ACTIVATE" })}
                      >
                        <UserCheck className="mr-2 h-4 w-4" />
                        {instructor.status === "PENDING_ENROLLMENT" ? "Approve" : "Activate"}
                      </Button>
                    )}
                    {!canActivate(instructor.status) && !canSuspend(instructor.status) && (
                      <span className="text-sm text-muted-foreground italic">
                        {instructor.status === "PENDING_OTP" && "Awaiting email verification"}
                        {instructor.status === "PENDING_PROFILE" && "Profile incomplete"}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!actionDialog} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog?.action === "ACTIVATE" 
                ? (actionDialog.instructor.status === "PENDING_ENROLLMENT" ? "Approve Instructor" : "Activate Instructor")
                : "Suspend Instructor"}
            </DialogTitle>
            <DialogDescription>
              {actionDialog?.action === "ACTIVATE"
                ? `This will activate ${actionDialog?.instructor.fullName}'s account and grant them access to the instructor dashboard.`
                : `This will suspend ${actionDialog?.instructor.fullName}'s account. They will no longer be able to access the platform.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                {actionDialog?.action === "SUSPEND" ? "Reason (required)" : "Note (optional)"}
              </label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  actionDialog?.action === "SUSPEND"
                    ? "Enter reason for suspension..."
                    : "Add a note (optional)..."
                }
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>
              Cancel
            </Button>
            <Button
              variant={actionDialog?.action === "SUSPEND" ? "destructive" : "default"}
              onClick={handleStatusChange}
              disabled={
                (actionDialog?.action === "SUSPEND" && !reason.trim()) ||
                statusMutation.isPending
              }
            >
              {statusMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {actionDialog?.action === "ACTIVATE" 
                ? (actionDialog.instructor.status === "PENDING_ENROLLMENT" ? "Approve Instructor" : "Activate Instructor")
                : "Suspend Instructor"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
