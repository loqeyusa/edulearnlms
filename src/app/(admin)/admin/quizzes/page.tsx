"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  Loader2,
  RotateCcw,
  TrendingUp,
  Users,
  AlertTriangle,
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
import { adminApi } from "@/lib/api/admin";
import type { QuizStatistics } from "@/lib/api/admin";
import { toast } from "@/lib/toast";

export default function AdminQuizzesPage() {
  const [stats, setStats] = useState<QuizStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [resetLoading, setResetLoading] = useState(false);

  const [resetQuizId, setResetQuizId] = useState("");
  const [resetUserId, setResetUserId] = useState("");
  const [resetReason, setResetReason] = useState("");
  const [showResetForm, setShowResetForm] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminApi.getQuizStatistics();
        setStats(res.data);
      } catch (error) {
        console.error("Failed to fetch quiz stats:", error);
        toast.error("Failed to load quiz statistics");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleResetAttempts = async () => {
    if (!resetQuizId.trim() || !resetUserId.trim() || !resetReason.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setResetLoading(true);
    try {
      await adminApi.resetQuizAttempts({
        quizId: resetQuizId,
        userId: resetUserId,
        reason: resetReason,
      });
      toast.success("Quiz attempts reset successfully");
      setResetQuizId("");
      setResetUserId("");
      setResetReason("");
      setShowResetForm(false);
    } catch (error) {
      toast.error("Failed to reset quiz attempts");
    } finally {
      setResetLoading(false);
    }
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardList className="h-6 w-6" />
            Quiz Governance
          </h1>
          <p className="text-muted-foreground">Monitor quiz performance and manage attempts</p>
        </div>
        <Button
          variant={showResetForm ? "secondary" : "default"}
          onClick={() => setShowResetForm(!showResetForm)}
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          {showResetForm ? "Hide Reset Form" : "Reset Attempts"}
        </Button>
      </div>

      {showResetForm && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Reset Quiz Attempts
            </CardTitle>
            <CardDescription>
              Use this for emergency cases like technical issues during exams
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Quiz ID *</label>
                <Input
                  placeholder="Enter quiz ID"
                  value={resetQuizId}
                  onChange={(e) => setResetQuizId(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">User ID *</label>
                <Input
                  placeholder="Enter user ID"
                  value={resetUserId}
                  onChange={(e) => setResetUserId(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Reason *</label>
              <Input
                placeholder="e.g., Technical issue during exam"
                value={resetReason}
                onChange={(e) => setResetReason(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleResetAttempts}
                disabled={resetLoading}
                variant="destructive"
              >
                {resetLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Resetting...
                  </>
                ) : (
                  <>
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Reset Attempts
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={() => setShowResetForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalQuizzes || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Attempts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalAttempts || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Pass Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.averagePassRate?.toFixed(1) || 0}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pass Threshold</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.passThreshold || 60}%</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quiz Performance</CardTitle>
          <CardDescription>Individual quiz statistics</CardDescription>
        </CardHeader>
        <CardContent>
          {!stats || stats.quizzes.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No quiz data available</p>
          ) : (
            <div className="space-y-3">
              {stats.quizzes.map((quiz) => {
                const isLowPassRate = quiz.passRate < (stats.passThreshold || 60);
                return (
                  <div
                    key={quiz.quizId}
                    className={`flex items-center justify-between rounded-lg border p-4 ${
                      isLowPassRate
                        ? "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20"
                        : ""
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{quiz.title}</p>
                        {isLowPassRate && (
                          <Badge variant="outline" className="text-amber-600 border-amber-600">
                            Low Pass Rate
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Quiz ID: {quiz.quizId}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">{quiz.passRate.toFixed(1)}%</p>
                      <p className="text-sm text-muted-foreground">
                        {quiz.attempts} attempts
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
