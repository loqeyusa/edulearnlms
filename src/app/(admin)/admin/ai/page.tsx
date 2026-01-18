"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { showSuccess, showError } from "@/lib/toast";
import { Brain, Zap, Ban, CheckCircle, Loader2, AlertTriangle } from "lucide-react";

interface InstructorAIData {
  instructorId: string;
  email: string;
  fullName: string;
  totalTokens: number;
  generationCount: number;
  aiDisabled: boolean;
}

export default function AdminAIPage() {
  const queryClient = useQueryClient();
  const [toggleDialog, setToggleDialog] = useState<{
    instructor: InstructorAIData;
    enabling: boolean;
  } | null>(null);
  const [reason, setReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "ai", "usage"],
    queryFn: async () => {
      const response = await adminApi.getAIUsage();
      return response.data;
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (params: { instructorId: string; enabled: boolean; reason?: string }) =>
      adminApi.toggleInstructorAIAccess(params.instructorId, {
        enabled: params.enabled,
        reason: params.reason,
      }),
    onSuccess: (_, variables) => {
      showSuccess(
        variables.enabled ? "AI access enabled for instructor" : "AI access disabled for instructor"
      );
      queryClient.invalidateQueries({ queryKey: ["admin", "ai", "usage"] });
      setToggleDialog(null);
      setReason("");
    },
    onError: () => {
      showError("Failed to update AI access");
    },
  });

  const handleToggle = () => {
    if (!toggleDialog) return;
    toggleMutation.mutate({
      instructorId: toggleDialog.instructor.instructorId,
      enabled: toggleDialog.enabling,
      reason: reason.trim() || undefined,
    });
  };

  const formatTokens = (tokens: number) => {
    if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(2)}M`;
    if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}K`;
    return tokens.toString();
  };

  const disabledInstructors = data?.instructors?.filter((i) => i.aiDisabled) || [];
  const highUsageInstructors =
    data?.instructors?.filter((i) => i.totalTokens > 100000 && !i.aiDisabled) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Usage Monitoring</h1>
        <p className="text-muted-foreground">
          Monitor AI token usage across instructors and manage access controls
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Platform Tokens
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  <span className="text-2xl font-bold">
                    {formatTokens(data?.totalPlatformTokens || 0)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Instructors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-blue-500" />
                  <span className="text-2xl font-bold">
                    {data?.instructors?.filter((i) => !i.aiDisabled).length || 0}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Disabled Access
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Ban className="h-5 w-5 text-red-500" />
                  <span className="text-2xl font-bold">{disabledInstructors.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {highUsageInstructors.length > 0 && (
            <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="h-5 w-5" />
                  High Usage Alert
                </CardTitle>
                <CardDescription>
                  Instructors with over 100K tokens used
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {highUsageInstructors.map((instructor) => (
                    <div
                      key={instructor.instructorId}
                      className="flex items-center justify-between rounded-lg border border-amber-200 bg-white p-3 dark:border-amber-800 dark:bg-amber-950/30"
                    >
                      <div>
                        <span className="font-medium">{instructor.fullName}</span>
                        <span className="ml-2 text-sm text-muted-foreground">
                          ({instructor.email})
                        </span>
                      </div>
                      <Badge variant="secondary">{formatTokens(instructor.totalTokens)} tokens</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {disabledInstructors.length > 0 && (
            <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
                  <Ban className="h-5 w-5" />
                  Disabled AI Access
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {disabledInstructors.map((instructor) => (
                    <div
                      key={instructor.instructorId}
                      className="flex items-center justify-between rounded-lg border border-red-200 bg-white p-3 dark:border-red-800 dark:bg-red-950/30"
                    >
                      <div>
                        <span className="font-medium">{instructor.fullName}</span>
                        <span className="ml-2 text-sm text-muted-foreground">
                          ({instructor.email})
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setToggleDialog({ instructor, enabling: true })
                        }
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Enable Access
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>All Instructors Usage</CardTitle>
              <CardDescription>
                Token usage breakdown by instructor
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!data?.instructors?.length ? (
                <p className="py-8 text-center text-muted-foreground">No AI usage data</p>
              ) : (
                <div className="space-y-4">
                  {data.instructors.map((instructor) => (
                    <div
                      key={instructor.instructorId}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{instructor.fullName}</span>
                          {instructor.aiDisabled && (
                            <Badge variant="destructive">Disabled</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{instructor.email}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Zap className="h-4 w-4" />
                            {formatTokens(instructor.totalTokens)} tokens
                          </span>
                          <span>{instructor.generationCount} generations</span>
                        </div>
                      </div>
                      {instructor.aiDisabled ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setToggleDialog({ instructor, enabling: true })}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Enable
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setToggleDialog({ instructor, enabling: false })}
                        >
                          <Ban className="mr-2 h-4 w-4" />
                          Disable
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={!!toggleDialog} onOpenChange={() => setToggleDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {toggleDialog?.enabling ? "Enable AI Access" : "Disable AI Access"}
            </DialogTitle>
            <DialogDescription>
              {toggleDialog?.enabling
                ? `This will restore AI generation capabilities for ${toggleDialog?.instructor.fullName}.`
                : `This will prevent ${toggleDialog?.instructor.fullName} from using AI generation features. This action is logged.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                Reason {!toggleDialog?.enabling && "(required)"}
              </label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  toggleDialog?.enabling
                    ? "Optional reason for enabling access..."
                    : "Enter reason for disabling AI access..."
                }
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToggleDialog(null)}>
              Cancel
            </Button>
            <Button
              variant={toggleDialog?.enabling ? "default" : "destructive"}
              onClick={handleToggle}
              disabled={
                (!toggleDialog?.enabling && !reason.trim()) || toggleMutation.isPending
              }
            >
              {toggleMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {toggleDialog?.enabling ? "Enable Access" : "Disable Access"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
