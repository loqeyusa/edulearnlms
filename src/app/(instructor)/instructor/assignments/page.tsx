"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  Loader2,
  Clock,
  CheckCircle2,
  Filter,
  Users,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { instructorApi } from "@/lib/api/instructor";
import type { 
  InstructorAssignment, 
  InstructorCourse,
  InstructorModule,
  InstructorLesson 
} from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function InstructorAssignmentsPage() {
  const [assignments, setAssignments] = useState<InstructorAssignment[]>([]);
  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [allCourses, setAllCourses] = useState<InstructorCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  
  // Edit assignment state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<InstructorAssignment | null>(null);
  const [updating, setUpdating] = useState(false);
  
  // Create assignment form state
  const [selectedCreateCourseId, setSelectedCreateCourseId] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [maxPoints, setMaxPoints] = useState("100");
  const [dueDate, setDueDate] = useState("");
  const [allowResubmission, setAllowResubmission] = useState(true);
  
  const [modules, setModules] = useState<InstructorModule[]>([]);
  const [lessons, setLessons] = useState<InstructorLesson[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignmentsRes, coursesRes, allCoursesRes] = await Promise.all([
          instructorApi.getMyAssignments(
            selectedCourseId === "all" ? undefined : selectedCourseId
          ),
          instructorApi.getCoursesWithAssignments(),
          instructorApi.getMyCourses(),
        ]);
        setAssignments(assignmentsRes.data.data || []);
        setCourses(coursesRes.data.data || []);
        setAllCourses(allCoursesRes.data.data || []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error("Failed to load assignments");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCourseId]);

  // Fetch modules when course is selected
  useEffect(() => {
    if (selectedCreateCourseId) {
      const fetchModules = async () => {
        try {
          const res = await instructorApi.getModules(selectedCreateCourseId);
          setModules(res.data.data || []);
          setSelectedModuleId("");
          setSelectedLessonId("");
          setLessons([]);
        } catch (error) {
          console.error("Failed to fetch modules:", error);
        }
      };
      fetchModules();
    } else {
      setModules([]);
      setLessons([]);
    }
  }, [selectedCreateCourseId]);

  // Fetch lessons when module is selected
  useEffect(() => {
    if (selectedModuleId) {
      const fetchLessons = async () => {
        try {
          const res = await instructorApi.getLessons(selectedModuleId);
          setLessons(res.data.data || []);
          setSelectedLessonId("");
        } catch (error) {
          console.error("Failed to fetch lessons:", error);
        }
      };
      fetchLessons();
    } else {
      setLessons([]);
    }
  }, [selectedModuleId]);

  const handleCreateAssignment = async () => {
    if (!selectedLessonId || !title.trim()) {
      toast.error("Please select a lesson and provide a title");
      return;
    }

    setCreating(true);
    try {
      await instructorApi.createAssignment({
        lessonId: selectedLessonId,
        title: title.trim(),
        instructions: instructions.trim() || undefined,
        maxPoints: parseInt(maxPoints) || 100,
        dueDate: dueDate || undefined,
        allowResubmission,
      });

      toast.success("Assignment created successfully!");
      setCreateDialogOpen(false);
      
      // Reset form
      setSelectedCreateCourseId("");
      setSelectedModuleId("");
      setSelectedLessonId("");
      setTitle("");
      setInstructions("");
      setMaxPoints("100");
      setDueDate("");
      setAllowResubmission(true);

      // Refresh assignments and courses
      const [assignmentsRes, coursesRes] = await Promise.all([
        instructorApi.getMyAssignments(
          selectedCourseId === "all" ? undefined : selectedCourseId
        ),
        instructorApi.getCoursesWithAssignments(),
      ]);
      setAssignments(assignmentsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (error: any) {
      console.error("Failed to create assignment:", error);
      toast.error(error.response?.data?.message || "Failed to create assignment");
    } finally {
      setCreating(false);
    }
  };

  const handleEditAssignment = async () => {
    if (!editingAssignment || !title.trim()) {
      toast.error("Please provide a title");
      return;
    }

    setUpdating(true);
    try {
      await instructorApi.updateAssignment(editingAssignment.id, {
        title: title.trim(),
        instructions: instructions.trim() || undefined,
        maxPoints: parseInt(maxPoints) || 100,
        dueDate: dueDate || undefined,
        allowResubmission,
      });

      toast.success("Assignment updated successfully!");
      setEditDialogOpen(false);
      setEditingAssignment(null);

      // Refresh assignments
      const [assignmentsRes, coursesRes] = await Promise.all([
        instructorApi.getMyAssignments(
          selectedCourseId === "all" ? undefined : selectedCourseId
        ),
        instructorApi.getCoursesWithAssignments(),
      ]);
      setAssignments(assignmentsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (error: any) {
      console.error("Failed to update assignment:", error);
      toast.error(error.response?.data?.message || "Failed to update assignment");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteAssignment = async (assignment: InstructorAssignment) => {
    if (!confirm(`Are you sure you want to delete "${assignment.title}"?`)) {
      return;
    }

    try {
      await instructorApi.deleteAssignment(assignment.id);
      toast.success("Assignment deleted successfully!");

      // Refresh assignments
      const [assignmentsRes, coursesRes] = await Promise.all([
        instructorApi.getMyAssignments(
          selectedCourseId === "all" ? undefined : selectedCourseId
        ),
        instructorApi.getCoursesWithAssignments(),
      ]);
      setAssignments(assignmentsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (error: any) {
      console.error("Failed to delete assignment:", error);
      toast.error(error.response?.data?.message || "Failed to delete assignment");
    }
  };

  const handleTogglePublish = async (assignment: InstructorAssignment) => {
    try {
      await instructorApi.publishAssignment(assignment.id);
      toast.success(
        assignment.isPublished
          ? "Assignment unpublished successfully!"
          : "Assignment published successfully!"
      );

      // Refresh assignments
      const [assignmentsRes, coursesRes] = await Promise.all([
        instructorApi.getMyAssignments(
          selectedCourseId === "all" ? undefined : selectedCourseId
        ),
        instructorApi.getCoursesWithAssignments(),
      ]);
      setAssignments(assignmentsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (error: any) {
      console.error("Failed to toggle publish:", error);
      toast.error(error.response?.data?.message || "Failed to update assignment");
    }
  };

  const openEditDialog = (assignment: InstructorAssignment) => {
    setEditingAssignment(assignment);
    setTitle(assignment.title);
    setInstructions(assignment.instructions || "");
    setMaxPoints(assignment.maxPoints.toString());
    setDueDate(assignment.dueDate ? new Date(assignment.dueDate).toISOString().slice(0, 16) : "");
    setAllowResubmission(assignment.allowResubmission);
    setEditDialogOpen(true);
  };

  // Filter assignments based on search
  const filteredAssignments = useMemo(() => {
    return assignments.filter((assignment) =>
      assignment.title.toLowerCase().includes(search.toLowerCase()) ||
      assignment.lesson?.title?.toLowerCase().includes(search.toLowerCase()) ||
      assignment.lesson?.module?.course?.title?.toLowerCase().includes(search.toLowerCase())
    );
  }, [assignments, search]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Assignments</h1>
          <p className="text-muted-foreground">
            Review and grade student submissions
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Assignment</DialogTitle>
              <DialogDescription>
                Select a lesson and provide assignment details
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {/* Course Selection */}
              <div className="space-y-2">
                <Label htmlFor="create-course">Course *</Label>
                <Select
                  value={selectedCreateCourseId}
                  onValueChange={setSelectedCreateCourseId}
                >
                  <SelectTrigger id="create-course">
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {allCourses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Module Selection */}
              <div className="space-y-2">
                <Label htmlFor="create-module">Module *</Label>
                <Select
                  value={selectedModuleId}
                  onValueChange={setSelectedModuleId}
                  disabled={!selectedCreateCourseId || modules.length === 0}
                >
                  <SelectTrigger id="create-module">
                    <SelectValue placeholder={!selectedCreateCourseId ? "Select a course first" : modules.length === 0 ? "No modules available" : "Select a module"} />
                  </SelectTrigger>
                  <SelectContent>
                    {modules.map((module) => (
                      <SelectItem key={module.id} value={module.id}>
                        {module.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Lesson Selection */}
              <div className="space-y-2">
                <Label htmlFor="create-lesson">Lesson *</Label>
                <Select
                  value={selectedLessonId}
                  onValueChange={setSelectedLessonId}
                  disabled={!selectedModuleId || lessons.length === 0}
                >
                  <SelectTrigger id="create-lesson">
                    <SelectValue placeholder={!selectedModuleId ? "Select a module first" : lessons.length === 0 ? "No lessons available" : "Select a lesson"} />
                  </SelectTrigger>
                  <SelectContent>
                    {lessons.map((lesson) => (
                      <SelectItem key={lesson.id} value={lesson.id}>
                        {lesson.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="create-title">Assignment Title *</Label>
                <Input
                  id="create-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter assignment title"
                />
              </div>

              {/* Instructions */}
              <div className="space-y-2">
                <Label htmlFor="create-instructions">Instructions</Label>
                <Textarea
                  id="create-instructions"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Enter assignment instructions (optional)"
                  rows={4}
                />
              </div>

              {/* Max Points */}
              <div className="space-y-2">
                <Label htmlFor="create-max-points">Maximum Points</Label>
                <Input
                  id="create-max-points"
                  type="number"
                  value={maxPoints}
                  onChange={(e) => setMaxPoints(e.target.value)}
                  placeholder="100"
                  min="0"
                />
              </div>

              {/* Due Date */}
              <div className="space-y-2">
                <Label htmlFor="create-due-date">Due Date</Label>
                <Input
                  id="create-due-date"
                  type="datetime-local"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              {/* Allow Resubmission */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="create-allow-resubmission"
                  checked={allowResubmission}
                  onChange={(e) => setAllowResubmission(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="create-allow-resubmission" className="cursor-pointer">
                  Allow students to resubmit
                </Label>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setCreateDialogOpen(false)}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateAssignment} disabled={creating}>
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Assignment"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Assignment Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Assignment</DialogTitle>
            <DialogDescription>
              Update assignment details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="edit-title">Assignment Title *</Label>
              <Input
                id="edit-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter assignment title"
              />
            </div>

            {/* Instructions */}
            <div className="space-y-2">
              <Label htmlFor="edit-instructions">Instructions</Label>
              <Textarea
                id="edit-instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Enter assignment instructions (optional)"
                rows={4}
              />
            </div>

            {/* Max Points */}
            <div className="space-y-2">
              <Label htmlFor="edit-max-points">Maximum Points</Label>
              <Input
                id="edit-max-points"
                type="number"
                value={maxPoints}
                onChange={(e) => setMaxPoints(e.target.value)}
                placeholder="100"
                min="0"
              />
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <Label htmlFor="edit-due-date">Due Date</Label>
              <Input
                id="edit-due-date"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            {/* Allow Resubmission */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-allow-resubmission"
                checked={allowResubmission}
                onChange={(e) => setAllowResubmission(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="edit-allow-resubmission" className="cursor-pointer">
                Allow students to resubmit
              </Label>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setEditDialogOpen(false);
                setEditingAssignment(null);
              }}
              disabled={updating}
            >
              Cancel
            </Button>
            <Button onClick={handleEditAssignment} disabled={updating}>
              {updating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Assignment"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search assignments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2 sm:w-[280px]">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredAssignments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              {search ? "No assignments match your search" : "No assignments yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredAssignments.map((assignment) => (
            <AssignmentItem
              key={assignment.id}
              assignment={assignment}
              onEdit={openEditDialog}
              onDelete={handleDeleteAssignment}
              onTogglePublish={handleTogglePublish}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface AssignmentItemProps {
  assignment: InstructorAssignment;
  onEdit: (assignment: InstructorAssignment) => void;
  onDelete: (assignment: InstructorAssignment) => void;
  onTogglePublish: (assignment: InstructorAssignment) => void;
}

function AssignmentItem({ assignment, onEdit, onDelete, onTogglePublish }: AssignmentItemProps) {
  const isPastDue =
    assignment.dueDate && new Date(assignment.dueDate) < new Date();

  // Get unique students (sorted alphabetically)
  const students = useMemo(() => {
    if (!assignment.submissions) return [];
    
    const uniqueStudents = new Map();
    assignment.submissions.forEach((sub) => {
      if (sub.student && !uniqueStudents.has(sub.studentId)) {
        uniqueStudents.set(sub.studentId, {
          id: sub.studentId,
          name: sub.student.fullName,
          email: sub.student.email,
          isGraded: sub.grade !== null && sub.grade !== undefined,
          submission: sub,
        });
      }
    });

    return Array.from(uniqueStudents.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [assignment.submissions]);

  const pendingCount = students.filter((s) => !s.isGraded).length;
  const gradedCount = students.filter((s) => s.isGraded).length;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h4 className="font-semibold text-lg">{assignment.title}</h4>
              <Badge variant={assignment.isPublished ? "default" : "secondary"} className="shrink-0">
                {assignment.isPublished ? "Published" : "Draft"}
              </Badge>
            </div>
            
            {/* Course, Module, and Lesson Info */}
            <div className="flex flex-wrap gap-2 mb-3 text-xs">
              {assignment.lesson?.module?.course && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <span className="font-medium">Course:</span>
                  <Badge variant="outline" className="text-xs">
                    {assignment.lesson.module.course.title}
                  </Badge>
                </div>
              )}
              {assignment.lesson?.module && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <span className="font-medium">Module:</span>
                  <Badge variant="outline" className="text-xs">
                    {assignment.lesson.module.title}
                  </Badge>
                </div>
              )}
              {assignment.lesson && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <span className="font-medium">Lesson:</span>
                  <Badge variant="outline" className="text-xs">
                    {assignment.lesson.title}
                  </Badge>
                </div>
              )}
            </div>

            {/* Assignment Instructions/Question */}
            {assignment.instructions && (
              <div className="mb-4 p-3 bg-muted/50 rounded-md border">
                <p className="text-sm text-muted-foreground font-medium mb-1">Instructions:</p>
                <p className="text-sm whitespace-pre-wrap">{assignment.instructions}</p>
              </div>
            )}

            {/* Assignment Stats */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                <span>
                  {students.length} student{students.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={pendingCount > 0 ? "text-amber-600 font-medium" : "text-muted-foreground"}>
                  {pendingCount} pending
                </span>
                <span>•</span>
                <span className="text-green-600">
                  {gradedCount} graded
                </span>
              </div>
              {assignment.dueDate && (
                <div
                  className={`flex items-center gap-1.5 ${isPastDue ? "text-red-500 font-medium" : ""}`}
                >
                  <Clock className="h-4 w-4" />
                  <span>
                    {isPastDue ? "Past due: " : "Due: "}
                    {new Date(assignment.dueDate).toLocaleDateString(undefined, { 
                      month: 'short', 
                      day: 'numeric', 
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <span className="font-medium">{assignment.maxPoints}</span>
                <span>points</span>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-start gap-2 shrink-0">
            {pendingCount > 0 && (
              <Badge variant="secondary" className="shrink-0">
                {pendingCount} pending
              </Badge>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(assignment)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onTogglePublish(assignment)}>
                  {assignment.isPublished ? (
                    <>
                      <EyeOff className="h-4 w-4 mr-2" />
                      Unpublish
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Publish
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(assignment)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Student Submissions Section */}
        {students.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <h5 className="text-sm font-semibold mb-3">
              Student Submissions ({students.length})
            </h5>
            <div className="space-y-2">
              {students.map((student) => (
              <div
                key={student.id}
                className="flex items-center justify-between py-2 px-3 rounded-md bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{student.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {student.email}
                    </p>
                  </div>
                  {student.isGraded ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium">
                        {student.submission.grade}/{assignment.maxPoints}
                      </span>
                    </div>
                  ) : (
                    <Badge variant="outline" className="text-amber-600 border-amber-600">
                      Pending
                    </Badge>
                  )}
                </div>
                <Link
                  href={`/instructor/assignments/${assignment.id}/submissions/${student.submission.id}`}
                  className="ml-3"
                >
                  <Button size="sm" variant={student.isGraded ? "outline" : "default"}>
                    {student.isGraded ? "Review" : "Grade"}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
        )}

        {students.length === 0 && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground text-center py-4">
              No submissions yet
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
