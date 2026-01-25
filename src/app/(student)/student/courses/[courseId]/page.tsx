"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  PlayCircle,
  FileText,
  Loader2,
  ArrowLeft,
  Video,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { coursesApi, progressApi } from "@/lib/api";
import type { CourseHierarchy, Module } from "@/lib/api/courses";
import type { CourseProgressDetail } from "@/lib/api/progress";
import { toast } from "@/lib/toast";

export default function CourseViewerPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<CourseHierarchy | null>(null);
  const [progress, setProgress] = useState<CourseProgressDetail | null>(null);
  const [lessonProgress, setLessonProgress] = useState<Map<string, string>>(new Map());
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set()
  );
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await progressApi.enroll(courseId);
      toast.success("Successfully enrolled!");
      // Refresh data
      const progressRes = await progressApi.getCourseProgress(courseId);
      const progressData = (progressRes as any).data?.data || (progressRes as any).data;
      setProgress(progressData);
    } catch (error) {
      toast.error("Failed to enroll");
    } finally {
      setEnrolling(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, progressRes] = await Promise.all([
          coursesApi.getCourseHierarchy(courseId),
          progressApi.getCourseProgress(courseId).catch(() => null),
        ]);

        // API returns wrapped response
        const courseData = (courseRes as any).data?.data || (courseRes as any).data;
        setCourse(courseData);
        if (progressRes) {
          const progressData = (progressRes as any).data?.data || (progressRes as any).data;
          console.log('Progress data received:', progressData);
          setProgress(progressData);

          // Extract lesson progress statuses
          if (progressData?.lessonProgress) {
            const progressMap = new Map<string, string>();
            progressData.lessonProgress.forEach((lp: any) => {
              progressMap.set(lp.lessonId, lp.status);
            });
            setLessonProgress(progressMap);
            console.log('Lesson progress map:', progressMap);
          }
        }

        // Expand first module by default
        if (courseData?.modules && courseData.modules.length > 0) {
          setExpandedModules(new Set([courseData.modules[0].id]));
        }
      } catch (error) {
        console.error("Failed to fetch course:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId]);

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  };

  const getLessonIcon = (type: string) => {
    switch (type) {
      case "VIDEO":
        return PlayCircle;
      case "QUIZ":
        return FileText;
      default:
        return BookOpen;
    }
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
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{course.title}</h1>
          <p className="text-muted-foreground">{course.description}</p>
        </div>
      </div>

      {progress && progress.courseProgress ? (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Your Progress</p>
                <p className="text-2xl font-bold">
                  {Math.round(progress.courseProgress.completionPercentage || 0)}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Lessons</p>
                <p className="text-lg font-medium">
                  {progress.completedLessons} / {progress.totalLessons}
                </p>
              </div>
            </div>
            <div className="mt-3 h-2 rounded-full bg-muted">
              <div
                className="h-2 rounded-full bg-primary transition-all"
                style={{ width: `${progress.courseProgress.completionPercentage || 0}%` }}
              />
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-6 flex flex-col items-center text-center space-y-4">
            <div>
              <h3 className="font-semibold text-lg">Join this Course</h3>
              <p className="text-muted-foreground">Enroll now to track your progress and access all materials.</p>
            </div>
            <Button size="lg" onClick={handleEnroll} disabled={enrolling}>
              {enrolling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enrolling...
                </>
              ) : (
                "Enroll Now"
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Course Content</h2>
          <Button
            variant="outline"
            onClick={() => router.push(`/student/courses/${courseId}/live-sessions`)}
          >
            <Video className="mr-2 h-4 w-4" />
            Live Sessions
          </Button>
        </div>

        {!course.modules || course.modules.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                No content available for this course yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {course.modules
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((module) => (
                <ModuleAccordion
                  key={module.id}
                  module={module}
                  courseId={courseId}
                  isExpanded={expandedModules.has(module.id)}
                  onToggle={() => toggleModule(module.id)}
                  getLessonIcon={getLessonIcon}
                  lessonProgress={lessonProgress}
                />
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface ModuleAccordionProps {
  module: Module;
  courseId: string;
  isExpanded: boolean;
  onToggle: () => void;
  getLessonIcon: (type: string) => typeof BookOpen;
  lessonProgress: Map<string, string>;
}

function ModuleAccordion({
  module,
  courseId,
  isExpanded,
  onToggle,
  getLessonIcon,
  lessonProgress,
}: ModuleAccordionProps) {
  return (
    <Card>
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between p-4 text-left hover:bg-muted/50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
            {module.orderIndex}
          </div>
          <div>
            <h3 className="font-medium">{module.title}</h3>
            <p className="text-sm text-muted-foreground">
              {module.lessons?.length || 0} lessons
            </p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        )}
      </button>

      {isExpanded && module.lessons && module.lessons.length > 0 && (
        <div className="border-t">
          {module.lessons
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((lesson) => {
              const Icon = getLessonIcon(lesson.type);
              const isCompleted = lessonProgress.get(lesson.id) === 'COMPLETED';
              console.log(`Lesson ${lesson.title}: ${lesson.id} -> ${lessonProgress.get(lesson.id)} -> isCompleted: ${isCompleted}`);
              return (
                <Link
                  key={lesson.id}
                  href={`/student/courses/${courseId}/lessons/${lesson.id}`}
                  className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0 hover:bg-muted/50"
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{lesson.title}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              );
            })}
        </div>
      )}
    </Card>
  );
}
