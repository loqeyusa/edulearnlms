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
  Grid3x3,
  List,
  Calendar,
  Trash2,
  Copy,
  Archive,
  MoreHorizontal,
  Eye,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { instructorApi } from "@/lib/api/instructor";
import type { InstructorQuiz, InstructorCourse } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

type ViewMode = "grid" | "list";
type SortBy = "recent" | "title" | "course";

export default function InstructorQuizzesPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<InstructorQuiz[]>([]);
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortBy, setSortBy] = useState<SortBy>("recent");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [newQuizType, setNewQuizType] = useState<"NORMAL" | "LEADERBOARD">("NORMAL");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const coursesRes = await instructorApi.getMyCourses();
        console.log("Courses response for quiz:", coursesRes.data);
        const coursesList = (coursesRes.data as any).data || coursesRes.data.courses || [];
        setCourses(coursesList);

        const allQuizzes: InstructorQuiz[] = [];
        for (const course of coursesList) {
          try {
            const quizzesRes = await instructorApi.getQuizzesByCourse(course.id);
            const quizzesList = (quizzesRes.data as any).data || quizzesRes.data.quizzes || [];
            allQuizzes.push(...quizzesList);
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
        quizType: newQuizType,
      });
      console.log("Create quiz response:", res.data);
      const quizData = (res.data as any).data || res.data;
      const quizId = quizData.id;
      if (!quizId) {
        throw new Error("No quiz ID in response");
      }
      toast.success("Quiz created!");
      setShowCreateModal(false);
      setNewQuizTitle("");
      setSelectedCourseId("");
      setNewQuizType("NORMAL");
      router.push(`/instructor/quizzes/${quizId}`);
    } catch (error: any) {
      console.error("Failed to create quiz:", error);
      toast.error(error.response?.data?.message || "Failed to create quiz");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteQuiz = async (quizId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      await instructorApi.deleteQuiz(quizId);
      toast.success("Quiz deleted");
      setQuizzes(quizzes.filter(q => q.id !== quizId));
    } catch (error) {
      toast.error("Failed to delete quiz");
    }
  };

  const sortedQuizzes = [...quizzes].sort((a, b) => {
    switch (sortBy) {
      case "title":
        return a.title.localeCompare(b.title);
      case "course":
        return (a.courseId || "").localeCompare(b.courseId || "");
      case "recent":
      default:
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
  });

  const filteredQuizzes = sortedQuizzes.filter((quiz) =>
    quiz.title.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getCourseName = (courseId: string) => {
    return courses.find(c => c.id === courseId)?.title || "Unknown Course";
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
            <div className="space-y-2">
              <label className="text-sm font-medium">Course</label>
              <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Input
              placeholder="Quiz title"
              value={newQuizTitle}
              onChange={(e) => setNewQuizTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateQuiz()}
            />
            <div className="space-y-2">
              <label className="text-sm font-medium">Quiz Type</label>
              <Select value={newQuizType} onValueChange={(val) => setNewQuizType(val as "NORMAL" | "LEADERBOARD")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NORMAL">Normal Quiz</SelectItem>
                  <SelectItem value="LEADERBOARD">Leaderboard Quiz</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Leaderboard quizzes rank students by score and completion time
              </p>
            </div>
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
                  setNewQuizType("NORMAL");
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search quizzes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex gap-2">
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Most Recent</SelectItem>
              <SelectItem value="title">Title A-Z</SelectItem>
              <SelectItem value="course">By Course</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex border rounded-md">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="icon"
              className="rounded-r-none"
              onClick={() => setViewMode("grid")}
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="icon"
              className="rounded-l-none"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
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
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <Card key={quiz.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg line-clamp-2">
                    {quiz.title}
                  </CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => router.push(`/instructor/quizzes/${quiz.id}`)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Quiz
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push(`/instructor/quizzes/${quiz.id}?tab=leaderboard`)}>
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Leaderboard
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDeleteQuiz(quiz.id, quiz.title)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {quiz.description && (
                  <CardDescription className="line-clamp-2">
                    {quiz.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge
                    className={quiz.isPublished ? "bg-green-500 text-white" : ""}
                    variant={quiz.isPublished ? "default" : "secondary"}
                  >
                    {quiz.isPublished ? "Published" : "Draft"}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {formatDate(quiz.createdAt)}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span>{quiz.questionCount || 0} questions</span>
                  <span>{Math.floor((quiz.timeLimitSeconds || 0) / 60)} min</span>
                  <Badge variant="outline" className="capitalize">
                    {quiz.quizType?.toLowerCase() || "practice"}
                  </Badge>
                </div>

                <div className="text-xs text-muted-foreground">
                  {getCourseName(quiz.courseId)}
                </div>

                <Link href={`/instructor/quizzes/${quiz.id}`} className="block">
                  <Button variant="outline" className="w-full">
                    <Edit className="mr-2 h-4 w-4" />
                    Manage Quiz
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredQuizzes.map((quiz) => (
            <Card key={quiz.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{quiz.title}</h3>
                      <Badge
                        className={quiz.isPublished ? "bg-green-500 text-white" : ""}
                        variant={quiz.isPublished ? "default" : "secondary"}
                      >
                        {quiz.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(quiz.createdAt)}
                      </div>
                      <span>{quiz.questionCount || 0} questions</span>
                      <span>{Math.floor((quiz.timeLimitSeconds || 0) / 60)} min</span>
                      <span className="truncate">{getCourseName(quiz.courseId)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/instructor/quizzes/${quiz.id}`}>
                      <Button variant="outline" size="sm">
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                    </Link>

                    <Link href={`/instructor/quizzes/${quiz.id}?tab=leaderboard`}>
                      <Button variant="ghost" size="icon">
                        <BarChart3 className="h-4 w-4" />
                      </Button>
                    </Link>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDeleteQuiz(quiz.id, quiz.title)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
