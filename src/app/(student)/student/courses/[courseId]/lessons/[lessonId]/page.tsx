"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  BookOpen,
  PlayCircle,
  FileText,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { coursesApi, progressApi } from "@/lib/api";
import type { LessonDetail, CourseHierarchy } from "@/lib/api/courses";
import { toast } from "@/lib/toast";

export default function LessonViewerPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;
  const lessonId = params.lessonId as string;

  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [course, setCourse] = useState<CourseHierarchy | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const [prevLesson, setPrevLesson] = useState<{ id: string } | null>(null);
  const [nextLesson, setNextLesson] = useState<{ id: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lessonRes, courseRes, progressRes] = await Promise.all([
          coursesApi.getLesson(lessonId),
          coursesApi.getCourseHierarchy(courseId),
          progressApi.getLessonProgress(lessonId).catch(() => null),
        ]);

        setLesson(lessonRes.data);
        setCourse(courseRes.data);

        if (progressRes?.data?.status === "COMPLETED") {
          setIsCompleted(true);
        }

        const allLessons = courseRes.data.modules
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .flatMap((m) =>
            m.lessons.sort((a, b) => a.orderIndex - b.orderIndex)
          );
        const currentIndex = allLessons.findIndex((l) => l.id === lessonId);

        if (currentIndex > 0) {
          setPrevLesson(allLessons[currentIndex - 1]);
        }
        if (currentIndex < allLessons.length - 1) {
          setNextLesson(allLessons[currentIndex + 1]);
        }
      } catch (error) {
        console.error("Failed to fetch lesson:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId, lessonId]);

  const handleMarkComplete = async () => {
    setCompleting(true);
    try {
      await progressApi.markLessonComplete(lessonId);
      setIsCompleted(true);
      toast.success("Lesson completed!");

      if (nextLesson) {
        router.push(`/student/courses/${courseId}/lessons/${nextLesson.id}`);
      }
    } catch (error) {
      toast.error("Failed to mark lesson as complete");
    } finally {
      setCompleting(false);
    }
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

  if (!lesson) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <p className="text-muted-foreground">Lesson not found</p>
        <Button variant="link" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  const Icon = getLessonIcon(lesson.type);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push(`/student/courses/${courseId}`)}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon className="h-4 w-4" />
            <span className="capitalize">{lesson.type.toLowerCase()}</span>
          </div>
          <h1 className="text-2xl font-bold">{lesson.title}</h1>
        </div>
        {isCompleted && (
          <div className="flex items-center gap-1 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
            <span className="text-sm font-medium">Completed</span>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="prose prose-sm max-w-none p-6 dark:prose-invert">
          {lesson.contents && lesson.contents.length > 0 ? (
            lesson.contents
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((content) => (
                <div key={content.id} className="mb-6 last:mb-0">
                  {content.contentType === "TEXT" && (
                    <div dangerouslySetInnerHTML={{ __html: content.content }} />
                  )}
                  {content.contentType === "VIDEO" && (
                    <div className="aspect-video">
                      <iframe
                        src={content.content}
                        className="h-full w-full rounded-lg"
                        allowFullScreen
                      />
                    </div>
                  )}
                  {content.contentType === "EMBED" && (
                    <div dangerouslySetInnerHTML={{ __html: content.content }} />
                  )}
                  {content.contentType === "FILE" && (
                    <a
                      href={content.content}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border p-4 hover:bg-muted/50"
                    >
                      <FileText className="h-5 w-5" />
                      <span>Download File</span>
                    </a>
                  )}
                </div>
              ))
          ) : (
            <p className="text-muted-foreground">
              No content available for this lesson.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <div>
          {prevLesson && (
            <Button
              variant="outline"
              onClick={() =>
                router.push(
                  `/student/courses/${courseId}/lessons/${prevLesson.id}`
                )
              }
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isCompleted && (
            <Button onClick={handleMarkComplete} disabled={completing}>
              {completing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Completing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Mark Complete
                </>
              )}
            </Button>
          )}

          {nextLesson && (
            <Button
              variant={isCompleted ? "default" : "outline"}
              onClick={() =>
                router.push(
                  `/student/courses/${courseId}/lessons/${nextLesson.id}`
                )
              }
            >
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
