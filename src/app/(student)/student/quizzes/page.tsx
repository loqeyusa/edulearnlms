"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Clock, CheckCircle, Loader2, Trophy } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api/client";

interface Quiz {
  id: string;
  title: string;
  courseTitle: string;
  quizType: "PRACTICE" | "GRADED";
  timeLimitSeconds: number;
  maxAttempts: number;
  attemptsUsed: number;
  bestScore?: number;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
}

export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await api.get<{ quizzes: Quiz[] }>("/quizzes/my-quizzes");
        setQuizzes(response.data.quizzes || []);
      } catch (error) {
        console.error("Failed to fetch quizzes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min${mins !== 1 ? "s" : ""}`;
  };

  const getStatusBadge = (quiz: Quiz) => {
    if (quiz.status === "COMPLETED") {
      return <Badge className="bg-green-500">Completed</Badge>;
    }
    if (quiz.status === "IN_PROGRESS") {
      return <Badge className="bg-yellow-500">In Progress</Badge>;
    }
    return <Badge variant="secondary">Not Started</Badge>;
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
        <h1 className="text-2xl font-bold sm:text-3xl">My Quizzes</h1>
        <p className="text-muted-foreground">
          View and take quizzes from your enrolled courses
        </p>
      </div>

      {quizzes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No quizzes available</h3>
            <p className="text-muted-foreground text-center">
              Quizzes from your enrolled courses will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {quizzes.map((quiz) => (
            <Card key={quiz.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{quiz.title}</CardTitle>
                    <CardDescription>{quiz.courseTitle}</CardDescription>
                  </div>
                  {getStatusBadge(quiz)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatTime(quiz.timeLimitSeconds)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" />
                    <span>
                      {quiz.attemptsUsed}/{quiz.maxAttempts} attempts
                    </span>
                  </div>
                  {quiz.bestScore !== undefined && (
                    <div className="flex items-center gap-1">
                      <Trophy className="h-4 w-4" />
                      <span>Best: {quiz.bestScore}%</span>
                    </div>
                  )}
                  <Badge variant="outline">
                    {quiz.quizType === "GRADED" ? "Graded" : "Practice"}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Link href={`/student/quizzes/${quiz.id}`}>
                    <Button variant="outline" size="sm">
                      {quiz.status === "NOT_STARTED"
                        ? "Start Quiz"
                        : quiz.status === "IN_PROGRESS"
                        ? "Continue"
                        : "View Results"}
                    </Button>
                  </Link>
                  {quiz.status === "COMPLETED" && (
                    <Link href={`/student/quizzes/${quiz.id}/leaderboard`}>
                      <Button variant="ghost" size="sm">
                        Leaderboard
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
