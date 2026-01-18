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

export default function CourseViewerPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<CourseHierarchy | null>(null);
  const [progress, setProgress] = useState<CourseProgressDetail | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set()
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, progressRes] = await Promise.all([
          coursesApi.getCourseHierarchy(courseId),
          progressApi.getCourseProgress(courseId).catch(() => null),
        ]);

        setCourse(courseRes.data);
        if (progressRes) {
          setProgress(progressRes.data);
        }

        if (courseRes.data.modules.length > 0) {
          setExpandedModules(new Set([courseRes.data.modules[0].id]));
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

      {progress && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Your Progress</p>
                <p className="text-2xl font-bold">
                  {Math.round(progress.completionPercentage)}%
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
                style={{ width: `${progress.completionPercentage}%` }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Course Content</h2>

        {course.modules.length === 0 ? (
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
}

function ModuleAccordion({
  module,
  courseId,
  isExpanded,
  onToggle,
  getLessonIcon,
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
              {module.lessons.length} lessons
            </p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        )}
      </button>

      {isExpanded && module.lessons.length > 0 && (
        <div className="border-t">
          {module.lessons
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((lesson) => {
              const Icon = getLessonIcon(lesson.type);
              return (
                <Link
                  key={lesson.id}
                  href={`/student/courses/${courseId}/lessons/${lesson.id}`}
                  className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0 hover:bg-muted/50"
                >
                  <Circle className="h-4 w-4 text-muted-foreground" />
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
