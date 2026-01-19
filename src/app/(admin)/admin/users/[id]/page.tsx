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
  Mail,
  Calendar,
  Clock,
  GraduationCap,
  Briefcase,
  Award,
  Linkedin,
  Target,
  Heart,
  CheckCircle,
  XCircle,
  HourglassIcon,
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
import { Separator } from "@/components/ui/separator";
import { adminApi } from "@/lib/api/admin";
import type { AdminUser, UserActivity } from "@/lib/api/admin";
import { toast } from "@/lib/toast";

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING_OTP: { label: "Awaiting Verification", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", icon: <Mail className="h-3 w-3" /> },
  PENDING_PROFILE: { label: "Incomplete Profile", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", icon: <HourglassIcon className="h-3 w-3" /> },
  PENDING_ENROLLMENT: { label: "Awaiting Approval", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", icon: <Clock className="h-3 w-3" /> },
  ACTIVE: { label: "Active", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: <CheckCircle className="h-3 w-3" /> },
  SUSPENDED: { label: "Suspended", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", icon: <XCircle className="h-3 w-3" /> },
};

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
          adminApi.getUsers({ limit: 100 }).catch(() => ({ data: { users: [] } })),
          adminApi.getUserActivity(userId).catch(() => ({ data: null })),
        ]);
        
        const users = usersRes.data.users || [];
        const foundUser = users.find((u) => u.id === userId);
        
        if (foundUser) {
          setUser({
            ...foundUser,
            fullName: foundUser.fullName || foundUser.full_name || "Unknown",
            createdAt: foundUser.createdAt || foundUser.created_at || new Date().toISOString(),
            lastLoginAt: foundUser.lastLoginAt || foundUser.last_login_at,
          });
        } else if (activityRes.data) {
          setUser({
            id: activityRes.data.user.id,
            email: activityRes.data.user.email,
            fullName: activityRes.data.user.email.split("@")[0],
            role: activityRes.data.user.role as AdminUser["role"],
            status: "ACTIVE",
            createdAt: new Date().toISOString(),
          });
        }
        
        if (activityRes.data) {
          setActivity(activityRes.data);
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
    } catch {
      toast.error("Failed to suspend user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleActivate = async () => {
    if (!user) return;

    setActionLoading(true);
    try {
      await adminApi.updateUserStatus(user.id, { status: "ACTIVE", reason: "Activated by admin" });
      setUser({ ...user, status: "ACTIVE" });
      toast.success("User activated");
    } catch {
      toast.error("Failed to activate user");
    } finally {
      setActionLoading(false);
    }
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

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const canActivate = (status: string) => status === "PENDING_ENROLLMENT" || status === "SUSPENDED";
  const canSuspend = (status: string) => status === "ACTIVE";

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
            {canSuspend(user.status) && (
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
            )}
            {canActivate(user.status) && (
              <Button onClick={handleActivate} disabled={actionLoading}>
                {actionLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UserCheck className="mr-2 h-4 w-4" />
                )}
                {user.status === "PENDING_ENROLLMENT" ? "Approve" : "Activate"}
              </Button>
            )}
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt={user.fullName} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-10 w-10 text-primary" />
                )}
              </div>
              <div>
                <CardTitle className="text-2xl">{user?.fullName || activity?.user.email}</CardTitle>
                <CardDescription className="flex items-center gap-1 mt-1">
                  <Mail className="h-4 w-4" />
                  {user?.email || activity?.user.email}
                </CardDescription>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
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
              {user && getStatusBadge(user.status)}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Joined</p>
                <p className="font-medium">{formatDate(user?.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Last Login</p>
                <p className="font-medium">{formatDate(user?.lastLoginAt)}</p>
              </div>
            </div>
            {act?.lastActiveAt && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Last Active</p>
                  <p className="font-medium">{formatDate(act.lastActiveAt)}</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {(user?.bio || user?.expertise || user?.qualifications || user?.linkedin_url || 
        user?.education_level || user?.interests || user?.goals) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {user?.bio && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Bio</p>
                <p className="text-sm">{user.bio}</p>
              </div>
            )}

            {user?.expertise && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <Briefcase className="h-4 w-4" />
                  Expertise
                </p>
                <div className="flex flex-wrap gap-1">
                  {user.expertise.split(",").map((exp, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {exp.trim()}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {user?.qualifications && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <Award className="h-4 w-4" />
                  Qualifications
                </p>
                <p className="text-sm">{user.qualifications}</p>
              </div>
            )}

            {user?.education_level && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <GraduationCap className="h-4 w-4" />
                  Education Level
                </p>
                <p className="text-sm">{user.education_level}</p>
              </div>
            )}

            {user?.interests && user.interests.length > 0 && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <Heart className="h-4 w-4" />
                  Interests
                </p>
                <div className="flex flex-wrap gap-1">
                  {user.interests.map((interest, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {user?.goals && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <Target className="h-4 w-4" />
                  Goals
                </p>
                <p className="text-sm">{user.goals}</p>
              </div>
            )}

            {user?.linkedin_url && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </p>
                <a
                  href={user.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline"
                >
                  View Profile
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Activity Summary</CardTitle>
        </CardHeader>
        <CardContent>
          {act && Object.keys(act).length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {act.coursesEnrolled !== undefined && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                  <BookOpen className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-2xl font-bold">{act.coursesEnrolled}</p>
                    <p className="text-sm text-muted-foreground">Courses Enrolled</p>
                    {act.coursesCompleted !== undefined && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {act.coursesCompleted} completed
                      </p>
                    )}
                  </div>
                </div>
              )}

              {act.coursesCreated !== undefined && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                  <BookOpen className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-2xl font-bold">{act.coursesCreated}</p>
                    <p className="text-sm text-muted-foreground">Courses Created</p>
                    {act.studentsEnrolled !== undefined && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {act.studentsEnrolled} students enrolled
                      </p>
                    )}
                  </div>
                </div>
              )}

              {act.quizAttempts !== undefined && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                  <ClipboardList className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-2xl font-bold">{act.quizAttempts}</p>
                    <p className="text-sm text-muted-foreground">Quiz Attempts</p>
                    {act.averageQuizScore !== undefined && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Avg score: {act.averageQuizScore.toFixed(1)}%
                      </p>
                    )}
                  </div>
                </div>
              )}

              {act.assignmentsSubmitted !== undefined && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                  <FileText className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-2xl font-bold">{act.assignmentsSubmitted}</p>
                    <p className="text-sm text-muted-foreground">Assignments Submitted</p>
                  </div>
                </div>
              )}

              {act.liveSessionsAttended !== undefined && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                  <Video className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-2xl font-bold">{act.liveSessionsAttended}</p>
                    <p className="text-sm text-muted-foreground">Live Sessions Attended</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8">
              <User className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No activity data available</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
