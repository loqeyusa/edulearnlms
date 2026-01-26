"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    BookOpen,
    Search,
    Plus,
    Loader2,
    Grid3x3,
    List,
    ChevronDown,
    ChevronUp,
    User,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { coursesApi } from "@/lib/api";
import type { Course } from "@/lib/api/courses";
import { useRouter } from "next/navigation";

interface EnhancedCourse extends Course {
    moduleCount?: number;
    moduleTitles?: string[];
    instructorName?: string;
    instructorBio?: string | null;
}

export default function BrowseCoursesPage() {
    const [courses, setCourses] = useState<EnhancedCourse[]>([]);
    const [filteredCourses, setFilteredCourses] = useState<EnhancedCourse[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [enrollingId, setEnrollingId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [expandedCourses, setExpandedCourses] = useState<Set<string>>(
        new Set()
    );
    const router = useRouter();

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await coursesApi.getCourses({ status: "PUBLISHED" });
                // Backend returns { data: [...courses], pagination: {...} }
                const courseList = (res.data.courses || []) as EnhancedCourse[];
                setCourses(courseList);
                setFilteredCourses(courseList);
            } catch (error) {
                console.error("Failed to fetch courses:", error);
                alert("Failed to load courses. Please try again.");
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
                courses.filter(
                    (c) =>
                        c.title.toLowerCase().includes(search.toLowerCase()) ||
                        c.description?.toLowerCase().includes(search.toLowerCase())
                )
            );
        }
    }, [search, courses]);

    const handleEnroll = async (courseId: string) => {
        setEnrollingId(courseId);
        try {
            await coursesApi.enrollInCourse(courseId);
            alert("Successfully enrolled in the course!");
            router.push("/student/courses");
        } catch (error: any) {
            console.error("Failed to enroll:", error);
            alert(error?.response?.data?.message || "Failed to enroll in course.");
        } finally {
            setEnrollingId(null);
        }
    };

    const toggleExpand = (courseId: string) => {
        const newExpanded = new Set(expandedCourses);
        if (newExpanded.has(courseId)) {
            newExpanded.delete(courseId);
        } else {
            newExpanded.add(courseId);
        }
        setExpandedCourses(newExpanded);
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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold sm:text-3xl">Browse Courses</h1>
                    <p className="text-muted-foreground">
                        Discover and enroll in available courses
                    </p>
                </div>
                <Link href="/student/courses">
                    <Button variant="outline">My Courses</Button>
                </Link>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search courses..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant={viewMode === "grid" ? "default" : "outline"}
                        size="icon"
                        onClick={() => setViewMode("grid")}
                    >
                        <Grid3x3 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant={viewMode === "list" ? "default" : "outline"}
                        size="icon"
                        onClick={() => setViewMode("list")}
                    >
                        <List className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {filteredCourses.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
                        <h3 className="mt-4 text-lg font-medium">No courses found</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {courses.length === 0
                                ? "There are no published courses available at the moment."
                                : "No courses match your search."}
                        </p>
                    </CardContent>
                </Card>
            ) : viewMode === "grid" ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredCourses.map((course) => (
                        <Card key={course.id} className="flex flex-col">
                            <CardHeader>
                                <CardTitle className="text-lg">{course.title}</CardTitle>
                                <CardDescription>
                                    {course.description || "No description available"}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="mt-auto space-y-3">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <User className="h-4 w-4" />
                                    <span>{course.instructorName || "Unknown Instructor"}</span>
                                </div>
                                {course.moduleCount !== undefined && (
                                    <Badge variant="secondary">
                                        {course.moduleCount} Module{course.moduleCount !== 1 ? "s" : ""}
                                    </Badge>
                                )}
                                <Button
                                    className="w-full"
                                    onClick={() => handleEnroll(course.id)}
                                    disabled={enrollingId === course.id}
                                >
                                    {enrollingId === course.id ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Enrolling...
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Enroll
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredCourses.map((course) => {
                        const isExpanded = expandedCourses.has(course.id);
                        return (
                            <Card key={course.id}>
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <CardTitle className="text-xl mb-2">
                                                {course.title}
                                            </CardTitle>
                                            <CardDescription className="text-base">
                                                {course.description || "No description available"}
                                            </CardDescription>
                                            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <User className="h-4 w-4" />
                                                    <span>{course.instructorName || "Unknown"}</span>
                                                </div>
                                                {course.moduleCount !== undefined && (
                                                    <Badge variant="secondary">
                                                        {course.moduleCount} Module
                                                        {course.moduleCount !== 1 ? "s" : ""}
                                                    </Badge>
                                                )}
                                            </div>
                                            {course.instructorBio && isExpanded && (
                                                <p className="mt-3 text-sm text-muted-foreground italic">
                                                    {course.instructorBio}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Button
                                                onClick={() => handleEnroll(course.id)}
                                                disabled={enrollingId === course.id}
                                            >
                                                {enrollingId === course.id ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        Enrolling...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Plus className="mr-2 h-4 w-4" />
                                                        Enroll
                                                    </>
                                                )}
                                            </Button>
                                            {course.moduleCount && course.moduleCount > 0 && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => toggleExpand(course.id)}
                                                >
                                                    {isExpanded ? (
                                                        <>
                                                            <ChevronUp className="mr-1 h-4 w-4" />
                                                            Hide
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ChevronDown className="mr-1 h-4 w-4" />
                                                            Details
                                                        </>
                                                    )}
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardHeader>
                                {isExpanded && course.moduleCount && course.moduleCount > 0 && (
                                    <CardContent className="pt-0">
                                        <div className="rounded-md border bg-muted/50 p-3">
                                            <p className="text-sm font-medium mb-2">
                                                Course Modules:
                                            </p>
                                            {course.moduleTitles && course.moduleTitles.length > 0 ? (
                                                <ul className="space-y-1">
                                                    {course.moduleTitles.map((title, idx) => (
                                                        <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                                                            <span className="inline-block w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-medium">
                                                                {idx + 1}
                                                            </span>
                                                            {title}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="text-sm text-muted-foreground">
                                                    Module details available after enrollment.
                                                </p>
                                            )}
                                        </div>
                                    </CardContent>
                                )}
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
