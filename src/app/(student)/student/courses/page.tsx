"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Search, ChevronRight, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { progressApi } from "@/lib/api";
import type { CourseProgress } from "@/lib/api/progress";

export default function StudentCoursesPage() {
  const [courses, setCourses] = useState<CourseProgress[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<CourseProgress[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await progressApi.getMyCoursesProgress();
        // Backend returns { data: { courses: [...] } } wrapped in axios response
        const courseList = (res as any).data?.data?.courses || (res as any).data?.courses || [];
        setCourses(courseList);
        setFilteredCourses(courseList);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredCourses(courses);
    } else {
      setFilteredCourses(
        courses.filter((c) =>
          c.courseTitle.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  }, [search, courses]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">My Courses</h1>
          <p className="text-muted-foreground">
            View and continue your enrolled courses
          </p>
        </div>
        <Link href="/student/courses/browse">
          <Button variant="outline">
            <Search className="mr-2 h-4 w-4" />
            Browse Courses
          </Button>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filteredCourses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No courses found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {courses.length === 0
                ? "You haven't enrolled in any courses yet."
                : "No courses match your search."}
            </p>
            {courses.length === 0 && (
              <Link href="/student/courses/browse" className="mt-4 inline-block">
                <Button>Browse Available Courses</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <Link
              key={course.courseId}
              href={`/student/courses/${course.courseId}`}
            >
              <Card className="h-full transition-colors hover:bg-muted/50">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-lg">
                    <span className="truncate">{course.courseTitle}</span>
                    <ChevronRight className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                  </CardTitle>
                  <CardDescription>
                    Last accessed:{" "}
                    {course.lastAccessedAt
                      ? new Date(course.lastAccessedAt).toLocaleDateString()
                      : "Never"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">
                        {Math.round(course.completionPercentage)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-primary transition-all"
                        style={{ width: `${course.completionPercentage}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
