"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle, FileQuestion, RefreshCcw } from "lucide-react";

interface QuizInstructionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quiz: {
    title: string;
    quizType: "PRACTICE" | "GRADED";
    timeLimitSeconds: number;
    maxAttempts: number;
    attemptsUsed: number;
    description?: string;
    questionCount?: number;
  };
  onBeginQuiz: () => void;
}

export function QuizInstructionsModal({
  open,
  onOpenChange,
  quiz,
  onBeginQuiz,
}: QuizInstructionsModalProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} minute${mins !== 1 ? "s" : ""}${secs > 0 ? ` ${secs} seconds` : ""}`;
  };

  const attemptsRemaining = quiz.maxAttempts - quiz.attemptsUsed;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileQuestion className="h-5 w-5" />
            {quiz.title}
          </DialogTitle>
          <DialogDescription>
            Please read the instructions carefully before starting the quiz.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Quiz Type */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Type:</span>
            <Badge variant={quiz.quizType === "GRADED" ? "default" : "secondary"}>
              {quiz.quizType === "GRADED" ? "Graded Quiz" : "Practice Quiz"}
            </Badge>
          </div>

          {/* Time Limit */}
          <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Time Limit: {formatTime(quiz.timeLimitSeconds)}
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                The timer will start when you begin the quiz and count down to zero.
              </p>
            </div>
          </div>

          {/* Auto-Submit Warning */}
          <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                Auto-Submit Warning
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                When the timer reaches zero, your quiz will be automatically submitted with your current answers. 
                You&apos;ll receive a warning 10 seconds before auto-submit.
              </p>
            </div>
          </div>

          {/* Question Count */}
          {quiz.questionCount !== undefined && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Questions:</span>
              <span className="text-sm text-muted-foreground">{quiz.questionCount}</span>
            </div>
          )}

          {/* Attempts */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
            <RefreshCcw className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            <div className="flex-1">
              <p className="text-sm font-medium">
                Attempts: {quiz.attemptsUsed}/{quiz.maxAttempts}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {attemptsRemaining === 1
                  ? "This is your last attempt"
                  : `You have ${attemptsRemaining} attempt${attemptsRemaining !== 1 ? "s" : ""} remaining`}
              </p>
            </div>
          </div>

          {/* Additional Instructions */}
          {quiz.description && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-1">Instructions:</p>
              <p className="text-sm text-muted-foreground">{quiz.description}</p>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onBeginQuiz}>
            Begin Quiz
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
