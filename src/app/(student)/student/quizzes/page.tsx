"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ClipboardList, Clock, CheckCircle, Loader2, Trophy, Grid3x3, List, AlertCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { quizzesApi, enrollmentApi } from "@/lib/api";
import { QuizInstructionsModal } from "@/components/quiz/quiz-instructions-modal";
import { useToast } from "@/hooks/use-toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface Quiz {
  id: string;
  title: string;
  courseId?: string;
  courseTitle: string;
  quizType: "PRACTICE" | "GRADED" | "NORMAL" | "LEADERBOARD";
  timeLimitSeconds: number;
  maxAttempts: number;
  attemptsUsed: number;
  bestScore?: number;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  description?: string;
  lastAttemptId?: string;
}

type ViewMode = "grid" | "list";

export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await quizzesApi.getMyQuizzes();
        // Handle wrapped response: response.data.data.quizzes or response.data.quizzes
        const quizList = (response as any).data?.data?.quizzes || (response as any).data?.quizzes || [];
        console.log('Quizzes fetched:', quizList);
        setQuizzes(quizList);
      } catch (error) {
        console.error("Failed to fetch quizzes:", error);
        toast({
          title: "Error",
          description: "Failed to load quizzes. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleQuizClick = async (quiz: Quiz) => {
    // Check if user has reached max attempts
    if (quiz.attemptsUsed >= quiz.maxAttempts) {
      toast({
        title: "Maximum Attempts Reached",
        description: `You have used all ${quiz.maxAttempts} attempts for this quiz.`,
        variant: "destructive",
      });
      return;
    }

    // Check enrollment if courseId exists
    if (quiz.courseId) {
      const isEnrolled = await enrollmentApi.checkEnrollment(quiz.courseId);
      
      if (!isEnrolled) {
        const courseTitle = await enrollmentApi.getCourseTitle(quiz.courseId);
        toast({
          title: "Enrollment Required",
          description: `You must enroll in ${courseTitle} first to take this quiz.`,
          variant: "destructive",
        });
        return;
      }
    }

    // Show instructions modal
    setSelectedQuiz(quiz);
    setShowInstructions(true);
  };

  const handleBeginQuiz = () => {
    if (selectedQuiz) {
      setShowInstructions(false);
      router.push(`/student/quizzes/${selectedQuiz.id}/attempt`);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min${mins !== 1 ? "s" : ""}`;
  };

  const getStatusBadge = (quiz: Quiz) => {
    if (quiz.attemptsUsed >= quiz.maxAttempts) {
      return <Badge variant="destructive">Max Attempts Reached</Badge>;
    }
    if (quiz.status === "COMPLETED") {
      return <Badge className="bg-green-500">Completed</Badge>;
    }
    if (quiz.status === "IN_PROGRESS") {
      return <Badge className="bg-yellow-500">In Progress</Badge>;
    }
    return <Badge variant="secondary">Not Started</Badge>;
  };

  const renderQuizCard = (quiz: Quiz) => {
    const isMaxedOut = quiz.attemptsUsed >= quiz.maxAttempts;
    
    return (
      <Card key={quiz.id} className={isMaxedOut ? "opacity-60" : ""}>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg flex items-center gap-2">
                {quiz.title}
                {quiz.status === "COMPLETED" && (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                )}
              </CardTitle>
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
                <Trophy className="h-4 w-4 text-yellow-500" />
                <span>Best: {Math.round(quiz.bestScore)}%</span>
              </div>
            )}
            <Badge variant="outline">
              {quiz.quizType === "GRADED" ? "Graded" : 
               quiz.quizType === "LEADERBOARD" ? "Leaderboard" : 
               quiz.quizType === "PRACTICE" ? "Practice" : "Normal"}
            </Badge>
          </div>
          <div className="flex gap-2">
            {!isMaxedOut ? (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleQuizClick(quiz)}
              >
                {quiz.status === "NOT_STARTED"
                  ? "Start Quiz"
                  : quiz.status === "IN_PROGRESS"
                    ? "Continue"
                    : "Retake Quiz"}
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                No Attempts Left
              </Button>
            )}
            {quiz.status === "COMPLETED" && quiz.quizType === "LEADERBOARD" && (
              <Link href={`/student/quizzes/${quiz.id}/leaderboard`}>
                <Button variant="ghost" size="sm">
                  Leaderboard
                </Button>
              </Link>
            )}
            {quiz.status === "COMPLETED" && quiz.quizType !== "LEADERBOARD" && quiz.lastAttemptId && (
              <Link href={`/student/quizzes/${quiz.id}/results/${quiz.lastAttemptId}`}>
                <Button variant="ghost" size="sm">
                  View Results
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    );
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
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">My Quizzes</h1>
          <p className="text-muted-foreground">
            View and take quizzes from your enrolled courses
          </p>
        </div>
        {quizzes.length > 0 && (
          <ToggleGroup type="single" value={viewMode} onValueChange={(value) => value && setViewMode(value as ViewMode)}>
            <ToggleGroupItem value="grid" aria-label="Grid view">
              <Grid3x3 className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <List className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        )}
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
        <div className={viewMode === "grid" ? "grid gap-4 md:grid-cols-2" : "grid gap-4"}>
          {quizzes.map((quiz) => renderQuizCard(quiz))}
        </div>
      )}

      {selectedQuiz && (
        <QuizInstructionsModal
          open={showInstructions}
          onOpenChange={setShowInstructions}
          quiz={selectedQuiz}
          onBeginQuiz={handleBeginQuiz}
        />
      )}
    </div>
  );
}
