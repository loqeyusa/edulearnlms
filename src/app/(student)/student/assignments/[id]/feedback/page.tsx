"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, CheckCircle2 } from "lucide-react";
import { assignmentsApi, type Assignment, type AssignmentSubmission } from "@/lib/api/assignments";

export default function AssignmentFeedbackPage() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params.id as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<AssignmentSubmission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch assignment details
        const assignmentRes = await assignmentsApi.getAssignment(assignmentId);
        console.log('Feedback Page - Assignment Response:', assignmentRes);
        
        const assignmentData = (assignmentRes as any).data?.data || (assignmentRes as any).data || assignmentRes;
        console.log('Feedback Page - Assignment Data:', assignmentData);
        setAssignment(assignmentData);

        // Fetch submissions
        const submissionsRes = await assignmentsApi.getMySubmissions(assignmentId);
        console.log('Feedback Page - Submissions Response:', submissionsRes);
        
        const submissionsData = (submissionsRes as any).data?.data?.data || 
                               (submissionsRes as any).data?.data?.submissions || 
                               (submissionsRes as any).data?.submissions || 
                               (submissionsRes as any).data?.data || 
                               (submissionsRes as any).data || 
                               [];
        console.log('Feedback Page - Submissions Data:', submissionsData);

        if (Array.isArray(submissionsData) && submissionsData.length > 0) {
          const gradedSubmission = submissionsData[0];
          console.log('Feedback Page - Graded Submission:', gradedSubmission);
          setSubmission(gradedSubmission);
        } else {
          console.error('No submissions found');
        }
      } catch (error) {
        console.error("Error fetching feedback:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [assignmentId]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">Loading feedback...</p>
        </div>
      </div>
    );
  }

  if (!assignment || !submission) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No feedback available for this assignment.
            </p>
            <div className="flex justify-center mt-4">
              <Button onClick={() => router.push("/student/assignments")}>
                Back to Assignments
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const score = submission.grade || submission.score || 0;
  const maxPoints = assignment.maxPoints || 100;
  const percentage = maxPoints > 0 ? Math.round((score / maxPoints) * 100) : 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.push("/student/assignments")}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Assignments
        </Button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{assignment.title}</h1>
            <p className="text-muted-foreground mt-1">Assignment Feedback</p>
          </div>
          <Badge className="bg-green-500 hover:bg-green-600">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Graded
          </Badge>
        </div>
      </div>

      {/* Score Banner */}
      <Card className="mb-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Your Score</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-green-600">
                  {score}/{maxPoints}
                </span>
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {percentage}%
                </Badge>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Graded on</p>
              <p className="font-medium">
                {new Date(submission.gradedAt || '').toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Your Submission */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Your Submission</CardTitle>
          <p className="text-sm text-muted-foreground">
            Submitted on {new Date(submission.submittedAt || '').toLocaleString()}
          </p>
        </CardHeader>
        <CardContent>
          {submission.textContent && (
            <div 
              className="prose max-w-none mb-4"
              dangerouslySetInnerHTML={{ __html: submission.textContent }}
            />
          )}

          {submission.fileUrls && submission.fileUrls.length > 0 && (
            <div className="mt-4">
              <p className="font-medium mb-2">Attached Files:</p>
              <div className="space-y-2">
                {submission.fileUrls.map((url, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  >
                    <span className="text-sm truncate max-w-md">
                      {url.split('/').pop() || `File ${index + 1}`}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(url, '_blank')}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instructor Feedback */}
      <Card>
        <CardHeader>
          <CardTitle>Instructor Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          {submission.feedback ? (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm whitespace-pre-wrap">{submission.feedback}</p>
              </div>
              
              {submission.gradedBy && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Graded by Instructor</span>
                  <span>•</span>
                  <span>{new Date(submission.gradedAt || '').toLocaleString()}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-muted-foreground">No feedback provided</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
