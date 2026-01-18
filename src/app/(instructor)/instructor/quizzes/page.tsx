"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Plus,
  Search,
  Loader2,
  BarChart3,
  Edit,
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
import { instructorApi } from "@/lib/api/instructor";
import type { InstructorQuiz, InstructorCourse } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function InstructorQuizzesPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<InstructorQuiz[]>([]);
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const coursesRes = await instructorApi.getMyCourses();
        const coursesList = coursesRes.data.courses || [];
        setCourses(coursesList);

        const allQuizzes: InstructorQuiz[] = [];
        for (const course of coursesList) {
          try {
            const quizzesRes = await instructorApi.getQuizzesByCourse(course.id);
            allQuizzes.push(...(quizzesRes.data.quizzes || []));
          } catch (e) {
            // Course might not have quizzes
          }
        }
        setQuizzes(allQuizzes);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error("Failed to load quizzes");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCreateQuiz = async () => {
    if (!newQuizTitle.trim() || !selectedCourseId) {
      toast.error("Please enter a title and select a course");
      return;
    }

    setCreating(true);
    try {
      const res = await instructorApi.createQuiz({
        courseId: selectedCourseId,
        title: newQuizTitle,
      });
      toast.success("Quiz created!");
      router.push(`/instructor/quizzes/${res.data.id}`);
    } catch (error) {
      toast.error("Failed to create quiz");
    } finally {
      setCreating(false);
    }
  };

  const filteredQuizzes = quizzes.filter((quiz) =>
    quiz.title.toLowerCase().includes(search.toLowerCase())
  );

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
          <h1 className="text-2xl font-bold">Quizzes</h1>
          <p className="text-muted-foreground">
            Create and manage course quizzes
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Quiz
        </Button>
      </div>

      {showCreateModal && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Quiz</CardTitle>
            <CardDescription>Select a course and enter a title</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <select
              className="w-full rounded-md border p-2"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              <option value="">Select a course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
            <Input
              placeholder="Quiz title"
              value={newQuizTitle}
              onChange={(e) => setNewQuizTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateQuiz()}
            />
            <div className="flex gap-2">
              <Button onClick={handleCreateQuiz} disabled={creating}>
                {creating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Quiz"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewQuizTitle("");
                  setSelectedCourseId("");
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search quizzes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filteredQuizzes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              {search ? "No quizzes match your search" : "No quizzes yet"}
            </p>
            {!search && (
              <Button
                variant="link"
                className="mt-2"
                onClick={() => setShowCreateModal(true)}
              >
                Create your first quiz
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <Card key={quiz.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg line-clamp-2">
                    {quiz.title}
                  </CardTitle>
                  <Badge
                    className={
                      quiz.isPublished ? "bg-green-500 text-white" : ""
                    }
                    variant={quiz.isPublished ? "default" : "secondary"}
                  >
                    {quiz.isPublished ? "Published" : "Draft"}
                  </Badge>
                </div>
                {quiz.description && (
                  <CardDescription className="line-clamp-2">
                    {quiz.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span>{quiz.questionCount || 0} questions</span>
                  <span>{Math.floor((quiz.timeLimitSeconds || 0) / 60)} min</span>
                  <Badge variant="outline" className="capitalize">
                    {quiz.quizType?.toLowerCase() || "practice"}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Link href={`/instructor/quizzes/${quiz.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  </Link>
                  <Link href={`/instructor/quizzes/${quiz.id}?tab=leaderboard`}>
                    <Button variant="ghost" size="icon">
                      <BarChart3 className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
