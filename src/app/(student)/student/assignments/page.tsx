"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Calendar, CheckCircle, BookOpen, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { progressApi } from "@/lib/api";

interface Assignment {
  id: string;
  title: string;
  courseTitle: string;
  dueDate: string;
  maxPoints: number;
  status: "PENDING" | "SUBMITTED" | "GRADED";
  score?: number;
}

export default function StudentAssignmentsPage() {
  const [assignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const progressRes = await progressApi.getMyCoursesProgress().catch(() => ({ data: { courses: [] } }));
        const courses = progressRes.data.courses || [];
        setEnrolledCourses(courses.map((c) => c.courseTitle));
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "GRADED":
        return <Badge className="bg-green-500">Graded</Badge>;
      case "SUBMITTED":
        return <Badge className="bg-blue-500">Submitted</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  const isOverdue = (dueDate: string, status: string) => {
    return status === "PENDING" && new Date(dueDate) < new Date();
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
          View and submit your assignments
        </p>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No assignments yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Assignments from your enrolled courses will appear here.
            </p>
            {enrolledCourses.length > 0 && (
              <div className="text-sm text-muted-foreground">
                <p className="mb-2">Your enrolled courses:</p>
                <ul className="list-disc list-inside">
                  {enrolledCourses.map((title, idx) => (
                    <li key={idx}>{title}</li>
                  ))}
                </ul>
              </div>
            )}
            {enrolledCourses.length === 0 && (
              <Link href="/student/courses">
                <Button variant="outline">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Browse Courses
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {assignments.map((assignment) => (
            <Card key={assignment.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{assignment.title}</CardTitle>
                    <CardDescription>{assignment.courseTitle}</CardDescription>
                  </div>
                  {getStatusBadge(assignment.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span className={isOverdue(assignment.dueDate, assignment.status) ? "text-red-500" : ""}>
                      Due: {formatDate(assignment.dueDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" />
                    <span>
                      {assignment.status === "GRADED" && assignment.score !== undefined
                        ? `${assignment.score}/${assignment.maxPoints} points`
                        : `${assignment.maxPoints} points possible`}
                    </span>
                  </div>
                </div>
                <Link href={`/student/assignments/${assignment.id}`}>
                  <Button variant="outline" size="sm">
                    {assignment.status === "PENDING" ? "Submit Assignment" : "View Details"}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
