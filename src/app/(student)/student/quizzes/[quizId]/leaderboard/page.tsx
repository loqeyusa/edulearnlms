"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Trophy, Medal, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { quizzesApi } from "@/lib/api";
import type { Quiz, LeaderboardEntry } from "@/lib/api/quizzes";
import { useAuth } from "@/contexts/auth-context";

export default function QuizLeaderboardPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const quizId = params.quizId as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quizRes, leaderboardRes] = await Promise.all([
          quizzesApi.getQuiz(quizId),
          quizzesApi.getLeaderboard(quizId),
        ]);

        const quizData = (quizRes as any).data?.data?.quiz || (quizRes as any).data?.quiz || (quizRes as any).data;
        const leaderboardData = (leaderboardRes as any).data?.data?.leaderboard || (leaderboardRes as any).data?.leaderboard || [];

        setQuiz(quizData);
        setLeaderboard(leaderboardData);
      } catch (error: any) {
        console.error("Failed to fetch leaderboard:", error);
        // If leaderboard is not available for this quiz type, just show the error
        if (error.response?.status === 400) {
          // Quiz doesn't have a leaderboard - just load quiz data
          try {
            const quizRes = await quizzesApi.getQuiz(quizId);
            const quizData = (quizRes as any).data?.data?.quiz || (quizRes as any).data?.quiz || (quizRes as any).data;
            setQuiz(quizData);
          } catch {
            // Ignore
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-600" />;
      default:
        return (
          <span className="flex h-5 w-5 items-center justify-center text-sm font-medium text-muted-foreground">
            {rank}
          </span>
        );
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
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
    <div className="mx-auto max-w-2xl space-y-6">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Leaderboard
          </CardTitle>
          <CardDescription>{quiz?.title}</CardDescription>
        </CardHeader>
        <CardContent>
          {leaderboard.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No scores yet. Be the first to complete this quiz!
            </p>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((entry) => {
                const isCurrentUser = entry.userId === user?.id;

                return (
                  <div
                    key={`${entry.userId}-${entry.rank}`}
                    className={`flex items-center gap-4 rounded-lg border p-4 ${
                      isCurrentUser
                        ? "border-primary bg-primary/5"
                        : entry.rank <= 3
                          ? "bg-muted/50"
                          : ""
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center">
                      {getRankIcon(entry.rank)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {entry.fullName}
                        {isCurrentUser && (
                          <span className="ml-2 text-xs text-primary">
                            (You)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(entry.completedAt)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold">{entry.score}</p>
                      <p className="text-xs text-muted-foreground">points</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button onClick={() => router.push(`/student/quizzes/${quizId}`)}>
          Take Quiz Again
        </Button>
      </div>
    </div>
  );
}
