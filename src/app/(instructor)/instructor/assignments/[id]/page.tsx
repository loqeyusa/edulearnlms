"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  FileText,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Send,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { instructorApi } from "@/lib/api/instructor";
import type { InstructorAssignment, AssignmentSubmission } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function AssignmentGradingPage() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params.id as string;

  const [assignment, setAssignment] = useState<InstructorAssignment | null>(null);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedSubmission, setSelectedSubmission] = useState<AssignmentSubmission | null>(null);
  const [gradeScore, setGradeScore] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [grading, setGrading] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [assignmentRes, submissionsRes] = await Promise.all([
        instructorApi.getAssignment(assignmentId),
        instructorApi.getSubmissions(assignmentId),
      ]);
      
      // Handle nested response structure
      const assignmentData = (assignmentRes as any).data?.data || (assignmentRes as any).data || assignmentRes;
      const submissionsData = (submissionsRes as any).data?.data || (submissionsRes as any).data?.submissions || (submissionsRes as any).data || [];
      
      setAssignment(assignmentData);
      setSubmissions(Array.isArray(submissionsData) ? submissionsData : []);
    } catch (error) {
      console.error("Failed to fetch assignment:", error);
      toast.error("Failed to load assignment");
    } finally {
      setLoading(false);
    }
  }, [assignmentId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSelectSubmission = (submission: AssignmentSubmission) => {
    setSelectedSubmission(submission);
    // Use 'grade' property from API (score is an alias)
    const currentGrade = (submission as any).grade || submission.score;
    setGradeScore(currentGrade?.toString() || "");
    setGradeFeedback(submission.feedback || "");
  };

  const handleGrade = async () => {
    if (!selectedSubmission) return;

    const score = parseInt(gradeScore);
    if (isNaN(score) || score < 0 || score > (assignment?.maxPoints || 100)) {
      toast.error(`Score must be between 0 and ${assignment?.maxPoints || 100}`);
      return;
    }

    setGrading(true);
    try {
      const res = await instructorApi.gradeSubmission(selectedSubmission.id, {
        score,
        feedback: gradeFeedback,
      });

      // Update submissions list with new grade
      const updatedSubmissions = submissions.map((s) =>
        s.id === selectedSubmission.id
          ? { ...s, score, grade: score, feedback: gradeFeedback, status: "GRADED" as const }
          : s
      );
      setSubmissions(updatedSubmissions);
      
      // Update selected submission
      setSelectedSubmission({
        ...selectedSubmission,
        score,
        grade: score,
        feedback: gradeFeedback,
        status: "GRADED",
      });
      
      toast.success("Submission graded successfully!");
    } catch (error) {
      toast.error("Failed to grade submission");
    } finally {
      setGrading(false);
    }
  };

  const pendingSubmissions = submissions.filter((s) => s.status !== "GRADED");
  const gradedSubmissions = submissions.filter((s) => s.status === "GRADED");

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <p className="text-muted-foreground">Assignment not found</p>
        <Button variant="link" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.push("/instructor/assignments")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Assignments
      </Button>

      <div>
        <h1 className="text-2xl font-bold">{assignment.title}</h1>
        <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
          <span>Max Points: {assignment.maxPoints}</span>
          {assignment.dueDate && (
            <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
          )}
          <span>{submissions.length} submissions</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Tabs defaultValue="pending">
            <TabsList>
              <TabsTrigger value="pending">
                Pending ({pendingSubmissions.length})
              </TabsTrigger>
              <TabsTrigger value="graded">
                Graded ({gradedSubmissions.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-2 mt-4">
              {pendingSubmissions.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No pending submissions
                  </CardContent>
                </Card>
              ) : (
                pendingSubmissions.map((submission) => (
                  <SubmissionCard
                    key={submission.id}
                    submission={submission}
                    selected={selectedSubmission?.id === submission.id}
                    onClick={() => handleSelectSubmission(submission)}
                  />
                ))
              )}
            </TabsContent>

            <TabsContent value="graded" className="space-y-2 mt-4">
              {gradedSubmissions.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No graded submissions
                  </CardContent>
                </Card>
              ) : (
                gradedSubmissions.map((submission) => (
                  <SubmissionCard
                    key={submission.id}
                    submission={submission}
                    selected={selectedSubmission?.id === submission.id}
                    onClick={() => handleSelectSubmission(submission)}
                  />
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div>
          {selectedSubmission ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {selectedSubmission.student?.fullName || "Student"}
                  </CardTitle>
                  <Badge
                    variant={
                      selectedSubmission.status === "GRADED"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {selectedSubmission.status}
                  </Badge>
                </div>
                <CardDescription>
                  Submitted{" "}
                  {new Date(selectedSubmission.submittedAt).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {selectedSubmission.textContent && (
                  <div className="space-y-2">
                    <h4 className="font-medium">Submission</h4>
                    <div 
                      className="rounded-lg border p-4 bg-muted/50 prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: selectedSubmission.textContent }}
                    />
                  </div>
                )}

                {selectedSubmission.fileUrls && selectedSubmission.fileUrls.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium">Attached Files</h4>
                    <div className="space-y-2">
                      {selectedSubmission.fileUrls.map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                          <FileText className="h-4 w-4" />
                          File {idx + 1}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t pt-4 space-y-4">
                  <h4 className="font-medium text-lg">Grading</h4>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Score (out of {assignment.maxPoints})
                    </label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        placeholder="Enter score"
                        value={gradeScore}
                        onChange={(e) => setGradeScore(e.target.value)}
                        min={0}
                        max={assignment.maxPoints}
                        className="flex-1"
                      />
                      {gradeScore && !isNaN(parseInt(gradeScore)) && (
                        <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                          {Math.round((parseInt(gradeScore) / assignment.maxPoints) * 100)}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Feedback
                    </label>
                    <textarea
                      className="w-full rounded-md border border-input bg-background p-3 min-h-[120px] text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 resize-none"
                      placeholder="Provide detailed feedback to help the student improve..."
                      value={gradeFeedback}
                      onChange={(e) => setGradeFeedback(e.target.value)}
                    />
                  </div>
                  <Button
                    onClick={handleGrade}
                    disabled={grading || !gradeScore}
                    className="w-full"
                    size="lg"
                  >
                    {grading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving Grade...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        {selectedSubmission.status === "GRADED"
                          ? "Update Grade"
                          : "Submit Grade"}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  Select a submission to review
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function SubmissionCard({
  submission,
  selected,
  onClick,
}: {
  submission: AssignmentSubmission;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <Card
      className={`cursor-pointer transition-colors ${
        selected ? "border-primary ring-1 ring-primary" : "hover:bg-muted/50"
      }`}
      onClick={onClick}
    >
      <CardContent className="py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">
                {submission.student?.fullName || "Student"}
              </p>
              <p className="text-sm text-muted-foreground">
                {new Date(submission.submittedAt).toLocaleString()}
              </p>
            </div>
          </div>
          {submission.status === "GRADED" ? (
            <div className="text-right">
              <div className="flex items-center gap-1 text-green-600">
                <CheckCircle2 className="h-4 w-4" />
                <span className="font-medium">{(submission as any).grade || submission.score}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">points</p>
            </div>
          ) : (
            <Badge variant="secondary">Pending</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
