"use client";

import { useEffect, useState } from "react";
import { BarChart3, BookOpen, Trophy, TrendingUp, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api/client";

interface CourseGrade {
  courseId: string;
  courseTitle: string;
  quizAverage: number;
  assignmentAverage: number;
  overallGrade: number;
  completedQuizzes: number;
  totalQuizzes: number;
  completedAssignments: number;
  totalAssignments: number;
}

interface GradesOverview {
  overallAverage: number;
  totalCourses: number;
  courseGrades: CourseGrade[];
}

export default function StudentGradesPage() {
  const [grades, setGrades] = useState<GradesOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const response = await api.get<GradesOverview>("/grades/my-grades");
        setGrades(response.data);
      } catch (error) {
        console.error("Failed to fetch grades:", error);
        setGrades({
          overallAverage: 0,
          totalCourses: 0,
          courseGrades: [],
        });
      } finally {
        setLoading(false);
      }
    };

    fetchGrades();
  }, []);

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return "text-green-600";
    if (grade >= 80) return "text-blue-600";
    if (grade >= 70) return "text-yellow-600";
    if (grade >= 60) return "text-orange-600";
    return "text-red-600";
  };

  const getGradeLetter = (grade: number) => {
    if (grade >= 90) return "A";
    if (grade >= 80) return "B";
    if (grade >= 70) return "C";
    if (grade >= 60) return "D";
    return "F";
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
          Track your academic performance across all courses
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overall Average</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${getGradeColor(grades?.overallAverage || 0)}`}>
              {grades?.overallAverage?.toFixed(1) || 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Grade: {getGradeLetter(grades?.overallAverage || 0)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Courses Enrolled</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{grades?.totalCourses || 0}</div>
            <p className="text-xs text-muted-foreground">Active courses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {(grades?.overallAverage || 0) >= 70 ? "On Track" : "Needs Improvement"}
            </div>
            <p className="text-xs text-muted-foreground">Based on current grades</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Course Grades</CardTitle>
          <CardDescription>Your grades for each enrolled course</CardDescription>
        </CardHeader>
        <CardContent>
          {!grades?.courseGrades?.length ? (
            <div className="flex flex-col items-center justify-center py-8">
              <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No grades available yet</p>
              <p className="text-sm text-muted-foreground">
                Complete quizzes and assignments to see your grades
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {grades.courseGrades.map((course) => (
                <div key={course.courseId} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{course.courseTitle}</h4>
                    <span className={`font-bold ${getGradeColor(course.overallGrade)}`}>
                      {course.overallGrade.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={course.overallGrade} className="h-2" />
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span>
                      Quizzes: {course.completedQuizzes}/{course.totalQuizzes} ({course.quizAverage.toFixed(1)}%)
                    </span>
                    <span>
                      Assignments: {course.completedAssignments}/{course.totalAssignments} ({course.assignmentAverage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
