"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, BookOpen, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { authApi } from "@/lib/api";
import { showSuccess, showError } from "@/lib/toast";
import type { AxiosError } from "axios";
import type { ApiError } from "@/lib/api";

const EXPERTISE_OPTIONS = [
  "Programming",
  "Data Science",
  "Web Development",
  "Mobile Development",
  "Machine Learning",
  "Cloud Computing",
  "Cybersecurity",
  "Design",
  "Business",
  "Marketing",
  "Mathematics",
  "Science",
  "Languages",
];

function InstructorProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [formData, setFormData] = useState({
    bio: "",
    experience: "",
    qualifications: "",
    linkedinUrl: "",
    expertise: [] as string[],
  });

  useEffect(() => {
    if (!userId) {
      router.replace("/signup");
    }
  }, [userId, router]);

  const toggleExpertise = (expertise: string) => {
    setFormData((prev) => ({
      ...prev,
      expertise: prev.expertise.includes(expertise)
        ? prev.expertise.filter((e) => e !== expertise)
        : [...prev.expertise, expertise],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    if (!formData.bio.trim()) {
      setError("Please provide a bio about yourself");
      return;
    }

    if (formData.expertise.length === 0) {
      setError("Please select at least one area of expertise");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await authApi.completeInstructorProfile({
        userId,
        bio: formData.bio,
        experience: formData.experience || undefined,
        qualifications: formData.qualifications || undefined,
        linkedinUrl: formData.linkedinUrl || undefined,
        expertise: formData.expertise,
      });

      showSuccess("Profile submitted for review!");
      setIsCompleted(true);
    } catch (err) {
      const axiosError = err as AxiosError<ApiError>;
      const message =
        axiosError.response?.data?.message || "Failed to complete profile. Please try again.";
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!userId) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isCompleted) {
    return (
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
            <Clock className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          </div>
          <CardTitle>Application Submitted</CardTitle>
          <CardDescription>Your instructor application is pending review</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-muted/50 p-4 text-center">
            <p className="text-sm text-muted-foreground">
              An administrator will review your application and approve your account. You will be
              notified via email once your account is activated.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm">Email verified</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm">Profile completed</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-500" />
              <span className="text-sm">Awaiting admin approval</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button variant="outline" className="w-full" onClick={() => router.push("/login")}>
            Go to Login
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            You can log in after your account is approved by an administrator
          </p>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <BookOpen className="h-8 w-8 text-primary" />
        </div>
        <CardTitle>Instructor Profile</CardTitle>
        <CardDescription>
          Tell us about your teaching experience and expertise
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              Instructor accounts require admin approval. You'll be notified once approved.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label htmlFor="bio">
              Bio <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="bio"
              placeholder="Tell students about yourself and your teaching style..."
              value={formData.bio}
              onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
              disabled={isLoading}
              className="min-h-[100px]"
              maxLength={1000}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>
              Areas of Expertise <span className="text-destructive">*</span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {EXPERTISE_OPTIONS.map((expertise) => (
                <Badge
                  key={expertise}
                  variant={formData.expertise.includes(expertise) ? "default" : "outline"}
                  className="cursor-pointer transition-colors"
                  onClick={() => !isLoading && toggleExpertise(expertise)}
                >
                  {expertise}
                </Badge>
              ))}
            </div>
            {formData.expertise.length === 0 && (
              <p className="text-xs text-muted-foreground">Select at least one</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="experience">Teaching Experience (optional)</Label>
            <Textarea
              id="experience"
              placeholder="Describe your teaching or industry experience..."
              value={formData.experience}
              onChange={(e) => setFormData((prev) => ({ ...prev, experience: e.target.value }))}
              disabled={isLoading}
              className="min-h-[80px]"
              maxLength={1000}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="qualifications">Qualifications (optional)</Label>
            <Textarea
              id="qualifications"
              placeholder="List your degrees, certifications, or relevant qualifications..."
              value={formData.qualifications}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, qualifications: e.target.value }))
              }
              disabled={isLoading}
              className="min-h-[80px]"
              maxLength={1000}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="linkedinUrl">LinkedIn URL (optional)</Label>
            <Input
              id="linkedinUrl"
              type="url"
              placeholder="https://linkedin.com/in/yourprofile"
              value={formData.linkedinUrl}
              onChange={(e) => setFormData((prev) => ({ ...prev, linkedinUrl: e.target.value }))}
              disabled={isLoading}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !formData.bio.trim() || formData.expertise.length === 0}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting application...
              </>
            ) : (
              "Submit Application"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function InstructorProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[200px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <InstructorProfileContent />
    </Suspense>
  );
}
