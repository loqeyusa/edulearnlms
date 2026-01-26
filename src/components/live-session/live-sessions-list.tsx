import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LiveSession {
    id: string;
    title: string;
    description?: string;
    startAt: string;
    status: 'SCHEDULED' | 'LIVE' | 'ENDED';
    instructorId: string;
    recordingUrl?: string;
}

interface LiveSessionsListProps {
    courseId: string;
    role: 'INSTRUCTOR' | 'STUDENT';
    onJoinSession: (session: LiveSession) => void;
}

export function LiveSessionsList({ courseId, role, onJoinSession }: LiveSessionsListProps) {
    const [sessions, setSessions] = useState<LiveSession[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [iscreateOpen, setIsCreateOpen] = useState(false);
    const [newSessionTitle, setNewSessionTitle] = useState('');
    const [newSessionDate, setNewSessionDate] = useState('');
    const { toast } = useToast();
    const router = useRouter();

    useEffect(() => {
        fetchSessions();
    }, [courseId]);

    const fetchSessions = async () => {
        try {
            const response = await api.get<{ sessions: LiveSession[] }>(`/live-sessions/course/${courseId}`);
            setSessions(response.data.sessions);
        } catch (error) {
            console.error('Failed to fetch sessions', error);
            toast({
                title: 'Error',
                description: 'Failed to load live sessions',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateSession = async () => {
        try {
            await api.post('/live-sessions', {
                title: newSessionTitle,
                courseId,
                startAt: new Date(newSessionDate).toISOString(),
            });
            toast({
                title: 'Success',
                description: 'Session scheduled successfully',
            });
            setIsCreateOpen(false);
            fetchSessions();
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to schedule session',
                variant: 'destructive',
            });
        }
    };

    const handleStartSession = async (sessionId: string) => {
        try {
            await api.post(`/live-sessions/${sessionId}/start`);
            const session = sessions.find(s => s.id === sessionId);
            if (session) onJoinSession({ ...session, status: 'LIVE' });
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to start session",
                variant: "destructive"
            })
        }
    }

    if (isLoading) return <div>Loading sessions...</div>;

    return (
        <div className="space-y-6">
            {role === 'INSTRUCTOR' && (
                <div className="flex justify-end">
                    <Dialog open={iscreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button>Schedule Live Session</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Schedule New Session</DialogTitle>
                                <DialogDescription>
                                    Set up a live session for your students.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="title" className="text-right">
                                        Title
                                    </Label>
                                    <Input
                                        id="title"
                                        value={newSessionTitle}
                                        onChange={(e) => setNewSessionTitle(e.target.value)}
                                        className="col-span-3"
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="date" className="text-right">
                                        Date & Time
                                    </Label>
                                    <Input
                                        id="date"
                                        type="datetime-local"
                                        value={newSessionDate}
                                        onChange={(e) => setNewSessionDate(e.target.value)}
                                        className="col-span-3"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleCreateSession}>Schedule</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sessions.map((session) => (
                    <Card key={session.id}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <CardTitle className="text-lg">{session.title}</CardTitle>
                                <Badge variant={session.status === 'LIVE' ? 'destructive' : 'secondary'}>
                                    {session.status}
                                </Badge>
                            </div>
                            <CardDescription>
                                {format(new Date(session.startAt), 'PPP p')}
                            </CardDescription>
                        </CardHeader>
                        <CardFooter>
                            {role === 'INSTRUCTOR' ? (
                                <>
                                    {session.status === 'SCHEDULED' && (
                                        <Button className="w-full" onClick={() => handleStartSession(session.id)}>Start Session</Button>
                                    )}
                                    {session.status === 'LIVE' && (
                                        <Button className="w-full" variant="destructive" onClick={() => onJoinSession(session)}>Rejoin Stream</Button>
                                    )}
                                    {session.status === 'ENDED' && (
                                        <Button className="w-full" variant="outline" disabled>Ended</Button>
                                    )}
                                </>
                            ) : (
                                <>
                                    {session.status === 'LIVE' && (
                                        <Button className="w-full" onClick={() => onJoinSession(session)}>Join Live Class</Button>
                                    )}
                                    {session.status === 'ENDED' && session.recordingUrl && (
                                        <Button className="w-full" variant="secondary" onClick={() => window.open(session.recordingUrl, '_blank')}>
                                            Watch Recording
                                        </Button>
                                    )}
                                    {session.status === 'SCHEDULED' && (
                                        <Button className="w-full" disabled>Not Started</Button>
                                    )}
                                </>
                            )}
                        </CardFooter>
                    </Card>
                ))}
            </div>

            {sessions.length === 0 && (
                <div className="text-center text-muted-foreground py-10">
                    No live sessions found.
                </div>
            )}
        </div>
    );
}
