"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  ClipboardList,
  Video,
  Sparkles,
  Loader2,
  TrendingUp,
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
import { Badge } from "@/components/ui/badge";
import { adminApi } from "@/lib/api/admin";
import type {
  AdminUser,
  AdminCourse,
  QuizStatistics,
  AdminLiveSession,
  AIUsageByInstructor,
} from "@/lib/api/admin";
import { toast } from "@/lib/toast";

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userCounts, setUserCounts] = useState({ total: 0, students: 0, instructors: 0, admins: 0 });
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [courseCounts, setCourseCounts] = useState({ total: 0, published: 0, draft: 0, archived: 0 });
  const [quizStats, setQuizStats] = useState<QuizStatistics | null>(null);
  const [liveSessions, setLiveSessions] = useState<AdminLiveSession[]>([]);
  const [aiUsage, setAiUsage] = useState<AIUsageByInstructor | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, coursesRes, quizRes, sessionsRes, aiRes] = await Promise.all([
          adminApi.getUsers({ limit: 100 }).catch(() => ({ data: { users: [], pagination: { total: 0 } } })),
          adminApi.getCourses({ limit: 100 }).catch(() => ({ data: { courses: [], pagination: { total: 0 } } })),
          adminApi.getQuizStatistics().catch(() => ({ data: null })),
          adminApi.getLiveSessions().catch(() => ({ data: { sessions: [] } })),
          adminApi.getAIUsage().catch(() => ({ data: null })),
        ]);

        const allUsers = usersRes.data.users || [];
        setUsers(allUsers);
        setUserCounts({
          total: usersRes.data.pagination?.total || allUsers.length,
          students: allUsers.filter((u) => u.role === "STUDENT").length,
          instructors: allUsers.filter((u) => u.role === "INSTRUCTOR").length,
          admins: allUsers.filter((u) => u.role === "ADMIN").length,
        });

        const allCourses = coursesRes.data.courses || [];
        setCourses(allCourses);
        setCourseCounts({
          total: coursesRes.data.pagination?.total || allCourses.length,
          published: allCourses.filter((c) => c.status === "PUBLISHED").length,
          draft: allCourses.filter((c) => c.status === "DRAFT").length,
          archived: allCourses.filter((c) => c.status === "ARCHIVED").length,
        });

        setQuizStats(quizRes.data);
        setLiveSessions(sessionsRes.data.sessions || []);
        setAiUsage(aiRes.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        toast.error("Failed to load dashboard data");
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

  const liveLiveSessions = liveSessions.filter((s) => s.status === "LIVE");
  const suspendedUsers = users.filter((u) => u.status === "SUSPENDED");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and metrics</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userCounts.total}</div>
            <p className="text-xs text-muted-foreground">
              {userCounts.students} students, {userCounts.instructors} instructors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courseCounts.total}</div>
            <p className="text-xs text-muted-foreground">
              {courseCounts.published} published, {courseCounts.draft} drafts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Quizzes</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quizStats?.totalQuizzes || 0}</div>
            <p className="text-xs text-muted-foreground">
              {quizStats?.totalAttempts || 0} total attempts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">AI Usage</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {aiUsage?.totalPlatformTokens?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">tokens used platform-wide</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              Live Sessions
            </CardTitle>
            <CardDescription>Currently active sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {liveLiveSessions.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No live sessions right now</p>
            ) : (
              <div className="space-y-2">
                {liveLiveSessions.slice(0, 5).map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">{session.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {session.instructor.fullName}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-red-500 text-white">LIVE</Badge>
                      <p className="text-sm text-muted-foreground mt-1">
                        {session.attendanceCount} attendees
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quiz Performance
            </CardTitle>
            <CardDescription>Pass rates across quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            {!quizStats || quizStats.quizzes.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No quiz data available</p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between pb-2 border-b">
                  <span className="text-sm font-medium">Average Pass Rate</span>
                  <span className="text-lg font-bold">{quizStats.averagePassRate.toFixed(1)}%</span>
                </div>
                {quizStats.quizzes.slice(0, 4).map((quiz) => (
                  <div
                    key={quiz.quizId}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="truncate flex-1">{quiz.title}</span>
                    <span className="text-muted-foreground ml-2">
                      {quiz.passRate.toFixed(1)}% ({quiz.attempts} attempts)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              AI Usage by Instructor
            </CardTitle>
            <CardDescription>Token consumption breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {!aiUsage || aiUsage.instructors.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No AI usage data</p>
            ) : (
              <div className="space-y-2">
                {aiUsage.instructors.slice(0, 5).map((instructor) => (
                  <div
                    key={instructor.instructorId}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">{instructor.fullName}</p>
                      <p className="text-sm text-muted-foreground">{instructor.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{instructor.totalTokens.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">
                        {instructor.generationCount} generations
                      </p>
                      {instructor.aiDisabled && (
                        <Badge variant="destructive" className="mt-1">Disabled</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Attention Required
            </CardTitle>
            <CardDescription>Items needing review</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {suspendedUsers.length > 0 && (
              <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20 p-3">
                <div>
                  <p className="font-medium text-amber-800 dark:text-amber-400">
                    Suspended Users
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-500">
                    {suspendedUsers.length} users currently suspended
                  </p>
                </div>
                <Link href="/admin/users?status=SUSPENDED">
                  <Button variant="outline" size="sm">
                    Review
                  </Button>
                </Link>
              </div>
            )}
            {courseCounts.draft > 0 && (
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="font-medium">Draft Courses</p>
                  <p className="text-sm text-muted-foreground">
                    {courseCounts.draft} courses pending publication
                  </p>
                </div>
                <Link href="/admin/courses?status=DRAFT">
                  <Button variant="outline" size="sm">
                    View
                  </Button>
                </Link>
              </div>
            )}
            {suspendedUsers.length === 0 && courseCounts.draft === 0 && (
              <p className="text-center text-muted-foreground py-4">
                No items requiring attention
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <Link href="/admin/users">
          <Button>
            <Users className="mr-2 h-4 w-4" />
            Manage Users
          </Button>
        </Link>
        <Link href="/admin/courses">
          <Button variant="outline">
            <BookOpen className="mr-2 h-4 w-4" />
            Manage Courses
          </Button>
        </Link>
        <Link href="/admin/quizzes">
          <Button variant="outline">
            <ClipboardList className="mr-2 h-4 w-4" />
            Quiz Statistics
          </Button>
        </Link>
      </div>
    </div>
  );
}
