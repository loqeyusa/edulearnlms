"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { quizzesApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Trophy, 
  Clock,
  ArrowLeft,
  TrendingUp
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AttemptAnswer {
  questionId: string;
  questionText: string;
  studentAnswer: string | string[];
  correctAnswer: string | string[];
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
}

interface AttemptResult {
  id: string;
  quizId: string;
  score: number;
  maxScore: number;
  completedAt: string;
  answers: AttemptAnswer[];
  timeTaken?: number;
}

export default function QuizResultsPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const attemptId = params.attemptId as string;
  const quizId = params.quizId as string;

  const [result, setResult] = useState<AttemptResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await quizzesApi.getAttempt(attemptId);
        const data = (response as any).data?.data || (response as any).data;
        
        // Transform the data to match our interface
        const attemptResult: AttemptResult = {
          id: data.id,
          quizId: data.quizId,
          score: data.score || 0,
          maxScore: data.maxScore || 0,
          completedAt: data.completedAt,
          answers: data.answers || [],
          timeTaken: data.timeTaken,
        };

        setResult(attemptResult);
      } catch (error: any) {
        console.error("Failed to fetch results:", error);
        toast({
          title: "Error",
          description: "Failed to load quiz results. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-muted-foreground">Results not found</p>
      </div>
    );
  }

  const percentage = result.maxScore > 0 
    ? Math.round((result.score / result.maxScore) * 100) 
    : 0;
  const passed = percentage >= 60; // Assuming 60% is passing
  const correctCount = result.answers?.filter(a => a.isCorrect).length || 0;
  const totalQuestions = result.answers?.length || 0;

  const formatAnswer = (answer: string | string[]) => {
    if (Array.isArray(answer)) {
      return answer.join(", ");
    }
    return answer;
  };

  const formatTime = (seconds?: number) => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/student/quizzes")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Quizzes
        </Button>
      </div>

      {/* Score Overview */}
      <Card className={passed ? "border-green-500" : "border-amber-500"}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Quiz Results</CardTitle>
              <CardDescription>
                Completed on {new Date(result.completedAt).toLocaleString()}
              </CardDescription>
            </div>
            <Badge 
              variant={passed ? "default" : "secondary"}
              className={passed ? "bg-green-500 text-white" : "bg-amber-500 text-white"}
            >
              {passed ? "Passed" : "Needs Improvement"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Score Display */}
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white mb-4">
              <div>
                <div className="text-4xl font-bold">{percentage}%</div>
                <div className="text-sm">Score</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-8 mt-6">
              <div className="text-center">
                <div className="text-2xl font-bold">{result.score}</div>
                <div className="text-sm text-muted-foreground">Points Earned</div>
              </div>
              <div className="text-2xl text-muted-foreground">/</div>
              <div className="text-center">
                <div className="text-2xl font-bold">{result.maxScore}</div>
                <div className="text-sm text-muted-foreground">Total Points</div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
              <div>
                <div className="text-2xl font-bold">{correctCount}</div>
                <div className="text-sm text-muted-foreground">Correct Answers</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <XCircle className="h-8 w-8 text-red-500" />
              <div>
                <div className="text-2xl font-bold">{totalQuestions - correctCount}</div>
                <div className="text-sm text-muted-foreground">Incorrect Answers</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <Clock className="h-8 w-8 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{formatTime(result.timeTaken)}</div>
                <div className="text-sm text-muted-foreground">Time Taken</div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Performance</span>
              <span className="font-medium">{percentage}%</span>
            </div>
            <Progress value={percentage} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Detailed Results */}
      {result.answers && result.answers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Question-by-Question Breakdown</CardTitle>
            <CardDescription>
              Review your answers and see the correct solutions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {result.answers.map((answer, index) => (
                <div
                  key={answer.questionId}
                  className={`p-4 rounded-lg border-2 ${
                    answer.isCorrect
                      ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/20"
                      : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/20"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {answer.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-1 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-1 flex-shrink-0" />
                    )}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-4">
                        <p className="font-medium">
                          {index + 1}. {answer.questionText}
                        </p>
                        <Badge variant="outline">
                          {answer.earnedPoints}/{answer.maxPoints} pts
                        </Badge>
                      </div>
                      
                      <div className="space-y-1 text-sm">
                        <div>
                          <span className="font-medium text-muted-foreground">Your Answer: </span>
                          <span className={answer.isCorrect ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"}>
                            {formatAnswer(answer.studentAnswer) || "(No answer)"}
                          </span>
                        </div>
                        
                        {!answer.isCorrect && (
                          <div>
                            <span className="font-medium text-muted-foreground">Correct Answer: </span>
                            <span className="text-green-700 dark:text-green-300 font-medium">
                              {formatAnswer(answer.correctAnswer)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Link href="/student/quizzes">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Return to Quizzes
          </Button>
        </Link>
        <Link href={`/student/quizzes/${quizId}/leaderboard`}>
          <Button>
            <Trophy className="h-4 w-4 mr-2" />
            View Leaderboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
