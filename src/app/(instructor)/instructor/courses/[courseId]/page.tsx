"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  GripVertical,
  ChevronDown,
  ChevronRight,
  Trash2,
  Edit,
  Save,
  X,
  Loader2,
  BookOpen,
  FileText,
  Video,
  File,
  Code,
  Eye,
  EyeOff,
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
import type {
  InstructorCourse,
  InstructorModule,
  InstructorLesson,
} from "@/lib/api/instructor";
import { toast } from "@/lib/toast";
import { messagesApi, CourseGroup } from "@/lib/api/messages";
import { MessageCircle, Users } from "lucide-react";

interface ModuleWithLessons extends InstructorModule {
  lessons: InstructorLesson[];
  expanded: boolean;
}

export default function CourseBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<InstructorCourse | null>(null);
  const [modules, setModules] = useState<ModuleWithLessons[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [editingCourse, setEditingCourse] = useState(false);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseDescription, setCourseDescription] = useState("");

  const [addingModule, setAddingModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");

  const [addingLessonTo, setAddingLessonTo] = useState<string | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState("");

  const [courseGroup, setCourseGroup] = useState<CourseGroup | null>(null);
  const [loadingGroup, setLoadingGroup] = useState(false);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [deletingGroup, setDeletingGroup] = useState(false);

  const fetchCourse = useCallback(async () => {
    try {
      const courseRes = await instructorApi.getCourse(courseId);
      const course = (courseRes.data as any).data || courseRes.data;
      setCourse(course);
      setCourseTitle(course.title);
      setCourseDescription(course.description || "");

      const modulesRes = await instructorApi.getModules(courseId);
      const modulesData = (modulesRes.data as any).data || modulesRes.data.modules || [];
      const modulesWithLessons: ModuleWithLessons[] = await Promise.all(
        modulesData.map(async (mod: any) => {
          const lessonsRes = await instructorApi.getLessons(mod.id);
          const lessonsData = (lessonsRes.data as any).data || lessonsRes.data.lessons || [];
          return {
            ...mod,
            lessons: lessonsData,
            expanded: false,
          };
        })
      );
      setModules(modulesWithLessons);
    } catch (error) {
      console.error("Failed to fetch course:", error);
      toast.error("Failed to load course");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  const handleSaveCourse = async () => {
    setSaving(true);
    try {
      await instructorApi.updateCourse(courseId, {
        title: courseTitle,
        description: courseDescription,
      });
      setCourse((prev) =>
        prev ? { ...prev, title: courseTitle, description: courseDescription } : prev
      );
      setEditingCourse(false);
      toast.success("Course updated!");
    } catch (error) {
      toast.error("Failed to update course");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!course) return;
    setPublishing(true);
    try {
      const newStatus = course.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
      await instructorApi.updateCourse(courseId, { status: newStatus });
      setCourse((prev) => (prev ? { ...prev, status: newStatus } : prev));
      toast.success(
        newStatus === "PUBLISHED" ? "Course published!" : "Course unpublished"
      );
    } catch (error) {
      toast.error("Failed to update course status");
    } finally {
      setPublishing(false);
    }
  };

  const handleAddModule = async () => {
    if (!newModuleTitle.trim()) return;

    try {
      const res = await instructorApi.createModule(courseId, {
        title: newModuleTitle,
        orderIndex: modules.length + 1,
      });
      const moduleData = (res.data as any).data || res.data;
      setModules([...modules, { ...moduleData, lessons: [], expanded: false }]);
      setNewModuleTitle("");
      setAddingModule(false);
      toast.success("Module added!");
    } catch (error) {
      toast.error("Failed to add module");
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    try {
      await instructorApi.deleteModule(courseId, moduleId);
      setModules(modules.filter((m) => m.id !== moduleId));
      toast.success("Module deleted");
    } catch (error) {
      toast.error("Failed to delete module");
    }
  };

  const handleAddLesson = async (moduleId: string) => {
    if (!newLessonTitle.trim()) return;

    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;

    try {
      const res = await instructorApi.createLesson(moduleId, {
        title: newLessonTitle,
        lessonType: "MIXED", // Default to MIXED type which supports all content types
        orderIndex: module.lessons.length + 1,
      });
      const lessonData = (res.data as any).data || res.data;
      setModules(
        modules.map((m) =>
          m.id === moduleId
            ? { ...m, lessons: [...m.lessons, lessonData], expanded: true }
            : m
        )
      );
      setNewLessonTitle("");
      setAddingLessonTo(null);
      toast.success("Lesson added!");
    } catch (error) {
      toast.error("Failed to add lesson");
    }
  };

  const handleDeleteLesson = async (lessonId: string, moduleId: string) => {
    try {
      await instructorApi.deleteLesson(moduleId, lessonId);
      setModules(
        modules.map((m) =>
          m.id === moduleId
            ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
            : m
        )
      );
      toast.success("Lesson deleted");
    } catch (error) {
      toast.error("Failed to delete lesson");
    }
  };

  const toggleModule = (moduleId: string) => {
    setModules(
      modules.map((m) =>
        m.id === moduleId ? { ...m, expanded: !m.expanded } : m
      )
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <p className="text-muted-foreground">Course not found</p>
        <Button variant="link" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.push("/instructor/courses")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {editingCourse ? (
                <div className="space-y-3">
                  <Input
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="Course title"
                    className="text-xl font-bold"
                  />
                  <Input
                    value={courseDescription}
                    onChange={(e) => setCourseDescription(e.target.value)}
                    placeholder="Course description (optional)"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSaveCourse} disabled={saving}>
                      {saving ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="mr-2 h-4 w-4" />
                      )}
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingCourse(false);
                        setCourseTitle(course.title);
                        setCourseDescription(course.description || "");
                      }}
                    >
                      <X className="mr-2 h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-2xl">{course.title}</CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setEditingCourse(true)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                  {course.description && (
                    <CardDescription className="mt-1">
                      {course.description}
                    </CardDescription>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => router.push(`/instructor/courses/${courseId}/live-sessions`)}
              >
                <Video className="mr-2 h-4 w-4" />
                Live Sessions
              </Button>
              <Badge
                className={
                  course.status === "PUBLISHED"
                    ? "bg-green-500 text-white"
                    : ""
                }
                variant={course.status === "DRAFT" ? "secondary" : "default"}
              >
                {course.status}
              </Badge>
              <Button
                variant={course.status === "PUBLISHED" ? "outline" : "default"}
                onClick={handlePublish}
                disabled={publishing}
              >
                {publishing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : course.status === "PUBLISHED" ? (
                  <EyeOff className="mr-2 h-4 w-4" />
                ) : (
                  <Eye className="mr-2 h-4 w-4" />
                )}
                {course.status === "PUBLISHED" ? "Unpublish" : "Publish"}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Course Content</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAddingModule(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Module
          </Button>
        </div>

        {addingModule && (
          <Card>
            <CardContent className="pt-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Module title"
                  value={newModuleTitle}
                  onChange={(e) => setNewModuleTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddModule()}
                  autoFocus
                />
                <Button onClick={handleAddModule}>Add</Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setAddingModule(false);
                    setNewModuleTitle("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {modules.length === 0 && !addingModule ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No modules yet</p>
              <Button
                variant="link"
                onClick={() => setAddingModule(true)}
                className="mt-2"
              >
                Add your first module
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {modules.map((module, idx) => (
              <Card key={module.id}>
                <CardHeader className="py-3">
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
                    <button
                      onClick={() => toggleModule(module.id)}
                      className="flex items-center gap-2 flex-1 text-left"
                    >
                      {module.expanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                      <span className="font-medium">
                        Module {idx + 1}: {module.title}
                      </span>
                      <Badge variant="outline" className="ml-2">
                        {module.lessons.length} lessons
                      </Badge>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteModule(module.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>

                {module.expanded && (
                  <CardContent className="pt-0 pb-4">
                    <div className="ml-8 space-y-2">
                      {module.lessons.map((lesson, lessonIdx) => (
                        <Link
                          key={lesson.id}
                          href={`/instructor/courses/${courseId}/lessons/${lesson.id}`}
                          className="block"
                        >
                          <div className="flex items-center gap-3 rounded-lg border p-3 hover:bg-accent transition-colors cursor-pointer">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="flex-1">
                              {lessonIdx + 1}. {lesson.title}
                            </span>
                            <Badge
                              variant={lesson.isPublished ? "default" : "secondary"}
                            >
                              {lesson.isPublished ? "Published" : "Draft"}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleDeleteLesson(lesson.id, module.id);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </Link>
                      ))}

                      {addingLessonTo === module.id ? (
                        <div className="flex gap-2 pt-2">
                          <Input
                            placeholder="Lesson title"
                            value={newLessonTitle}
                            onChange={(e) => setNewLessonTitle(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleAddLesson(module.id)
                            }
                            autoFocus
                          />
                          <Button onClick={() => handleAddLesson(module.id)}>
                            Add
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setAddingLessonTo(null);
                              setNewLessonTitle("");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-muted-foreground"
                          onClick={() => setAddingLessonTo(module.id)}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Lesson
                        </Button>
                      )}
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
