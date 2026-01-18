"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  FileText,
  ClipboardList,
  Loader2,
  History,
  Copy,
  Check,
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { instructorApi } from "@/lib/api/instructor";
import type {
  AIGenerationResponse,
  AIQuizGenerationResponse,
  AIUsageResponse,
  InstructorCourse,
} from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function InstructorAIToolsPage() {
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [usage, setUsage] = useState<AIUsageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [activeTab, setActiveTab] = useState<"notes" | "quiz">("notes");

  const [notesTopic, setNotesTopic] = useState("");
  const [notesContext, setNotesContext] = useState("");
  const [notesDifficulty, setNotesDifficulty] = useState<"BEGINNER" | "INTERMEDIATE" | "ADVANCED">("INTERMEDIATE");
  const [notesResult, setNotesResult] = useState<AIGenerationResponse | null>(null);

  const [quizTopic, setQuizTopic] = useState("");
  const [quizContext, setQuizContext] = useState("");
  const [quizDifficulty, setQuizDifficulty] = useState<"BEGINNER" | "INTERMEDIATE" | "ADVANCED">("INTERMEDIATE");
  const [quizQuestionCount, setQuizQuestionCount] = useState(5);
  const [quizResult, setQuizResult] = useState<AIQuizGenerationResponse | null>(null);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, usageRes] = await Promise.all([
          instructorApi.getMyCourses(),
          instructorApi.getAIUsage().catch(() => ({ data: null })),
        ]);
        setCourses(coursesRes.data.courses || []);
        setUsage(usageRes.data);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleGenerateNotes = async () => {
    if (!notesTopic.trim()) {
      toast.error("Please enter a topic");
      return;
    }

    setGenerating(true);
    setNotesResult(null);
    try {
      const res = await instructorApi.generateNotes({
        topic: notesTopic,
        context: notesContext || undefined,
        difficulty: notesDifficulty,
      });
      setNotesResult(res.data);
      toast.success("Notes generated!");

      const usageRes = await instructorApi.getAIUsage().catch(() => ({ data: null }));
      setUsage(usageRes.data);
    } catch (error) {
      toast.error("Failed to generate notes");
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!quizTopic.trim()) {
      toast.error("Please enter a topic");
      return;
    }

    setGenerating(true);
    setQuizResult(null);
    try {
      const res = await instructorApi.generateQuiz({
        topic: quizTopic,
        context: quizContext || undefined,
        difficulty: quizDifficulty,
        questionCount: quizQuestionCount,
      });
      setQuizResult(res.data);
      toast.success("Quiz generated!");

      const usageRes = await instructorApi.getAIUsage().catch(() => ({ data: null }));
      setUsage(usageRes.data);
    } catch (error) {
      toast.error("Failed to generate quiz");
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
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
            <Sparkles className="h-6 w-6 text-primary" />
            AI Tools
          </h1>
          <p className="text-muted-foreground">
            Generate course content with AI assistance
          </p>
        </div>
        <Link href="/instructor/ai/history">
          <Button variant="outline">
            <History className="mr-2 h-4 w-4" />
            View History
          </Button>
        </Link>
      </div>

      {usage && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Token Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div>
                <p className="text-2xl font-bold">{usage.totalTokensUsed.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total tokens used</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{usage.totalGenerations}</p>
                <p className="text-xs text-muted-foreground">Total generations</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{usage.breakdown.notes.count}</p>
                <p className="text-xs text-muted-foreground">Notes generated</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{usage.breakdown.quiz.count}</p>
                <p className="text-xs text-muted-foreground">Quizzes generated</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20">
        <CardContent className="flex items-start gap-3 pt-4">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-500 mt-0.5" />
          <div>
            <p className="font-medium text-amber-800 dark:text-amber-400">
              Preview Only - No Auto-Publish
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-500">
              Generated content is for preview only. Review carefully before manually adding to your course.
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "notes" | "quiz")}>
        <TabsList>
          <TabsTrigger value="notes">
            <FileText className="mr-2 h-4 w-4" />
            Generate Notes
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <ClipboardList className="mr-2 h-4 w-4" />
            Generate Quiz
          </TabsTrigger>
        </TabsList>

        <TabsContent value="notes" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate Study Notes</CardTitle>
              <CardDescription>
                Create comprehensive notes on any topic
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Topic *</label>
                <Input
                  placeholder="e.g., TypeScript Generics"
                  value={notesTopic}
                  onChange={(e) => setNotesTopic(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Context (optional)</label>
                <Input
                  placeholder="e.g., For intermediate developers"
                  value={notesContext}
                  onChange={(e) => setNotesContext(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Difficulty</label>
                <select
                  className="w-full rounded-md border p-2"
                  value={notesDifficulty}
                  onChange={(e) => setNotesDifficulty(e.target.value as typeof notesDifficulty)}
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>
              <Button onClick={handleGenerateNotes} disabled={generating}>
                {generating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Notes
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {notesResult && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{notesResult.notes.title}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{notesResult.tokensUsed} tokens</Badge>
                      <Badge variant="outline">{notesResult.model}</Badge>
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(JSON.stringify(notesResult.notes, null, 2))}
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Summary</h4>
                  <p className="text-muted-foreground">{notesResult.notes.summary}</p>
                </div>

                {notesResult.notes.sections.map((section, idx) => (
                  <div key={idx} className="border-t pt-4">
                    <h4 className="font-medium mb-2">{section.heading}</h4>
                    <p className="text-muted-foreground mb-2">{section.content}</p>
                    {section.keyPoints.length > 0 && (
                      <ul className="list-disc list-inside text-sm text-muted-foreground">
                        {section.keyPoints.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}

                {notesResult.notes.keyTerms.length > 0 && (
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-2">Key Terms</h4>
                    <div className="space-y-2">
                      {notesResult.notes.keyTerms.map((term, idx) => (
                        <div key={idx}>
                          <span className="font-medium">{term.term}:</span>{" "}
                          <span className="text-muted-foreground">{term.definition}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="quiz" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate Quiz Questions</CardTitle>
              <CardDescription>
                Create quiz questions on any topic
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Topic *</label>
                <Input
                  placeholder="e.g., JavaScript Promises"
                  value={quizTopic}
                  onChange={(e) => setQuizTopic(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Context (optional)</label>
                <Input
                  placeholder="e.g., Focus on async/await patterns"
                  value={quizContext}
                  onChange={(e) => setQuizContext(e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Difficulty</label>
                  <select
                    className="w-full rounded-md border p-2"
                    value={quizDifficulty}
                    onChange={(e) => setQuizDifficulty(e.target.value as typeof quizDifficulty)}
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Number of Questions</label>
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={quizQuestionCount}
                    onChange={(e) => setQuizQuestionCount(parseInt(e.target.value) || 5)}
                  />
                </div>
              </div>
              <Button onClick={handleGenerateQuiz} disabled={generating}>
                {generating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Quiz
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {quizResult && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{quizResult.quiz.title}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{quizResult.tokensUsed} tokens</Badge>
                      <Badge variant="outline">{quizResult.quiz.questions.length} questions</Badge>
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(JSON.stringify(quizResult.quiz, null, 2))}
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">{quizResult.quiz.description}</p>

                {quizResult.quiz.questions.map((question, idx) => (
                  <div key={idx} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-medium">
                        {idx + 1}. {question.questionText}
                      </p>
                      <Badge variant="secondary" className="text-xs">
                        {question.questionType === "MCQ" ? "Single" : "Multi"}
                      </Badge>
                    </div>
                    <div className="space-y-1 mb-2">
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
                    <p className="text-sm text-muted-foreground italic">
                      {question.explanation}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
