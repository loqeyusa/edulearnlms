"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FileText,
  ClipboardCheck,
  Video,
  TrendingUp,
  Users,
  Loader2,
  ArrowRight,
  PlusCircle,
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
import { instructorApi } from "@/lib/api/instructor";
import type { InstructorCourse, InstructorQuiz, InstructorLiveSession } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function InstructorDashboardPage() {
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [quizzes, setQuizzes] = useState<InstructorQuiz[]>([]);
  const [sessions, setSessions] = useState<InstructorLiveSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const coursesRes = await instructorApi.getMyCourses().catch(() => ({ data: { data: [] } }));
        const coursesList = (coursesRes.data as any).data || coursesRes.data.courses || [];
        setCourses(coursesList);

        const allQuizzes: InstructorQuiz[] = [];
        for (const course of coursesList.slice(0, 5)) {
          try {
            const quizzesRes = await instructorApi.getQuizzesByCourse(course.id);
            const quizzesList = (quizzesRes.data as any).data || quizzesRes.data.quizzes || [];
            allQuizzes.push(...quizzesList);
          } catch (e) {
            // Course might not have quizzes
          }
        }
        setQuizzes(allQuizzes);

        const sessionsRes = await instructorApi.getMySessions().catch(() => ({ data: { sessions: [] } }));
        const sessionsList = (sessionsRes.data as any).data || sessionsRes.data.sessions || [];
        setSessions(sessionsList);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        toast.error("Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const publishedCourses = courses.filter((c) => c.status === "PUBLISHED").length;
  const draftCourses = courses.filter((c) => c.status === "DRAFT").length;
  const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0);

  const publishedQuizzes = quizzes.filter((q) => q.isPublished).length;
  const draftQuizzes = quizzes.filter((q) => !q.isPublished).length;

  const upcomingSessions = sessions.filter((s) => s.status === "SCHEDULED");
  const liveSessions = sessions.filter((s) => s.status === "LIVE");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Instructor Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your teaching activities
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.length}</div>
            <p className="text-xs text-muted-foreground">
              {publishedCourses} published, {draftCourses} drafts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Enrollments</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEnrollments}</div>
            <p className="text-xs text-muted-foreground">
              Across all courses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Quizzes</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quizzes.length}</div>
            <p className="text-xs text-muted-foreground">
              {publishedQuizzes} published, {draftQuizzes} drafts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Live Sessions</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessions.length}</div>
            <p className="text-xs text-muted-foreground">
              {liveSessions.length} live, {upcomingSessions.length} upcoming
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Courses</CardTitle>
              <Link href="/instructor/courses">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
            <CardDescription>Your recently created courses</CardDescription>
          </CardHeader>
          <CardContent>
            {courses.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No courses yet</p>
                <Link href="/instructor/courses">
                  <Button variant="link" className="mt-2">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create your first course
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {courses.slice(0, 4).map((course) => (
                  <Link
                    key={course.id}
                    href={`/instructor/courses/${course.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{course.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {course.enrollmentCount || 0} enrollments
                      </p>
                    </div>
                    <Badge
                      variant={course.status === "PUBLISHED" ? "default" : "secondary"}
                      className={course.status === "PUBLISHED" ? "bg-green-500 text-white" : ""}
                    >
                      {course.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Quizzes</CardTitle>
              <Link href="/instructor/quizzes">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
            <CardDescription>Your recently created quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            {quizzes.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <ClipboardCheck className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No quizzes yet</p>
                <Link href="/instructor/quizzes">
                  <Button variant="link" className="mt-2">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create your first quiz
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {quizzes.slice(0, 4).map((quiz) => (
                  <Link
                    key={quiz.id}
                    href={`/instructor/quizzes/${quiz.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{quiz.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {quiz.questionCount || 0} questions
                      </p>
                    </div>
                    <Badge
                      variant={quiz.isPublished ? "default" : "secondary"}
                      className={quiz.isPublished ? "bg-green-500 text-white" : ""}
                    >
                      {quiz.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Upcoming Live Sessions</CardTitle>
            <Link href="/instructor/live-sessions">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <CardDescription>Your scheduled live sessions</CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <div className="flex flex-col items-center py-8">
              <Video className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No upcoming sessions</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 3).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">{session.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(session.scheduledStart).toLocaleString()}
                    </p>
                  </div>
                  <Badge
                    variant={session.status === "LIVE" ? "default" : "secondary"}
                    className={session.status === "LIVE" ? "bg-red-500 text-white" : ""}
                  >
                    {session.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/instructor/courses" className="block">
          <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex flex-col items-center justify-center py-6">
              <BookOpen className="h-8 w-8 text-primary mb-2" />
              <p className="font-medium">Manage Courses</p>
              <p className="text-sm text-muted-foreground">Create and edit courses</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/instructor/quizzes" className="block">
          <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex flex-col items-center justify-center py-6">
              <ClipboardCheck className="h-8 w-8 text-primary mb-2" />
              <p className="font-medium">Manage Quizzes</p>
              <p className="text-sm text-muted-foreground">Create and grade quizzes</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/instructor/assignments" className="block">
          <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex flex-col items-center justify-center py-6">
              <FileText className="h-8 w-8 text-primary mb-2" />
              <p className="font-medium">Grade Assignments</p>
              <p className="text-sm text-muted-foreground">Review student submissions</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
