"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  Trophy,
  Award,
  Loader2,
  FileText,
  ClipboardList,
  Calendar,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { assignmentsApi, quizzesApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { AssignmentGrade } from "@/lib/api/assignments";
import type { QuizGrade } from "@/lib/api/quizzes";

export default function StudentGradesPage() {
  const [assignmentGrades, setAssignmentGrades] = useState<AssignmentGrade[]>([]);
  const [quizGrades, setQuizGrades] = useState<QuizGrade[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const [assignmentsResponse, quizzesResponse] = await Promise.all([
          assignmentsApi.getMyGrades(),
          quizzesApi.getMyGrades(),
        ]);

        const assignments =
          (assignmentsResponse as any).data?.data?.grades ||
          (assignmentsResponse as any).data?.grades ||
          [];
        const quizzes =
          (quizzesResponse as any).data?.data?.grades ||
          (quizzesResponse as any).data?.grades ||
          [];

        setAssignmentGrades(assignments);
        setQuizGrades(quizzes);
      } catch (error) {
        console.error("Failed to fetch grades:", error);
        toast({
          title: "Error",
          description: "Failed to load grades. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalGrades = assignmentGrades.length + quizGrades.length;

  const overallAverage =
    totalGrades > 0
      ? Math.round(
        ([...assignmentGrades, ...quizGrades].reduce(
          (acc, g) => acc + g.percentage,
          0
        )) / totalGrades
      )
      : 0;

  const assignmentAverage =
    assignmentGrades.length > 0
      ? Math.round(
        assignmentGrades.reduce((acc, g) => acc + g.percentage, 0) /
        assignmentGrades.length
      )
      : 0;

  const quizAverage =
    quizGrades.length > 0
      ? Math.round(
        quizGrades.reduce((acc, g) => acc + g.percentage, 0) /
        quizGrades.length
      )
      : 0;

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return "text-green-600 dark:text-green-400";
    if (percentage >= 80) return "text-blue-600 dark:text-blue-400";
    if (percentage >= 70) return "text-yellow-600 dark:text-yellow-400";
    if (percentage >= 60) return "text-orange-600 dark:text-orange-400";
    return "text-red-600 dark:text-red-400";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">My Grades</h1>
        <p className="text-muted-foreground">
          View your grades for assignments and quizzes
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overall Average</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${getGradeColor(overallAverage)}`}>
              {overallAverage}%
            </div>
            <p className="text-xs text-muted-foreground">
              {totalGrades} total grade{totalGrades !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Assignments</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${getGradeColor(assignmentAverage)}`}>
              {assignmentAverage}%
            </div>
            <p className="text-xs text-muted-foreground">
              {assignmentGrades.length} graded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Quizzes</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${getGradeColor(quizAverage)}`}>
              {quizAverage}%
            </div>
            <p className="text-xs text-muted-foreground">
              {quizGrades.length} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {overallAverage >= 80 ? "Excellent" : overallAverage >= 70 ? "Good" : overallAverage >= 60 ? "Fair" : "Needs Work"}
            </div>
            <p className="text-xs text-muted-foreground">Keep it up!</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Assignments and Quizzes */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All Grades</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-4">
          {totalGrades === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No grades yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Complete assignments and quizzes to see your grades here
                </p>
                <div className="flex gap-2">
                  <Link href="/student/assignments">
                    <Button variant="outline">
                      <FileText className="mr-2 h-4 w-4" />
                      View Assignments
                    </Button>
                  </Link>
                  <Link href="/student/quizzes">
                    <Button variant="outline">
                      <ClipboardList className="mr-2 h-4 w-4" />
                      View Quizzes
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {/* Show all grades sorted by date */}
              {[...assignmentGrades.map(g => ({ ...g, type: 'assignment' as const })),
              ...quizGrades.map(g => ({ ...g, type: 'quiz' as const }))]
                .sort((a, b) => {
                  const dateA = new Date(a.type === 'assignment' ? a.gradedAt : a.completedAt).getTime();
                  const dateB = new Date(b.type === 'assignment' ? b.gradedAt : b.completedAt).getTime();
                  return dateB - dateA;
                })
                .map((grade) => (
                  <Card key={`${grade.type}-${grade.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {grade.type === 'assignment' ? (
                              <FileText className="h-5 w-5 text-muted-foreground" />
                            ) : (
                              <ClipboardList className="h-5 w-5 text-muted-foreground" />
                            )}
                            <CardTitle className="text-lg">{grade.title}</CardTitle>
                          </div>
                          <CardDescription className="mt-1 flex items-center gap-1">
                            <BookOpen className="h-3 w-3" />
                            {grade.courseTitle}
                          </CardDescription>
                        </div>
                        <Badge variant={grade.percentage >= 70 ? "default" : "destructive"}>
                          {grade.percentage}%
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4 text-muted-foreground" />
                          <span className={getGradeColor(grade.percentage)}>
                            {grade.score}/{grade.type === 'assignment' ? (grade as any).maxPoints : (grade as any).maxScore} points
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {grade.type === 'assignment'
                              ? formatDate((grade as any).gradedAt)
                              : formatDate((grade as any).completedAt)}
                          </span>
                        </div>
                        <Badge variant="outline">
                          {grade.type === 'assignment' ? 'Assignment' :
                            (grade as any).quizType === 'GRADED' ? 'Graded Quiz' :
                              (grade as any).quizType === 'PRACTICE' ? 'Practice Quiz' : 'Quiz'}
                        </Badge>
                      </div>
                      {grade.type === 'assignment' && (grade as any).feedback && (
                        <div className="mt-3 p-3 bg-muted rounded-md">
                          <p className="text-sm font-medium mb-1">Instructor Feedback:</p>
                          <p className="text-sm text-muted-foreground">
                            {(grade as any).feedback}
                          </p>
                        </div>
                      )}
                      {grade.type === 'quiz' && (
                        <div className="mt-3">
                          <Link href={`/student/quizzes/${(grade as any).quizId}/results/${(grade as any).attemptId}`}>
                            <Button variant="ghost" size="sm">
                              View Results
                            </Button>
                          </Link>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4 mt-4">
          {assignmentGrades.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No graded assignments</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Your graded assignments will appear here
                </p>
                <Link href="/student/assignments">
                  <Button variant="outline">
                    <FileText className="mr-2 h-4 w-4" />
                    View Assignments
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {assignmentGrades.map((grade) => (
                <Card key={grade.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <CardTitle className="text-lg">{grade.title}</CardTitle>
                        </div>
                        <CardDescription className="mt-1 flex items-center gap-1">
                          <BookOpen className="h-3 w-3" />
                          {grade.courseTitle} • {grade.lessonTitle}
                        </CardDescription>
                      </div>
                      <Badge variant={grade.percentage >= 70 ? "default" : "destructive"}>
                        {grade.percentage}%
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap items-center gap-4 text-sm mb-3">
                      <div className="flex items-center gap-1">
                        <Award className="h-4 w-4 text-muted-foreground" />
                        <span className={getGradeColor(grade.percentage)}>
                          {grade.score}/{grade.maxPoints} points
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Graded {formatDate(grade.gradedAt)}</span>
                      </div>
                    </div>
                    {grade.feedback && (
                      <div className="p-3 bg-muted rounded-md">
                        <p className="text-sm font-medium mb-1">Instructor Feedback:</p>
                        <p className="text-sm text-muted-foreground">{grade.feedback}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="quizzes" className="space-y-4 mt-4">
          {quizGrades.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No completed quizzes</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Your quiz scores will appear here
                </p>
                <Link href="/student/quizzes">
                  <Button variant="outline">
                    <ClipboardList className="mr-2 h-4 w-4" />
                    View Quizzes
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {quizGrades.map((grade) => (
                <Card key={grade.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <ClipboardList className="h-5 w-5 text-muted-foreground" />
                          <CardTitle className="text-lg">{grade.title}</CardTitle>
                        </div>
                        <CardDescription className="mt-1 flex items-center gap-1">
                          <BookOpen className="h-3 w-3" />
                          {grade.courseTitle}
                        </CardDescription>
                      </div>
                      <Badge variant={grade.percentage >= 70 ? "default" : "destructive"}>
                        {grade.percentage}%
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap items-center gap-4 text-sm mb-3">
                      <div className="flex items-center gap-1">
                        <Award className="h-4 w-4 text-muted-foreground" />
                        <span className={getGradeColor(grade.percentage)}>
                          {grade.score}/{grade.maxScore} points
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Completed {formatDate(grade.completedAt)}</span>
                      </div>
                      <Badge variant="outline">
                        {grade.quizType === 'GRADED' ? 'Graded Quiz' :
                          grade.quizType === 'PRACTICE' ? 'Practice Quiz' :
                            grade.quizType === 'LEADERBOARD' ? 'Leaderboard Quiz' : 'Quiz'}
                      </Badge>
                    </div>
                    <Link href={`/student/quizzes/${grade.quizId}/results/${grade.attemptId}`}>
                      <Button variant="outline" size="sm">
                        View Detailed Results
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
