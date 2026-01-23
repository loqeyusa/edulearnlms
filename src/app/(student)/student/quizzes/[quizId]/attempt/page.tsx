"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { quizzesApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Clock, AlertTriangle, ChevronLeft, ChevronRight, Send } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface QuizQuestion {
  id: string;
  questionText: string;
  questionType: "MCQ" | "MULTI_SELECT" | "TRUE_FALSE" | "SHORT_ANSWER";
  options?: string[];
  points: number;
  orderIndex: number;
}

interface Quiz {
  id: string;
  title: string;
  description?: string;
  quizType: "PRACTICE" | "GRADED";
  timeLimitSeconds: number;
  maxAttempts: number;
}

interface QuizAttempt {
  id: string;
  quizId: string;
  startedAt: string;
}

export default function QuizAttemptPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const quizId = params.quizId as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAutoSubmitWarning, setShowAutoSubmitWarning] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const submittingRef = useRef(false);

  // Load quiz and start attempt
  useEffect(() => {
    const loadQuizAndStartAttempt = async () => {
      try {
        // Fetch quiz details
        const quizResponse = await quizzesApi.getQuiz(quizId);
        const quizData = (quizResponse as any).data?.data?.quiz || (quizResponse as any).data?.quiz || (quizResponse as any).data;
        const questionsData = (quizResponse as any).data?.data?.questions || (quizResponse as any).data?.questions || [];
        
        setQuiz(quizData);
        setQuestions(questionsData.sort((a: QuizQuestion, b: QuizQuestion) => a.orderIndex - b.orderIndex));

        // Start attempt (backend will check max attempts)
        const attemptResponse = await quizzesApi.startAttempt(quizId);
        const attemptData = (attemptResponse as any).data?.data || (attemptResponse as any).data;
        setAttempt(attemptData);

        // Calculate time remaining
        const startTime = new Date(attemptData.startedAt).getTime();
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        const remaining = Math.max(0, quizData.timeLimitSeconds - elapsed);
        setTimeRemaining(remaining);
      } catch (error: any) {
        console.error("Failed to load quiz:", error);
        const errorMessage = error.response?.data?.message || "Failed to load quiz. Please try again.";
        const isMaxAttemptsError = errorMessage.includes("Maximum attempts") || errorMessage.includes("max attempts");
        
        toast({
          title: isMaxAttemptsError ? "Maximum Attempts Reached" : "Error",
          description: errorMessage,
          variant: "destructive",
        });
        router.push("/student/quizzes");
      } finally {
        setLoading(false);
      }
    };

    loadQuizAndStartAttempt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining <= 0) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        const newTime = prev - 1;
        
        // Show warning at 10 seconds
        if (newTime === 10) {
          setShowAutoSubmitWarning(true);
        }

        // Auto-submit at 0
        if (newTime <= 0) {
          if (!submittingRef.current && attempt) {
            submittingRef.current = true;
            toast({
              title: "Time's Up!",
              description: "Auto-submitting your quiz...",
            });
            submitQuiz();
          }
          return 0;
        }

        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRemaining, attempt]);



  const submitQuiz = async () => {
    if (!attempt) return;

    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer,
      }));

      const response = await quizzesApi.submitAttempt(attempt.id, formattedAnswers);
      const result = (response as any).data?.data || (response as any).data;

      toast({
        title: "Quiz Submitted!",
        description: "Your answers have been recorded.",
      });

      // Navigate to results page
      router.push(`/student/quizzes/${quizId}/results/${attempt.id}`);
    } catch (error: any) {
      console.error("Failed to submit quiz:", error);
      toast({
        title: "Submission Failed",
        description: error.response?.data?.message || "Failed to submit quiz. Please try again.",
        variant: "destructive",
      });
      setSubmitting(false);
    }
  };

  const handleAnswerChange = (questionId: string, answer: string | string[]) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleSubmit = () => {
    setShowSubmitConfirm(true);
  };

  const confirmSubmit = async () => {
    setShowSubmitConfirm(false);
    if (!submittingRef.current) {
      submittingRef.current = true;
      setSubmitting(true);
      await submitQuiz();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const renderQuestion = (question: QuizQuestion) => {
    const currentAnswer = answers[question.id];

    switch (question.questionType) {
      case "MCQ":
      case "TRUE_FALSE":
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-md">
              <Badge variant="outline" className="text-xs">
                Single Answer
              </Badge>
              <span className="text-sm text-muted-foreground">
                Choose one option
              </span>
            </div>
            <RadioGroup
              value={currentAnswer as string || ""}
              onValueChange={(value) => handleAnswerChange(question.id, value)}
            >
              {(question.options || []).map((option, index) => (
                <div key={index} className="flex items-center space-x-2 py-2">
                  <RadioGroupItem value={option} id={`${question.id}-${index}`} />
                  <Label htmlFor={`${question.id}-${index}`} className="cursor-pointer flex-1">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        );

      case "MULTI_SELECT":
        const selectedOptions = (currentAnswer as string[]) || [];
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md">
              <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200">
                Multiple Answers
              </Badge>
              <span className="text-sm text-blue-700 dark:text-blue-300">
                Select all that apply
              </span>
            </div>
            {(question.options || []).map((option, index) => (
              <div key={index} className="flex items-center space-x-2 py-2">
                <Checkbox
                  id={`${question.id}-${index}`}
                  checked={selectedOptions.includes(option)}
                  onCheckedChange={(checked) => {
                    const newSelection = checked
                      ? [...selectedOptions, option]
                      : selectedOptions.filter((o) => o !== option);
                    handleAnswerChange(question.id, newSelection);
                  }}
                />
                <Label htmlFor={`${question.id}-${index}`} className="cursor-pointer flex-1">
                  {option}
                </Label>
              </div>
            ))}
          </div>
        );

      case "SHORT_ANSWER":
        return (
          <Textarea
            value={currentAnswer as string || ""}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            placeholder="Type your answer here..."
            className="min-h-[100px]"
          />
        );

      default:
        return <p className="text-muted-foreground">Unsupported question type</p>;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!quiz || !questions.length) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-muted-foreground">Quiz not found</p>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with Timer */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{quiz.title}</h1>
          <p className="text-muted-foreground">
            Question {currentQuestionIndex + 1} of {questions.length}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant={quiz.quizType === "GRADED" ? "default" : "secondary"}>
            {quiz.quizType}
          </Badge>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            timeRemaining <= 60 ? "bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-400" : 
            timeRemaining <= 300 ? "bg-yellow-100 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400" :
            "bg-blue-100 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400"
          }`}>
            <Clock className="h-5 w-5" />
            <span className="font-mono text-lg font-bold">{formatTime(timeRemaining)}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <Progress value={progress} className="h-2" />
        <p className="text-sm text-muted-foreground text-right">
          {answeredCount} of {questions.length} questions answered
        </p>
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg">
                Question {currentQuestionIndex + 1}
              </CardTitle>
              <CardDescription className="mt-2 text-base">
                {currentQuestion.questionText}
              </CardDescription>
            </div>
            <Badge variant="outline">{currentQuestion.points} pts</Badge>
          </div>
        </CardHeader>
        <CardContent>{renderQuestion(currentQuestion)}</CardContent>
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
            disabled={isFirstQuestion}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <div className="flex gap-2">
            {!isLastQuestion ? (
              <Button onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Quiz
                  </>
                )}
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>

      {/* Quick Navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Question Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, index) => (
              <Button
                key={q.id}
                variant={currentQuestionIndex === index ? "default" : answers[q.id] ? "secondary" : "outline"}
                size="sm"
                onClick={() => setCurrentQuestionIndex(index)}
                className="w-10 h-10"
              >
                {index + 1}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Auto-Submit Warning */}
      <AlertDialog open={showAutoSubmitWarning} onOpenChange={setShowAutoSubmitWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Time Running Out!
            </AlertDialogTitle>
            <AlertDialogDescription>
              You have less than 10 seconds remaining. The quiz will be automatically submitted when the timer reaches zero.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowAutoSubmitWarning(false)}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Submit Confirmation */}
      <AlertDialog open={showSubmitConfirm} onOpenChange={setShowSubmitConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Quiz?</AlertDialogTitle>
            <AlertDialogDescription>
              You have answered {answeredCount} of {questions.length} questions. 
              {answeredCount < questions.length && (
                <span className="block mt-2 text-amber-600 dark:text-amber-400">
                  Warning: {questions.length - answeredCount} question(s) are unanswered and will be marked as incorrect.
                </span>
              )}
              <span className="block mt-2">
                Are you sure you want to submit your quiz? This action cannot be undone.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Review Answers</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSubmit}>
              Yes, Submit Quiz
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
