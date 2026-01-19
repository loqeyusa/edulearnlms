"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, PendingInstructor } from "@/lib/api/admin";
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
import { Textarea } from "@/components/ui/textarea";
import { showSuccess, showError } from "@/lib/toast";
import {
  UserCheck,
  UserX,
  Loader2,
  GraduationCap,
  ExternalLink,
  Clock,
  AlertCircle,
} from "lucide-react";

export default function AdminInstructorsPage() {
  const queryClient = useQueryClient();
  const [enrollDialog, setEnrollDialog] = useState<{
    instructor: PendingInstructor;
    action: "ENROLL" | "REJECT";
  } | null>(null);
  const [reason, setReason] = useState("");
  const [viewDetails, setViewDetails] = useState<PendingInstructor | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "instructors", "pending"],
    queryFn: async () => {
      const response = await adminApi.getPendingInstructors();
      console.log("Pending instructors response:", response.data);
      
      // Also fetch all instructors for debugging
      const allInstructorsResponse = await adminApi.getUsers({ role: "INSTRUCTOR" });
      console.log("All instructors:", allInstructorsResponse.data);
      
      const users = response.data.users || response.data.data || [];
      return { instructors: users };
    },
  });

  if (error) {
    console.error("Error fetching pending instructors:", error);
  }

  const enrollMutation = useMutation({
    mutationFn: (params: { instructorId: string; status: "ACTIVE" | "SUSPENDED"; reason: string }) =>
      adminApi.enrollInstructor(params.instructorId, params.status, params.reason),
    onSuccess: (_, variables) => {
      showSuccess(
        variables.status === "ACTIVE"
          ? "Instructor approved successfully!"
          : "Application rejected"
      );
      queryClient.invalidateQueries({ queryKey: ["admin", "instructors", "pending"] });
      setEnrollDialog(null);
      setReason("");
    },
    onError: () => {
      showError("Failed to process application");
    },
  });

  const handleEnroll = () => {
    if (!enrollDialog) return;
    const isApprove = enrollDialog.action === "ENROLL";
    if (!isApprove && !reason.trim()) return;

    enrollMutation.mutate({
      instructorId: enrollDialog.instructor.id,
      status: isApprove ? "ACTIVE" : "SUSPENDED",
      reason: reason.trim() || (isApprove ? "Approved by admin" : ""),
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Instructor Enrollment</h1>
        <p className="text-muted-foreground">
          Review and approve new instructor applications
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : !data?.instructors?.length ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No pending applications</h3>
            <p className="text-sm text-muted-foreground">
              New instructor applications will appear here
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <AlertCircle className="h-5 w-5" />
                Pending Applications ({data.instructors.length})
              </CardTitle>
              <CardDescription>
                These instructors are waiting for enrollment approval
              </CardDescription>
            </CardHeader>
          </Card>

          {data.instructors.map((instructor) => (
            <Card key={instructor.id}>
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{instructor.fullName}</h3>
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Pending
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{instructor.email}</p>

                    {instructor.expertise && instructor.expertise.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {instructor.expertise.slice(0, 4).map((exp) => (
                          <Badge key={exp} variant="outline" className="text-xs">
                            {exp}
                          </Badge>
                        ))}
                        {instructor.expertise.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{instructor.expertise.length - 4} more
                          </Badge>
                        )}
                      </div>
                    )}

                    {instructor.bio && (
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {instructor.bio}
                      </p>
                    )}

                    <p className="text-xs text-muted-foreground">
                      Applied: {formatDate(instructor.createdAt)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewDetails(instructor)}
                    >
                      View Details
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setEnrollDialog({ instructor, action: "REJECT" })}
                    >
                      <UserX className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setEnrollDialog({ instructor, action: "ENROLL" })}
                    >
                      <UserCheck className="mr-2 h-4 w-4" />
                      Enroll
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!viewDetails} onOpenChange={() => setViewDetails(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Instructor Application</DialogTitle>
            <DialogDescription>
              Review the complete profile for {viewDetails?.fullName}
            </DialogDescription>
          </DialogHeader>
          {viewDetails && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p>{viewDetails.email}</p>
              </div>

              {viewDetails.bio && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Bio</p>
                  <p className="text-sm">{viewDetails.bio}</p>
                </div>
              )}

              {viewDetails.expertise && viewDetails.expertise.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Expertise</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {viewDetails.expertise.map((exp) => (
                      <Badge key={exp} variant="secondary">
                        {exp}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {viewDetails.experience && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Experience</p>
                  <p className="text-sm">{viewDetails.experience}</p>
                </div>
              )}

              {viewDetails.qualifications && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Qualifications</p>
                  <p className="text-sm">{viewDetails.qualifications}</p>
                </div>
              )}

              {viewDetails.linkedinUrl && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">LinkedIn</p>
                  <a
                    href={viewDetails.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    View Profile
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-muted-foreground">Applied</p>
                <p className="text-sm">{formatDate(viewDetails.createdAt)}</p>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="destructive"
              onClick={() => {
                setViewDetails(null);
                setEnrollDialog({ instructor: viewDetails!, action: "REJECT" });
              }}
            >
              <UserX className="mr-2 h-4 w-4" />
              Reject
            </Button>
            <Button
              onClick={() => {
                setViewDetails(null);
                setEnrollDialog({ instructor: viewDetails!, action: "ENROLL" });
              }}
            >
              <UserCheck className="mr-2 h-4 w-4" />
              Enroll
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!enrollDialog} onOpenChange={() => setEnrollDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {enrollDialog?.action === "ENROLL" ? "Enroll Instructor" : "Reject Application"}
            </DialogTitle>
            <DialogDescription>
              {enrollDialog?.action === "ENROLL"
                ? `This will activate ${enrollDialog?.instructor.fullName}'s instructor account and they will be able to access the instructor dashboard.`
                : `This will reject ${enrollDialog?.instructor.fullName}'s application. They will be notified via email.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                {enrollDialog?.action === "REJECT" ? "Reason (required)" : "Note (optional)"}
              </label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  enrollDialog?.action === "REJECT"
                    ? "Enter reason for rejection..."
                    : "Add a note (optional)..."
                }
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEnrollDialog(null)}>
              Cancel
            </Button>
            <Button
              variant={enrollDialog?.action === "REJECT" ? "destructive" : "default"}
              onClick={handleEnroll}
              disabled={
                (enrollDialog?.action === "REJECT" && !reason.trim()) ||
                enrollMutation.isPending
              }
            >
              {enrollMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {enrollDialog?.action === "ENROLL" ? "Enroll Instructor" : "Reject Application"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
