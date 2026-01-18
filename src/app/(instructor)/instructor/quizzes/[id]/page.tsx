"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Loader2,
  Eye,
  EyeOff,
  GripVertical,
  Trophy,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { instructorApi } from "@/lib/api/instructor";
import type { InstructorQuiz, QuizQuestion } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function QuizBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const quizId = params.id as string;
  const initialTab = searchParams.get("tab") || "questions";

  const [quiz, setQuiz] = useState<(InstructorQuiz & { questions: QuizQuestion[] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [leaderboard, setLeaderboard] = useState<Array<{
    rank: number;
    userId: string;
    fullName: string;
    score: number;
    completedAt: string;
  }>>([]);

  const [quizTitle, setQuizTitle] = useState("");
  const [quizDescription, setQuizDescription] = useState("");
  const [timeLimit, setTimeLimit] = useState(0);
  const [passThreshold, setPassThreshold] = useState(60);

  const [addingQuestion, setAddingQuestion] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    questionText: "",
    questionType: "MCQ" as "MCQ" | "MULTI_SELECT",
    options: ["", "", "", ""],
    correctAnswers: [] as string[],
    points: 10,
  });

  const fetchQuiz = useCallback(async () => {
    try {
      const res = await instructorApi.getQuiz(quizId);
      setQuiz(res.data);
      setQuizTitle(res.data.title);
      setQuizDescription(res.data.description || "");
      setTimeLimit((res.data.timeLimitSeconds || 0) / 60);
      setPassThreshold(res.data.passThreshold || 60);

      try {
        const leaderboardRes = await instructorApi.getQuizLeaderboard(quizId);
        setLeaderboard(leaderboardRes.data.leaderboard || []);
      } catch (e) {
        // Quiz might not have attempts yet
      }
    } catch (error) {
      console.error("Failed to fetch quiz:", error);
      toast.error("Failed to load quiz");
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    fetchQuiz();
  }, [fetchQuiz]);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await instructorApi.updateQuiz(quizId, {
        title: quizTitle,
        description: quizDescription,
        timeLimitSeconds: timeLimit * 60,
        passThreshold,
      });
      setQuiz((prev) =>
        prev
          ? {
              ...prev,
              title: quizTitle,
              description: quizDescription,
              timeLimitSeconds: timeLimit * 60,
              passThreshold,
            }
          : prev
      );
      toast.success("Quiz settings saved!");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!quiz) return;
    setPublishing(true);
    try {
      await instructorApi.updateQuiz(quizId, { isPublished: !quiz.isPublished });
      setQuiz((prev) => (prev ? { ...prev, isPublished: !prev.isPublished } : prev));
      toast.success(quiz.isPublished ? "Quiz unpublished" : "Quiz published!");
    } catch (error) {
      toast.error("Failed to update quiz status");
    } finally {
      setPublishing(false);
    }
  };

  const handleAddQuestion = async () => {
    if (!newQuestion.questionText.trim()) {
      toast.error("Please enter a question");
      return;
    }

    const validOptions = newQuestion.options.filter((o) => o.trim());
    if (validOptions.length < 2) {
      toast.error("Please add at least 2 options");
      return;
    }

    if (newQuestion.correctAnswers.length === 0) {
      toast.error("Please select at least one correct answer");
      return;
    }

    try {
      const correctAnswer = newQuestion.questionType === "MCQ"
        ? newQuestion.correctAnswers[0]
        : newQuestion.correctAnswers;

      const res = await instructorApi.addQuestion(quizId, {
        questionText: newQuestion.questionText,
        questionType: newQuestion.questionType,
        options: validOptions,
        correctAnswer,
        points: newQuestion.points,
        orderIndex: (quiz?.questions.length || 0) + 1,
      });

      setQuiz((prev) =>
        prev ? { ...prev, questions: [...prev.questions, res.data] } : prev
      );
      setNewQuestion({
        questionText: "",
        questionType: "MCQ",
        options: ["", "", "", ""],
        correctAnswers: [],
        points: 10,
      });
      setAddingQuestion(false);
      toast.success("Question added!");
    } catch (error) {
      toast.error("Failed to add question");
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    try {
      await instructorApi.deleteQuestion(quizId, questionId);
      setQuiz((prev) =>
        prev
          ? { ...prev, questions: prev.questions.filter((q) => q.id !== questionId) }
          : prev
      );
      toast.success("Question deleted");
    } catch (error) {
      toast.error("Failed to delete question");
    }
  };

  const toggleCorrectAnswer = (option: string) => {
    if (newQuestion.questionType === "MCQ") {
      setNewQuestion({ ...newQuestion, correctAnswers: [option] });
    } else {
      const current = newQuestion.correctAnswers;
      if (current.includes(option)) {
        setNewQuestion({
          ...newQuestion,
          correctAnswers: current.filter((a) => a !== option),
        });
      } else {
        setNewQuestion({
          ...newQuestion,
          correctAnswers: [...current, option],
        });
      }
    }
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/instructor/quizzes")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex items-center gap-2">
          <Badge
            className={quiz.isPublished ? "bg-green-500 text-white" : ""}
            variant={quiz.isPublished ? "default" : "secondary"}
          >
            {quiz.isPublished ? "Published" : "Draft"}
          </Badge>
          <Button onClick={handlePublish} disabled={publishing}>
            {publishing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : quiz.isPublished ? (
              <EyeOff className="mr-2 h-4 w-4" />
            ) : (
              <Eye className="mr-2 h-4 w-4" />
            )}
            {quiz.isPublished ? "Unpublish" : "Publish"}
          </Button>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold">{quiz.title}</h1>
        {quiz.description && (
          <p className="text-muted-foreground">{quiz.description}</p>
        )}
      </div>

      <Tabs defaultValue={initialTab}>
        <TabsList>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <p className="text-muted-foreground">
              {quiz.questions.length} questions
            </p>
            <Button onClick={() => setAddingQuestion(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Question
            </Button>
          </div>

          {addingQuestion && (
            <Card>
              <CardHeader>
                <CardTitle>New Question</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Enter your question"
                  value={newQuestion.questionText}
                  onChange={(e) =>
                    setNewQuestion({ ...newQuestion, questionText: e.target.value })
                  }
                />

                <div className="flex gap-4">
                  <select
                    className="rounded-md border p-2"
                    value={newQuestion.questionType}
                    onChange={(e) =>
                      setNewQuestion({
                        ...newQuestion,
                        questionType: e.target.value as "MCQ" | "MULTI_SELECT",
                        correctAnswers: [],
                      })
                    }
                  >
                    <option value="MCQ">Single Choice</option>
                    <option value="MULTI_SELECT">Multiple Choice</option>
                  </select>
                  <Input
                    type="number"
                    placeholder="Points"
                    value={newQuestion.points}
                    onChange={(e) =>
                      setNewQuestion({
                        ...newQuestion,
                        points: parseInt(e.target.value) || 10,
                      })
                    }
                    className="w-24"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    Options {newQuestion.questionType === "MULTI_SELECT" && "(select all correct answers)"}
                  </p>
                  {newQuestion.options.map((option, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type={newQuestion.questionType === "MCQ" ? "radio" : "checkbox"}
                        name="correctAnswer"
                        checked={newQuestion.correctAnswers.includes(option) && option !== ""}
                        onChange={() => option.trim() && toggleCorrectAnswer(option)}
                        disabled={!option.trim()}
                      />
                      <Input
                        placeholder={`Option ${idx + 1}`}
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...newQuestion.options];
                          const oldValue = newOptions[idx];
                          newOptions[idx] = e.target.value;
                          setNewQuestion({
                            ...newQuestion,
                            options: newOptions,
                            correctAnswers: newQuestion.correctAnswers.map((a) =>
                              a === oldValue ? e.target.value : a
                            ),
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleAddQuestion}>Add Question</Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAddingQuestion(false);
                      setNewQuestion({
                        questionText: "",
                        questionType: "MCQ",
                        options: ["", "", "", ""],
                        correctAnswers: [],
                        points: 10,
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {quiz.questions.length === 0 && !addingQuestion ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground">No questions yet</p>
                <Button
                  variant="link"
                  onClick={() => setAddingQuestion(true)}
                  className="mt-2"
                >
                  Add your first question
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {quiz.questions.map((question, idx) => (
                <Card key={question.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <GripVertical className="h-5 w-5 text-muted-foreground mt-1 cursor-move" />
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <p className="font-medium">
                            {idx + 1}. {question.questionText}
                          </p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{question.points} pts</Badge>
                            <Badge variant="secondary" className="text-xs">
                              {question.questionType === "MCQ" ? "Single" : "Multi"}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteQuestion(question.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        <div className="mt-2 space-y-1">
                          {question.options.map((option, optIdx) => {
                            const isCorrect = Array.isArray(question.correctAnswer)
                              ? question.correctAnswer.includes(option)
                              : option === question.correctAnswer;
                            return (
                              <div
                                key={optIdx}
                                className={`text-sm px-2 py-1 rounded ${
                                  isCorrect
                                    ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {option}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="settings" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Quiz Settings</CardTitle>
              <CardDescription>Configure quiz behavior</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Input
                  value={quizDescription}
                  onChange={(e) => setQuizDescription(e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Time Limit (minutes)</label>
                  <Input
                    type="number"
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Pass Threshold (%)</label>
                  <Input
                    type="number"
                    value={passThreshold}
                    onChange={(e) => setPassThreshold(parseInt(e.target.value) || 60)}
                  />
                </div>
              </div>
              <Button onClick={handleSaveSettings} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Settings
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaderboard" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Leaderboard
              </CardTitle>
              <CardDescription>Top performers on this quiz</CardDescription>
            </CardHeader>
            <CardContent>
              {leaderboard.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No attempts yet
                </p>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.userId}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                            entry.rank === 1
                              ? "bg-yellow-100 text-yellow-800"
                              : entry.rank === 2
                                ? "bg-gray-100 text-gray-800"
                                : entry.rank === 3
                                  ? "bg-orange-100 text-orange-800"
                                  : "bg-muted"
                          }`}
                        >
                          {entry.rank}
                        </span>
                        <span className="font-medium">{entry.fullName}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{entry.score}%</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(entry.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
