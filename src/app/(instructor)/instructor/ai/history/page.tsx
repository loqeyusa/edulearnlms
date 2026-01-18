"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  ClipboardList,
  Loader2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { instructorApi } from "@/lib/api/instructor";
import type { AIUsageResponse } from "@/lib/api/instructor";
import { toast } from "@/lib/toast";

export default function InstructorAIHistoryPage() {
  const router = useRouter();
  const [usage, setUsage] = useState<AIUsageResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usageRes = await instructorApi.getAIUsage().catch(() => ({ data: null }));
        setUsage(usageRes.data);
      } catch (error) {
        console.error("Failed to fetch usage:", error);
        toast.error("Failed to load usage data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
        <Button variant="ghost" onClick={() => router.push("/instructor/ai")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to AI Tools
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold">Usage Summary</h1>
        <p className="text-muted-foreground">
          View your AI generation usage
        </p>
      </div>

      {usage ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Tokens Used</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{usage.totalTokensUsed.toLocaleString()}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Generations</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{usage.totalGenerations}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-500" />
                Notes Generated
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{usage.breakdown.notes.count}</p>
              <p className="text-xs text-muted-foreground">
                {usage.breakdown.notes.tokens.toLocaleString()} tokens
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-purple-500" />
                Quizzes Generated
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{usage.breakdown.quiz.count}</p>
              <p className="text-xs text-muted-foreground">
                {usage.breakdown.quiz.tokens.toLocaleString()} tokens
              </p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No usage data available</p>
            <Button
              variant="link"
              className="mt-2"
              onClick={() => router.push("/instructor/ai")}
            >
              Generate your first content
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
