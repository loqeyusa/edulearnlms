"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  BookOpen,
  ClipboardList,
  FileText,
  Video,
  Loader2,
  UserCheck,
  UserX,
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
import type { AdminUser, UserActivity } from "@/lib/api/admin";
import { toast } from "@/lib/toast";

export default function AdminUserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const [user, setUser] = useState<AdminUser | null>(null);
  const [activity, setActivity] = useState<UserActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, activityRes] = await Promise.all([
          adminApi.getUsers({ search: userId, limit: 1 }).catch(() => ({ data: { users: [] } })),
          adminApi.getUserActivity(userId).catch(() => ({ data: null })),
        ]);
        
        if (activityRes.data) {
          setActivity(activityRes.data);
          const users = usersRes.data.users || [];
          const foundUser = users.find((u) => u.id === userId);
          if (foundUser) {
            setUser(foundUser);
          } else {
            setUser({
              id: activityRes.data.user.id,
              email: activityRes.data.user.email,
              fullName: activityRes.data.user.email.split("@")[0],
              role: activityRes.data.user.role as AdminUser["role"],
              status: "ACTIVE",
              createdAt: new Date().toISOString(),
            });
          }
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        toast.error("Failed to load user data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const handleSuspend = async () => {
    if (!user) return;
    const reason = prompt("Enter reason for suspension:");
    if (!reason) return;

    setActionLoading(true);
    try {
      await adminApi.updateUserStatus(user.id, { status: "SUSPENDED", reason });
      setUser({ ...user, status: "SUSPENDED" });
      toast.success("User suspended");
    } catch (error) {
      toast.error("Failed to suspend user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleActivate = async () => {
    if (!user) return;

    setActionLoading(true);
    try {
      await adminApi.updateUserStatus(user.id, { status: "ACTIVE" });
      setUser({ ...user, status: "ACTIVE" });
      toast.success("User activated");
    } catch (error) {
      toast.error("Failed to activate user");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user && !activity) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <p className="text-muted-foreground">User not found</p>
        <Button variant="link" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  const act = activity?.activity;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/admin/users")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Users
        </Button>
        {user && user.role !== "ADMIN" && (
          <div className="flex gap-2">
            {user.status === "ACTIVE" ? (
              <Button
                variant="destructive"
                onClick={handleSuspend}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UserX className="mr-2 h-4 w-4" />
                )}
                Suspend User
              </Button>
            ) : (
              <Button onClick={handleActivate} disabled={actionLoading}>
                {actionLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UserCheck className="mr-2 h-4 w-4" />
                )}
                Activate User
              </Button>
            )}
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div>
                <CardTitle>{user?.fullName || activity?.user.email}</CardTitle>
                <CardDescription>{user?.email || activity?.user.email}</CardDescription>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge
                variant={
                  (user?.role || activity?.user.role) === "ADMIN"
                    ? "default"
                    : (user?.role || activity?.user.role) === "INSTRUCTOR"
                      ? "secondary"
                      : "outline"
                }
              >
                {user?.role || activity?.user.role}
              </Badge>
              {user && (
                <Badge
                  variant={user.status === "ACTIVE" ? "default" : "destructive"}
                  className={user.status === "ACTIVE" ? "bg-green-500" : ""}
                >
                  {user.status}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {user?.createdAt && (
              <div>
                <p className="text-sm text-muted-foreground">Joined</p>
                <p className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
              </div>
            )}
            {user?.lastLoginAt && (
              <div>
                <p className="text-sm text-muted-foreground">Last Login</p>
                <p className="font-medium">{new Date(user.lastLoginAt).toLocaleDateString()}</p>
              </div>
            )}
            {act?.lastActiveAt && (
              <div>
                <p className="text-sm text-muted-foreground">Last Active</p>
                <p className="font-medium">{new Date(act.lastActiveAt).toLocaleDateString()}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-4">Activity Summary</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {act?.coursesEnrolled !== undefined && (
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Courses Enrolled</span>
                </div>
                <p className="mt-1 text-2xl font-bold">{act.coursesEnrolled}</p>
                {act.coursesCompleted !== undefined && (
                  <p className="text-xs text-muted-foreground">
                    {act.coursesCompleted} completed
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {act?.coursesCreated !== undefined && (
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Courses Created</span>
                </div>
                <p className="mt-1 text-2xl font-bold">{act.coursesCreated}</p>
                {act.studentsEnrolled !== undefined && (
                  <p className="text-xs text-muted-foreground">
                    {act.studentsEnrolled} students enrolled
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {act?.quizAttempts !== undefined && (
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Quiz Attempts</span>
                </div>
                <p className="mt-1 text-2xl font-bold">{act.quizAttempts}</p>
                {act.averageQuizScore !== undefined && (
                  <p className="text-xs text-muted-foreground">
                    Avg score: {act.averageQuizScore.toFixed(1)}%
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {act?.assignmentsSubmitted !== undefined && (
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Assignments Submitted</span>
                </div>
                <p className="mt-1 text-2xl font-bold">{act.assignmentsSubmitted}</p>
              </CardContent>
            </Card>
          )}

          {act?.liveSessionsAttended !== undefined && (
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Live Sessions Attended</span>
                </div>
                <p className="mt-1 text-2xl font-bold">{act.liveSessionsAttended}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {(!act || Object.keys(act).length === 0) && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <User className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No activity data available</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
