"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Calendar,
  Award,
  BookOpen,
  Loader2,
  CheckCircle2,
  FileEdit,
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
import { assignmentsApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { Assignment } from "@/lib/api/assignments";

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await assignmentsApi.getMyAssignments();
        const data =
          (response as any).data?.data?.assignments ||
          (response as any).data?.assignments ||
          [];
        setAssignments(data);
      } catch (error) {
        console.error("Failed to fetch assignments:", error);
        toast({
          title: "Error",
          description: "Failed to load assignments. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getStatusBadge = (assignment: Assignment) => {
    const now = new Date();
    const dueDate = assignment.dueDate ? new Date(assignment.dueDate) : null;
    const isOverdue =
      dueDate &&
      now > dueDate &&
      assignment.status !== "SUBMITTED" &&
      assignment.status !== "GRADED";

    switch (assignment.status) {
      case "GRADED":
        return <Badge className="bg-green-600">Graded</Badge>;
      case "SUBMITTED":
        return <Badge className="bg-blue-600">Submitted</Badge>;
      case "DRAFT":
        return <Badge variant="secondary">Draft Saved</Badge>;
      default:
        return isOverdue ? (
          <Badge variant="destructive">Overdue</Badge>
        ) : (
          <Badge variant="outline">Not Started</Badge>
        );
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? "s" : ""}`;
    } else if (diffDays === 0) {
      return "Due today";
    } else if (diffDays === 1) {
      return "Due tomorrow";
    } else if (diffDays <= 7) {
      return `Due in ${diffDays} days`;
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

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
        <h1 className="text-2xl font-bold sm:text-3xl">My Assignments</h1>
        <p className="text-muted-foreground">
          View and submit assignments from your enrolled courses
        </p>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              No assignments available
            </h3>
            <p className="text-muted-foreground text-center">
              Assignments from your enrolled courses will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {assignments.map((assignment) => {
            const dueDate = assignment.dueDate
              ? new Date(assignment.dueDate)
              : null;
            const isOverdue =
              dueDate &&
              new Date() > dueDate &&
              assignment.status !== "SUBMITTED" &&
              assignment.status !== "GRADED";

            return (
              <Card
                key={assignment.id}
                className={isOverdue ? "border-red-300" : ""}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FileEdit className="h-5 w-5" />
                        {assignment.title}
                      </CardTitle>
                      <div className="flex items-center gap-2 flex-wrap text-sm text-muted-foreground mt-1">
                        <div className="flex items-center gap-1">
                          <BookOpen className="h-3 w-3" />
                          <span>{assignment.courseTitle}</span>
                        </div>
                        {assignment.lessonTitle && (
                          <>
                            <span>•</span>
                            <span>{assignment.lessonTitle}</span>
                          </>
                        )}
                      </div>
                    </div>
                    {getStatusBadge(assignment)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Instructions Preview */}
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {assignment.instructions}
                  </p>

                  {/* Metadata */}
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    {assignment.dueDate && (
                      <div
                        className={`flex items-center gap-1 ${isOverdue ? "text-red-600 dark:text-red-400 font-medium" : "text-muted-foreground"}`}
                      >
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(assignment.dueDate)}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Award className="h-4 w-4" />
                      <span>{assignment.maxPoints} points</span>
                    </div>
                    {assignment.score !== undefined && (
                      <div className="flex items-center gap-1 text-green-600 dark:text-green-400 font-medium">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          Score: {assignment.score}/{assignment.maxPoints}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link 
                      href={
                        assignment.status === "GRADED"
                          ? `/student/assignments/${assignment.id}/feedback`
                          : `/student/assignments/${assignment.id}`
                      }
                    >
                      <Button variant="outline" size="sm">
                        {assignment.status === "NOT_STARTED"
                          ? "Start Assignment"
                          : assignment.status === "GRADED"
                            ? "View Feedback"
                            : assignment.status === "SUBMITTED"
                              ? "View Submission"
                              : "Continue Working"}
                      </Button>
                    </Link>
                    {assignment.status === "GRADED" &&
                      assignment.score !== undefined && (
                        <Badge variant="outline" className="px-3">
                          {Math.round(
                            (assignment.score / assignment.maxPoints) * 100
                          )}
                          %
                        </Badge>
                      )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
