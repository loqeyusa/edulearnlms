"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Loader2,
  CheckCircle2,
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
import { quizzesApi } from "@/lib/api";
import type { Quiz, QuizAttempt, QuizSubmissionResult } from "@/lib/api/quizzes";
import { toast } from "@/lib/toast";

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.quizId as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await quizzesApi.getQuiz(quizId);
        setQuiz(res.data);
      } catch (error) {
        console.error("Failed to fetch quiz:", error);
        toast.error("Failed to load quiz");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  const handleSubmit = useCallback(async () => {
    if (!attempt || submittingRef.current) return;
    submittingRef.current = true;

    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(
        ([questionId, answer]) => ({
          questionId,
          answer,
        })
      );

      const result = await quizzesApi.submitAttempt(attempt.id, formattedAnswers);
      toast.success("Quiz submitted successfully!");
      
      const encodedResult = encodeURIComponent(JSON.stringify(result.data));
      router.push(`/student/quizzes/${quizId}/results?data=${encodedResult}`);
    } catch (error) {
      toast.error("Failed to submit quiz");
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [attempt, answers, quizId, router]);

  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          if (!submittingRef.current) {
            handleSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, handleSubmit]);

  const handleStartQuiz = async () => {
    setStarting(true);
    try {
      const res = await quizzesApi.startAttempt(quizId);
      setAttempt(res.data);

      if (quiz?.timeLimitSeconds && quiz.timeLimitSeconds > 0) {
        setTimeRemaining(quiz.timeLimitSeconds);
      }
    } catch (error) {
      toast.error("Failed to start quiz");
    } finally {
      setStarting(false);
    }
  };

  const handleAnswer = (questionId: string, answer: string | string[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <p className="text-muted-foreground">Quiz not found</p>
        <Button variant="link" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>{quiz.title}</CardTitle>
            {quiz.description && (
              <CardDescription>{quiz.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Questions</p>
                <p className="text-2xl font-bold">{quiz.questions?.length || 0}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Time Limit</p>
                <p className="text-2xl font-bold">
                  {quiz.timeLimitSeconds > 0
                    ? `${Math.floor(quiz.timeLimitSeconds / 60)} min`
                    : "Unlimited"}
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Type</p>
                <p className="text-2xl font-bold capitalize">
                  {quiz.quizType?.toLowerCase() || "quiz"}
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Max Attempts</p>
                <p className="text-2xl font-bold">
                  {quiz.maxAttempts > 0 ? quiz.maxAttempts : "Unlimited"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <div className="text-sm">
                <p className="font-medium text-amber-800 dark:text-amber-200">
                  Before you start
                </p>
                <p className="text-amber-700 dark:text-amber-300">
                  Once you start the quiz, the timer will begin and you must
                  complete it in one sitting.
                </p>
              </div>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleStartQuiz}
              disabled={starting}
            >
              {starting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : (
                "Start Quiz"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const isLastQuestion = currentQuestion === quiz.questions.length - 1;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{quiz.title}</h1>
          <p className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {quiz.questions.length}
          </p>
        </div>
        {timeRemaining !== null && (
          <div
            className={`flex items-center gap-2 rounded-lg px-4 py-2 ${
              timeRemaining < 60
                ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200"
                : "bg-muted"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span className="font-mono font-medium">
              {formatTime(timeRemaining)}
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {quiz.questions.map((q, idx) => (
          <button
            key={q.id}
            onClick={() => setCurrentQuestion(idx)}
            className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-medium transition-colors ${
              idx === currentQuestion
                ? "bg-primary text-primary-foreground"
                : answers[q.id]
                  ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                  : "bg-muted hover:bg-muted/80"
            }`}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {question.questionText}
          </CardTitle>
          <CardDescription>{question.points} points</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {question.options.map((option, idx) => {
            const isSelected =
              question.questionType === "MCQ"
                ? answers[question.id] === option
                : (answers[question.id] as string[] | undefined)?.includes(
                    option
                  );

            return (
              <button
                key={idx}
                onClick={() => {
                  if (question.questionType === "MCQ") {
                    handleAnswer(question.id, option);
                  } else {
                    const current = (answers[question.id] as string[]) || [];
                    if (current.includes(option)) {
                      handleAnswer(
                        question.id,
                        current.filter((o) => o !== option)
                      );
                    } else {
                      handleAnswer(question.id, [...current, option]);
                    }
                  }
                }}
                className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted/50"
                }`}
              >
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/30"
                  }`}
                >
                  {isSelected && <CheckCircle2 className="h-4 w-4" />}
                </div>
                <span>{option}</span>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestion((p) => p - 1)}
          disabled={currentQuestion === 0}
        >
          Previous
        </Button>

        <div className="text-sm text-muted-foreground">
          {answeredCount} of {quiz.questions.length} answered
        </div>

        {isLastQuestion ? (
          <Button
            onClick={handleSubmit}
            disabled={submitting || answeredCount < quiz.questions.length}
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Quiz"
            )}
          </Button>
        ) : (
          <Button onClick={() => setCurrentQuestion((p) => p + 1)}>Next</Button>
        )}
      </div>
    </div>
  );
}
