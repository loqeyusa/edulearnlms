"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { showSuccess, showError } from "@/lib/toast";
import { Bell, Send, Users, GraduationCap, BookOpen, Loader2, CheckCircle } from "lucide-react";

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState<string>("ALL");
  const [lastBroadcast, setLastBroadcast] = useState<{
    title: string;
    recipientCount: number;
    target: string;
  } | null>(null);

  const broadcastMutation = useMutation({
    mutationFn: () =>
      adminApi.broadcastNotification({
        title: title.trim(),
        message: message.trim(),
        target,
      }),
    onSuccess: (response) => {
      showSuccess(`Notification sent to ${response.data.recipientCount} users`);
      setLastBroadcast({
        title: title.trim(),
        recipientCount: response.data.recipientCount,
        target,
      });
      setTitle("");
      setMessage("");
      setTarget("ALL");
    },
    onError: () => {
      showError("Failed to broadcast notification");
    },
  });

  const handleBroadcast = () => {
    if (!title.trim() || !message.trim()) return;
    broadcastMutation.mutate();
  };

  const getTargetIcon = (targetValue: string) => {
    switch (targetValue) {
      case "STUDENTS":
        return <GraduationCap className="h-4 w-4" />;
      case "INSTRUCTORS":
        return <BookOpen className="h-4 w-4" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  const getTargetLabel = (targetValue: string) => {
    switch (targetValue) {
      case "STUDENTS":
        return "Students Only";
      case "INSTRUCTORS":
        return "Instructors Only";
      default:
        return "All Users";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Broadcast Notifications</h1>
        <p className="text-muted-foreground">
          Send platform-wide announcements to users
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Compose Notification
            </CardTitle>
            <CardDescription>
              Create and send a notification to selected user groups
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Target Audience</label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      All Users
                    </div>
                  </SelectItem>
                  <SelectItem value="STUDENTS">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4" />
                      Students Only
                    </div>
                  </SelectItem>
                  <SelectItem value="INSTRUCTORS">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      Instructors Only
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter notification title..."
                className="mt-1"
                maxLength={100}
              />
              <p className="mt-1 text-xs text-muted-foreground">{title.length}/100 characters</p>
            </div>

            <div>
              <label className="text-sm font-medium">Message</label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter notification message..."
                className="mt-1 min-h-[120px]"
                maxLength={500}
              />
              <p className="mt-1 text-xs text-muted-foreground">{message.length}/500 characters</p>
            </div>

            <Button
              className="w-full"
              onClick={handleBroadcast}
              disabled={!title.trim() || !message.trim() || broadcastMutation.isPending}
            >
              {broadcastMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Send Notification
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>How your notification will appear</CardDescription>
            </CardHeader>
            <CardContent>
              {title || message ? (
                <div className="rounded-lg border bg-muted/50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-primary/10 p-2">
                      <Bell className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="font-medium">{title || "Notification title"}</p>
                      <p className="text-sm text-muted-foreground">
                        {message || "Notification message will appear here..."}
                      </p>
                      <p className="text-xs text-muted-foreground">Just now</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="py-8 text-center text-muted-foreground">
                  Start typing to see preview
                </p>
              )}
            </CardContent>
          </Card>

          {lastBroadcast && (
            <Card className="border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <CheckCircle className="h-5 w-5" />
                  Last Broadcast Sent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{lastBroadcast.title}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {getTargetIcon(lastBroadcast.target)}
                    <span>{getTargetLabel(lastBroadcast.target)}</span>
                    <span>•</span>
                    <span>{lastBroadcast.recipientCount} recipients</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Guidelines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Use clear, concise language</p>
              <p>• Include relevant action items if needed</p>
              <p>• Target the appropriate audience</p>
              <p>• Avoid sending too many notifications</p>
              <p>• All broadcasts are logged for audit purposes</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
