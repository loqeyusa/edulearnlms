"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FileText,
  Upload,
  X,
  Loader2,
  Calendar,
  Award,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  FileVideo,
  FileImage,
  File,
  User,
  Download,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { assignmentsApi, storageApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { RichTextEditor } from "@/components/assignment/rich-text-editor";
import type {
  Assignment,
  AssignmentSubmission,
} from "@/lib/api/assignments";

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export default function AssignmentSubmitPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const assignmentId = params.id as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<AssignmentSubmission | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Submission data
  const [textContent, setTextContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileUrls, setFileUrls] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignmentRes, submissionsRes] = await Promise.all([
          assignmentsApi.getAssignment(assignmentId),
          assignmentsApi.getMySubmissions(assignmentId),
        ]);

        console.log('Assignment Response:', assignmentRes);
        
        const assignmentData =
          (assignmentRes as any).data?.data ||
          (assignmentRes as any).data;
        
        console.log('Extracted Assignment Data:', assignmentData);
        
        if (!assignmentData) {
          throw new Error('No assignment data received from server');
        }
        
        setAssignment(assignmentData);

        const submissionsData =
          (submissionsRes as any).data?.data?.submissions ||
          (submissionsRes as any).data?.submissions ||
          [];

        console.log('Submissions Data:', submissionsData);

        if (submissionsData.length > 0) {
          const latestSubmission = submissionsData[0];
          console.log('Latest Submission:', latestSubmission);
          console.log('Submission Status:', latestSubmission.status);
          console.log('Submission Grade:', latestSubmission.grade || latestSubmission.score);
          
          setSubmission(latestSubmission);
          if (latestSubmission.textContent) {
            setTextContent(latestSubmission.textContent);
          }
          if (latestSubmission.fileUrls && latestSubmission.fileUrls.length > 0) {
            setFileUrls(latestSubmission.fileUrls);
          }
        }
      } catch (error) {
        console.error("Failed to fetch assignment:", error);
        toast({
          title: "Error",
          description: "Failed to load assignment. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (assignmentId) {
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: "File too large",
        description: "Maximum file size is 25MB",
        variant: "destructive",
      });
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Only PDF, Word documents, and videos are allowed",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileUrls([]);
  };

  const handleSubmit = async () => {
    if (!textContent && !selectedFile && fileUrls.length === 0) {
      toast({
        title: "Nothing to submit",
        description: "Please add content or upload a file",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      let uploadedFileUrls = fileUrls;

      // Upload file if selected
      if (selectedFile) {
        setUploadProgress(10);
        const uploadedFileUrl = await storageApi.uploadFile(selectedFile);
        uploadedFileUrls = [uploadedFileUrl];
        setUploadProgress(50);
      }

      // Submit assignment
      const submissionData = {
        textContent: textContent || undefined,
        fileUrls: uploadedFileUrls.length > 0 ? uploadedFileUrls : undefined,
      };

      console.log('Submitting assignment with data:', submissionData);
      
      setUploadProgress(75);
      await assignmentsApi.submit(assignmentId, submissionData);
      setUploadProgress(100);

      toast({
        title: "Assignment submitted",
        description: "Your assignment has been submitted successfully",
      });

      // Redirect back to assignments page
      router.push("/student/assignments");
    } catch (error: any) {
      console.error("Failed to submit assignment:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          "Failed to submit assignment. Please try again.";
      
      toast({
        title: "Submission failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    if (["mp4", "mov", "avi"].includes(ext || "")) {
      return <FileVideo className="h-5 w-5" />;
    }
    if (["jpg", "jpeg", "png", "gif"].includes(ext || "")) {
      return <FileImage className="h-5 w-5" />;
    }
    return <File className="h-5 w-5" />;
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Assignment not found</h3>
        <p className="text-muted-foreground text-center mb-4">
          The assignment you're looking for doesn't exist or you don't have access to it.
        </p>
        <Button onClick={() => router.push("/student/assignments")}>
          Back to Assignments
        </Button>
      </div>
    );
  }

  const dueDate = assignment.dueDate ? new Date(assignment.dueDate) : null;
  const isOverdue = dueDate && new Date() > dueDate;
  const isSubmitted = submission?.status === "SUBMITTED";
  // Check both status field and presence of grade/score for graded assignments
  const isGraded = submission?.status === "GRADED" || 
                   (submission && (submission.grade !== null && submission.grade !== undefined)) ||
                   (submission && (submission.score !== null && submission.score !== undefined));
  
  console.log('Assignment Page - isGraded:', isGraded, 'submission:', submission);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          onClick={() => router.push("/student/assignments")}
          className="mb-4"
        >
          ← Back to Assignments
        </Button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              {assignment.title}
            </h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2 flex-wrap">
              <div className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                <span>{assignment.courseTitle}</span>
              </div>
              {assignment.lessonTitle && (
                <>
                  <span>•</span>
                  <span>{assignment.lessonTitle}</span>
                </>
              )}
            </div>
          </div>
          {isGraded && submission?.score !== undefined && (
            <Badge className="bg-green-600 text-lg px-4 py-2">
              {submission.score}/{assignment.maxPoints}
            </Badge>
          )}
        </div>
      </div>

      {/* Assignment Details */}
      <Card>
        <CardHeader>
          <CardTitle>Assignment Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Instructions</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {assignment.instructions || 'No instructions provided'}
            </p>
          </div>

          <div className="flex gap-6 text-sm">
            {dueDate && (
              <div
                className={`flex items-center gap-1 ${isOverdue && !isSubmitted ? "text-red-600 dark:text-red-400 font-medium" : ""}`}
              >
                <Calendar className="h-4 w-4" />
                <span>
                  Due:{" "}
                  {dueDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Award className="h-4 w-4" />
              <span>{assignment.maxPoints} points</span>
            </div>
          </div>

          {isOverdue && !isSubmitted && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This assignment is overdue. Late submissions may receive reduced
                credit.
              </AlertDescription>
            </Alert>
          )}

          {isSubmitted && !isGraded && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Assignment submitted on{" "}
                {submission?.submittedAt &&
                  new Date(submission.submittedAt).toLocaleDateString()}
                . Awaiting grading.
              </AlertDescription>
            </Alert>
          )}

          {isGraded && submission && (
            <div className="bg-green-50 dark:bg-green-950 border-2 border-green-200 dark:border-green-800 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                  <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">Assignment Graded</h3>
                </div>
                <Badge className="bg-green-600 text-white text-lg px-4 py-2">
                  {submission.score}/{assignment.maxPoints} ({Math.round((submission.score! / assignment.maxPoints) * 100)}%)
                </Badge>
              </div>
              <div className="grid gap-3 text-sm">
                <div>
                  <span className="font-medium text-green-900 dark:text-green-100">Graded on: </span>
                  <span className="text-green-700 dark:text-green-300">
                    {submission.gradedAt && new Date(submission.gradedAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Graded Submission View - Show when assignment is graded */}
      {isGraded && submission && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Your Submission</CardTitle>
              <CardDescription>
                Submitted on {new Date(submission.submittedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {submission.textContent && (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Text Submission
                  </h4>
                  <div 
                    className="bg-muted/50 rounded-lg p-4 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: submission.textContent }}
                  />
                </div>
              )}

              {submission.fileUrls && submission.fileUrls.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Attached Files</h4>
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
                          {getFileIcon(url.split("/").pop() || "")}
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
            </CardContent>
          </Card>

          <Card className="border-green-200 dark:border-green-800">
            <CardHeader className="bg-green-50 dark:bg-green-950">
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-green-600" />
                Instructor Feedback & Grade
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Your Score</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-green-600">
                      {submission.score}
                    </span>
                    <span className="text-2xl text-muted-foreground">/ {assignment.maxPoints}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground mb-1">Percentage</p>
                  <div className="text-4xl font-bold text-green-600">
                    {Math.round((submission.score! / assignment.maxPoints) * 100)}%
                  </div>
                </div>
              </div>

              {submission.feedback && (
                <div>
                  <h4 className="font-semibold mb-3 text-base">Instructor Comments</h4>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {submission.feedback}
                    </p>
                  </div>
                </div>
              )}

              {!submission.feedback && (
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    No additional feedback provided
                  </p>
                </div>
              )}

              <div className="border-t pt-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">Graded by Instructor</p>
                    <p className="text-muted-foreground">
                      {submission.gradedAt && new Date(submission.gradedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Submission Form - Only show if not graded */}
      {!isGraded && (
        <Card>
          <CardHeader>
            <CardTitle>Your Submission</CardTitle>
            <CardDescription>
              Submit your work by typing or uploading a file (max 25MB)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="text" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="text">Type Assignment</TabsTrigger>
                <TabsTrigger value="file">Upload File</TabsTrigger>
              </TabsList>

              <TabsContent value="text" className="space-y-4 mt-4">
                <RichTextEditor
                  content={textContent}
                  onChange={setTextContent}
                  placeholder="Start typing your assignment here..."
                />
              </TabsContent>

              <TabsContent value="file" className="space-y-4 mt-4">
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  {selectedFile || fileUrls.length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          {getFileIcon(
                            selectedFile?.name || fileUrls[0]?.split("/").pop() || ""
                          )}
                          <div className="text-left">
                            <p className="font-medium text-sm">
                              {selectedFile?.name ||
                                fileUrls[0]?.split("/").pop() ||
                                "Uploaded file"}
                            </p>
                            {selectedFile && (
                              <p className="text-xs text-muted-foreground">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleRemoveFile}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-sm font-medium mb-2">
                        Upload your assignment
                      </p>
                      <p className="text-xs text-muted-foreground mb-4">
                        PDF, Word, or Video files (max 25MB)
                      </p>
                      <div>
                        <input
                          type="file"
                          id="file-upload"
                          className="hidden"
                          accept=".pdf,.doc,.docx,.mp4,.mov,.avi"
                          onChange={handleFileSelect}
                        />
                        <Button
                          variant="outline"
                          type="button"
                          onClick={() => document.getElementById('file-upload')?.click()}
                        >
                          Choose File
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2 mt-6">
              <Button
                onClick={handleSubmit}
                disabled={submitting || (!textContent && !selectedFile && fileUrls.length === 0)}
                className="flex-1"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : isSubmitted ? (
                  "Resubmit Assignment"
                ) : (
                  "Submit Assignment"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/student/assignments")}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
