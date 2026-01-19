"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldAlert, Clock } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { toast } from "@/lib/toast";
import type { UserRole } from "@/types/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface RequireRoleProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallbackPath?: string;
}

export function RequireRole({
  children,
  allowedRoles,
  fallbackPath = "/dashboard",
}: RequireRoleProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading, user, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (user?.status === "SUSPENDED") {
      logout();
      toast.error("Account suspended", "Please contact support for assistance.");
      router.replace("/login");
    }
  }, [user, logout, router]);

  useEffect(() => {
    if (user?.status === "PENDING_PROFILE") {
      if (user.role === "STUDENT") {
        router.replace("/signup/complete-profile/student");
      } else if (user.role === "INSTRUCTOR") {
        router.replace("/signup/complete-profile/instructor");
      }
    }
  }, [user, router]);

  useEffect(() => {
    if (user?.status === "PENDING_ENROLLMENT" || 
        (user?.role === "INSTRUCTOR" && user?.enrollmentStatus === "PENDING")) {
      router.replace("/pending-approval");
    }
  }, [user, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  if (user.status === "SUSPENDED") {
    return null;
  }

  if (user.status === "PENDING_PROFILE") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user.status === "PENDING_ENROLLMENT" || 
      (user.role === "INSTRUCTOR" && user.enrollmentStatus === "PENDING")) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
              <Clock className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
            <CardTitle>Enrollment Pending</CardTitle>
            <CardDescription>
              Your instructor account is awaiting admin approval.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <p className="text-sm text-muted-foreground">
              An administrator will review your application and activate your account.
              You will be notified via email once approved.
            </p>
            <Button variant="outline" onClick={() => {
              logout();
              router.push("/login");
            }}>
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <ShieldAlert className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              You don&apos;t have permission to access this page.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => router.push(fallbackPath)}>
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
