"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  User,
  Clock,
  FileText,
  Download,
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { instructorApi } from "@/lib/api/instructor";
import type { InstructorAssignment, AssignmentSubmission } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function SubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params.id as string;
  const submissionId = params.submissionId as string;

  const [assignment, setAssignment] = useState<InstructorAssignment | null>(null);
  const [submission, setSubmission] = useState<AssignmentSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [gradeScore, setGradeScore] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [grading, setGrading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignmentRes, submissionsRes] = await Promise.all([
          instructorApi.getAssignment(assignmentId),
          instructorApi.getSubmissions(assignmentId),
        ]);

        // Handle nested assignment response
        const assignmentData = (assignmentRes as any).data?.data || 
                              (assignmentRes as any).data || 
                              assignmentRes;
        
        // Handle nested submissions response
        const submissionsData = (submissionsRes as any).data?.data || 
                               (submissionsRes as any).data?.submissions || 
                               (submissionsRes as any).data || 
                               [];
        
        const submissions = Array.isArray(submissionsData) ? submissionsData : [];
        
        const foundSubmission = submissions.find(
          (s: AssignmentSubmission) => s.id === submissionId
        );

        if (!foundSubmission) {
          toast.error("Submission not found");
          router.push("/instructor/assignments");
          return;
        }

        setAssignment(assignmentData);
        setSubmission(foundSubmission);
        // Use grade property from backend
        const currentGrade = (foundSubmission as any).grade || foundSubmission.score;
        setGradeScore(currentGrade?.toString() || "");
        setGradeFeedback(foundSubmission.feedback || "");
      } catch (error) {
        console.error("Failed to fetch submission:", error);
        toast.error("Failed to load submission");
        router.push("/instructor/assignments");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [assignmentId, submissionId, router]);

  const handleGrade = async () => {
    if (!submission || !assignment) return;

    const score = parseInt(gradeScore);
    if (isNaN(score) || score < 0 || score > assignment.maxPoints) {
      toast.error(`Score must be between 0 and ${assignment.maxPoints}`);
      return;
    }

    setGrading(true);
    try {
      await instructorApi.gradeSubmission(submission.id, {
        score,
        feedback: gradeFeedback,
      });

      // Update submission with both grade and score for compatibility
      setSubmission({
        ...submission,
        grade: score,
        score: score,
        feedback: gradeFeedback,
        status: "GRADED",
        gradedAt: new Date().toISOString(),
      });

      toast.success("Grade submitted successfully! Student has been notified.");
    } catch (error) {
      console.error("Failed to grade submission:", error);
      toast.error("Failed to grade submission");
    } finally {
      setGrading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!assignment || !submission) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <p className="text-muted-foreground">Submission not found</p>
        <Button variant="link" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    );
  }

  const isGraded = submission.grade !== null && submission.grade !== undefined;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Button
        variant="ghost"
        onClick={() => router.push("/instructor/assignments")}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Assignments
      </Button>

      <div>
        <h1 className="text-2xl font-bold">{assignment.title}</h1>
        <p className="text-muted-foreground mt-1">
          Student Submission - {submission.student?.fullName}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Submission Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {submission.student?.fullName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {new Date(submission.submittedAt).toLocaleString()}
                  </span>
                </div>
                {isGraded ? (
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    Graded
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-amber-600 border-amber-600">
                    Pending
                  </Badge>
                )}
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Student Email</h3>
                <p className="text-sm text-muted-foreground">
                  {submission.student?.email}
                </p>
              </div>

              {submission.textContent && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Text Submission
                  </h3>
                  <div 
                    className="bg-muted/50 rounded-lg p-4 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: submission.textContent }}
                  />
                </div>
              )}

              {submission.fileUrls && submission.fileUrls.length > 0 && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Attached Files</h3>
                  <div className="space-y-2">
                    {submission.fileUrls.map((url, index) => (
                      <a
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {url.split("/").pop() || `File ${index + 1}`}
                          </span>
                        </div>
                        <Download className="h-4 w-4 text-muted-foreground" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {assignment.instructions && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-2">Assignment Instructions</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {assignment.instructions}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Grade Submission</CardTitle>
              <CardDescription>
                Maximum points: {assignment.maxPoints}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="score">Score (out of {assignment.maxPoints})</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="score"
                    type="number"
                    min={0}
                    max={assignment.maxPoints}
                    value={gradeScore}
                    onChange={(e) => setGradeScore(e.target.value)}
                    placeholder={`0 - ${assignment.maxPoints}`}
                    disabled={grading}
                    className="flex-1"
                  />
                  {gradeScore && !isNaN(parseInt(gradeScore)) && (
                    <span className="text-sm font-medium text-muted-foreground whitespace-nowrap min-w-[50px] text-right">
                      {Math.round((parseInt(gradeScore) / assignment.maxPoints) * 100)}%
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedback">Feedback for Student</Label>
                <Textarea
                  id="feedback"
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  placeholder="Provide detailed feedback to help the student improve. This will be sent to the student along with their grade."
                  rows={6}
                  disabled={grading}
                  className="resize-none"
                />
              </div>

              <Button
                onClick={handleGrade}
                disabled={grading || !gradeScore}
                className="w-full"
              >
                {grading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Grading...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    {isGraded ? "Update Grade" : "Submit Grade"}
                  </>
                )}
              </Button>

              {isGraded && (
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium text-muted-foreground mb-2">
                    Current Grade
                  </p>
                  <div className="text-3xl font-bold text-center">
                    {submission.grade}/{assignment.maxPoints}
                  </div>
                  <p className="text-center text-sm text-muted-foreground mt-1">
                    {Math.round(
                      ((submission.grade || 0) / assignment.maxPoints) * 100
                    )}
                    %
                  </p>
                  {submission.gradedAt && (
                    <p className="text-center text-xs text-muted-foreground mt-2">
                      Graded on{" "}
                      {new Date(submission.gradedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assignment Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {assignment.dueDate && (
                <div>
                  <p className="text-muted-foreground">Due Date</p>
                  <p className="font-medium">
                    {new Date(assignment.dueDate).toLocaleDateString()}
                  </p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Resubmission Allowed</p>
                <p className="font-medium">
                  {assignment.allowResubmission ? "Yes" : "No"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
