"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Upload,
  X,
  Loader2,
  CheckCircle2,
  Clock,
  MessageSquare,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { assignmentsApi, storageApi } from "@/lib/api";
import type { Assignment, AssignmentSubmission } from "@/lib/api/assignments";
import { toast } from "@/lib/toast";

export default function AssignmentPage() {
  const params = useParams();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const assignmentId = params.id as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [textContent, setTextContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignmentRes, submissionsRes] = await Promise.all([
          assignmentsApi.getAssignment(assignmentId),
          assignmentsApi.getMySubmissions(assignmentId).catch(() => ({
            data: { submissions: [] },
          })),
        ]);

        setAssignment(assignmentRes.data);
        setSubmissions(submissionsRes.data.submissions || []);
      } catch (error) {
        console.error("Failed to fetch assignment:", error);
        toast.error("Failed to load assignment");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [assignmentId]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...selectedFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!textContent.trim() && files.length === 0) {
      toast.error("Please provide text content or upload files");
      return;
    }

    setSubmitting(true);
    try {
      let fileUrls: string[] = [];

      if (files.length > 0) {
        setUploading(true);
        fileUrls = await Promise.all(
          files.map((file) => storageApi.uploadFile(file))
        );
        setUploading(false);
      }

      const submission = await assignmentsApi.submit(assignmentId, {
        textContent: textContent.trim() || undefined,
        fileUrls: fileUrls.length > 0 ? fileUrls : undefined,
      });

      setSubmissions((prev) => [submission.data, ...prev]);
      setTextContent("");
      setFiles([]);
      toast.success("Assignment submitted successfully!");
    } catch (error) {
      toast.error("Failed to submit assignment");
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isPastDue = assignment
    ? new Date(assignment.dueDate) < new Date()
    : false;
  const latestSubmission = submissions[0];
  const isGraded = latestSubmission?.status === "GRADED";
  const canSubmit =
    !isPastDue ||
    (assignment?.allowResubmission && !isGraded) ||
    !latestSubmission;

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
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div>
        <h1 className="text-2xl font-bold">{assignment.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>Due: {formatDate(assignment.dueDate)}</span>
          </div>
          <div className="flex items-center gap-1">
            <FileText className="h-4 w-4" />
            <span>{assignment.maxPoints} points</span>
          </div>
          {isPastDue && (
            <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900 dark:text-red-200">
              Past Due
            </span>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="prose prose-sm max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: assignment.instructions }}
          />
        </CardContent>
      </Card>

      {isGraded && latestSubmission && (
        <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              <CardTitle className="text-green-800 dark:text-green-200">
                Graded
              </CardTitle>
            </div>
            <CardDescription className="text-green-700 dark:text-green-300">
              Graded on {formatDate(latestSubmission.gradedAt || "")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-green-700 dark:text-green-300">Score</span>
              <span className="text-2xl font-bold text-green-800 dark:text-green-200">
                {latestSubmission.score} / {assignment.maxPoints}
              </span>
            </div>
            {latestSubmission.feedback && (
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-green-800 dark:text-green-200">
                  <MessageSquare className="h-4 w-4" />
                  Instructor Feedback
                </div>
                <p className="mt-2 rounded-lg bg-white p-4 text-sm dark:bg-green-900">
                  {latestSubmission.feedback}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {latestSubmission && !isGraded && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <CardTitle className="text-amber-800 dark:text-amber-200">
                Submitted
              </CardTitle>
            </div>
            <CardDescription className="text-amber-700 dark:text-amber-300">
              Submitted on {formatDate(latestSubmission.submittedAt || "")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-700 dark:text-amber-300">
              Your submission is pending review.
            </p>
          </CardContent>
        </Card>
      )}

      {canSubmit && (
        <Card>
          <CardHeader>
            <CardTitle>
              {latestSubmission ? "Resubmit" : "Submit"} Your Work
            </CardTitle>
            <CardDescription>
              Provide your answer as text or upload files
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="content">Text Content</Label>
              <textarea
                id="content"
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Enter your answer here..."
                className="min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={submitting}
              />
            </div>

            <div className="space-y-2">
              <Label>Attachments</Label>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                disabled={submitting}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={submitting}
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload Files
              </Button>

              {files.length > 0 && (
                <div className="mt-2 space-y-2">
                  {files.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg border p-2"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm truncate max-w-[200px]">
                          {file.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFile(idx)}
                        disabled={submitting}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button
              onClick={handleSubmit}
              disabled={
                submitting || (!textContent.trim() && files.length === 0)
              }
              className="w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {uploading ? "Uploading files..." : "Submitting..."}
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Submit Assignment
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {submissions.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Submission History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {submissions.slice(1).map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="text-sm font-medium">
                      Submitted {formatDate(sub.submittedAt || "")}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {sub.status.toLowerCase()}
                    </p>
                  </div>
                  {sub.score !== undefined && (
                    <span className="font-medium">
                      {sub.score} / {assignment.maxPoints}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
