"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Trophy,
  Loader2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { quizzesApi } from "@/lib/api";
import type { Quiz, QuizSubmissionResult } from "@/lib/api/quizzes";

export default function QuizResultsPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const quizId = params.quizId as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [result, setResult] = useState<QuizSubmissionResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const quizRes = await quizzesApi.getQuiz(quizId);
        setQuiz(quizRes.data);

        const dataParam = searchParams.get("data");
        if (dataParam) {
          const parsed = JSON.parse(decodeURIComponent(dataParam));
          setResult(parsed);
        }
      } catch (error) {
        console.error("Failed to fetch results:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [quizId, searchParams]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!result || !quiz) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <p className="text-muted-foreground">Results not found</p>
        <Button variant="link" onClick={() => router.push(`/student/quizzes/${quizId}`)}>
          Take the quiz
        </Button>
      </div>
    );
  }

  const percentage = result.totalPoints > 0 
    ? Math.round((result.earnedPoints / result.totalPoints) * 100)
    : 0;
  const isPassing = result.passed || percentage >= 70;
  const correctCount = result.results?.filter((r) => r.isCorrect).length || 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <Card
        className={`border-2 ${isPassing ? "border-green-500" : "border-amber-500"}`}
      >
        <CardHeader className="text-center">
          <div
            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
              isPassing ? "bg-green-100 dark:bg-green-900" : "bg-amber-100 dark:bg-amber-900"
            }`}
          >
            {isPassing ? (
              <Trophy className="h-8 w-8 text-green-600 dark:text-green-400" />
            ) : (
              <Trophy className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {isPassing ? "Congratulations!" : "Keep Practicing!"}
          </CardTitle>
          <CardDescription>
            You scored {result.earnedPoints} out of {result.totalPoints} points
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <p className="text-4xl font-bold">{percentage}%</p>
              <p className="text-sm text-muted-foreground">Score</p>
            </div>
            <div className="h-16 w-px bg-border" />
            <div className="text-center">
              <p className="text-4xl font-bold">
                {correctCount}/{quiz.questions.length}
              </p>
              <p className="text-sm text-muted-foreground">Correct</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center gap-4">
        <Link href={`/student/quizzes/${quizId}/leaderboard`}>
          <Button variant="outline">View Leaderboard</Button>
        </Link>
        <Button onClick={() => router.push(`/student/quizzes/${quizId}`)}>
          Try Again
        </Button>
      </div>

      {result.results && result.results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Answer Review</h2>

          {result.results.map((answer, idx) => {
            const question = quiz.questions.find(
              (q) => q.id === answer.questionId
            );
            if (!question) return null;

            return (
              <Card
                key={answer.questionId}
                className={
                  answer.isCorrect ? "border-green-200" : "border-red-200"
                }
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">
                      {idx + 1}. {question.questionText}
                    </CardTitle>
                    {answer.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 flex-shrink-0 text-red-600" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {!answer.isCorrect && (
                    <div>
                      <span className="text-muted-foreground">
                        Correct answer:{" "}
                      </span>
                      <span className="text-green-600">
                        {Array.isArray(answer.correctAnswer)
                          ? answer.correctAnswer.join(", ")
                          : answer.correctAnswer}
                      </span>
                    </div>
                  )}
                  <div className="text-muted-foreground">
                    Points: {answer.earnedPoints} / {question.points}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
