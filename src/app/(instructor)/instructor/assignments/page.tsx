"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  Loader2,
  Clock,
  CheckCircle2,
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { instructorApi } from "@/lib/api/instructor";
import type { InstructorAssignment } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function InstructorAssignmentsPage() {
  const [assignments, setAssignments] = useState<InstructorAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await instructorApi.getMyAssignments();
        setAssignments(res.data.assignments || []);
      } catch (error) {
        console.error("Failed to fetch assignments:", error);
        toast.error("Failed to load assignments");
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const filteredAssignments = assignments.filter((assignment) =>
    assignment.title.toLowerCase().includes(search.toLowerCase())
  );

  const pendingAssignments = filteredAssignments.filter(
    (a) => (a.pendingCount || 0) > 0
  );
  const completedAssignments = filteredAssignments.filter(
    (a) => (a.pendingCount || 0) === 0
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
        <h1 className="text-2xl font-bold">Assignments</h1>
        <p className="text-muted-foreground">
          Review and grade student submissions
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search assignments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filteredAssignments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              {search ? "No assignments match your search" : "No assignments yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {pendingAssignments.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-semibold">
                  Pending Review ({pendingAssignments.length})
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pendingAssignments.map((assignment) => (
                  <AssignmentCard key={assignment.id} assignment={assignment} />
                ))}
              </div>
            </div>
          )}

          {completedAssignments.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <h2 className="text-lg font-semibold">
                  All Graded ({completedAssignments.length})
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {completedAssignments.map((assignment) => (
                  <AssignmentCard key={assignment.id} assignment={assignment} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AssignmentCard({ assignment }: { assignment: InstructorAssignment }) {
  const isPastDue =
    assignment.dueDate && new Date(assignment.dueDate) < new Date();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg line-clamp-2">
            {assignment.title}
          </CardTitle>
          {(assignment.pendingCount || 0) > 0 && (
            <Badge variant="secondary">{assignment.pendingCount} pending</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <FileText className="h-4 w-4" />
            <span>{assignment.submissionCount || 0} submissions</span>
          </div>
          {assignment.dueDate && (
            <div
              className={`flex items-center gap-1 ${isPastDue ? "text-red-500" : ""}`}
            >
              <Clock className="h-4 w-4" />
              <span>
                {isPastDue ? "Past due: " : "Due: "}
                {new Date(assignment.dueDate).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Max: {assignment.maxPoints} pts
          </span>
          <Link href={`/instructor/assignments/${assignment.id}`}>
            <Button size="sm">
              {(assignment.pendingCount || 0) > 0 ? "Grade" : "View"}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
