'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { LiveSessionsList } from '@/components/live-session/live-sessions-list';
import { LiveSessionPlayer } from '@/components/live-session/live-session-player';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function InstructorLiveSessionsPage() {
    const params = useParams();
    const courseId = params.courseId as string;
    const [activeSession, setActiveSession] = useState<any | null>(null);

    return (
        <div className="p-6 space-y-6">
            {!activeSession ? (
                <>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Live Sessions</h1>
                        <p className="text-muted-foreground">
                            Schedule and manage live classes for this course.
                        </p>
                    </div>

                    <LiveSessionsList
                        courseId={courseId}
                        role="INSTRUCTOR"
                        onJoinSession={(session) => setActiveSession(session)}
                    />
                </>
            ) : (
                <div className="h-full">
                    <Button variant="outline" className="mb-4" onClick={() => setActiveSession(null)}>
                        Back to List
                    </Button>
                    <LiveSessionPlayer
                        sessionId={activeSession.id}
                        channelName={activeSession.channelName}
                        role="BROADCASTER"
                        onLeave={() => setActiveSession(null)}
                    />
                </div>
            )}
        </div>
    );
}
