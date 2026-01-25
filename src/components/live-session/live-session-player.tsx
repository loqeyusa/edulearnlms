import { useEffect, useRef, useState } from 'react';
import { useAgora, AgoraRole } from '@/hooks/use-agora';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, CircleDot } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ICameraVideoTrack, IMicrophoneAudioTrack } from 'agora-rtc-sdk-ng';

interface LiveSessionPlayerProps {
    sessionId: string;
    channelName: string;
    role: AgoraRole;
    onLeave: () => void;
}

const VideoPlayer = ({
    videoTrack,
    audioTrack,
    uid
}: {
    videoTrack: ICameraVideoTrack | null;
    audioTrack?: IMicrophoneAudioTrack | null;
    uid?: string
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;
        videoTrack?.play(containerRef.current);
        return () => {
            videoTrack?.stop();
        };
    }, [videoTrack]);

    useEffect(() => {
        if (audioTrack) {
            audioTrack.play();
        }
    }, [audioTrack]);

    return (
        <div
            ref={containerRef}
            className="w-full h-full bg-black rounded-lg overflow-hidden relative"
        >
            <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm z-10">
                {uid || 'User'}
            </div>
        </div>
    );
};


export function LiveSessionPlayer({ sessionId, channelName, role, onLeave }: LiveSessionPlayerProps) {
    const {
        localAudioTrack,
        localVideoTrack,
        joinState,
        leaveChannel,
        joinChannel,
        remoteUsers,
    } = useAgora();

    const [isMicOn, setIsMicOn] = useState(true);
    const [isCamOn, setIsCamOn] = useState(true);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingSid, setRecordingSid] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const init = async () => {
            try {
                // Get token from backend
                const tokenRes = await api.get(`/live-sessions/${sessionId}/token`);
                const token = (tokenRes.data as any).token;

                // For now, let's try assuming we have it or fetching profile.
                const profile = await api.get('/auth/me');
                await joinChannel(channelName, token, (profile.data as any).id, role);

                // Check if recording is active? (Not implemented in backend query yet)
            } catch (error) {
                console.error("Failed to join", error);
                toast({ title: "Error", description: "Failed to join session", variant: "destructive" });
            }
        };
        init();

        return () => {
            leaveChannel();
        }
    }, [sessionId]);

    const toggleMic = async () => {
        if (localAudioTrack) {
            await localAudioTrack.setEnabled(!isMicOn);
            setIsMicOn(!isMicOn);
        }
    };

    const toggleCam = async () => {
        if (localVideoTrack) {
            await localVideoTrack.setEnabled(!isCamOn);
            setIsCamOn(!isCamOn);
        }
    };

    const handleStartRecording = async () => {
        try {
            // Acquire first (backend handles this inside acquire endpoint)
            // Steps: Acquire -> Start. We have separate endpoints.
            const acqRes = await api.post(`/live-sessions/${sessionId}/acquire`);
            // Then start
            const startRes = await api.post(`/live-sessions/${sessionId}/start-recording`);
            setRecordingSid((startRes.data as any).sid);
            setIsRecording(true);
            toast({ title: "Recording Started", description: "This session is being recorded." });
        } catch (error) {
            console.error(error);
            toast({ title: "Error", description: "Failed to start recording. Check Agora Config.", variant: "destructive" });
        }
    };

    const handleStopRecording = async () => {
        try {
            await api.post(`/live-sessions/${sessionId}/stop-recording`);
            setIsRecording(false);
            setRecordingSid(null);
            toast({ title: "Recording Stopped", description: "Recording saved." });
        } catch (error) {
            toast({ title: "Error", description: "Failed to stop recording", variant: "destructive" });
        }
    };

    return (
        <div className="flex flex-col h-[80vh] bg-gray-900 rounded-xl overflow-hidden">
            {/* Main Stage (Instructor/Speaker) */}
            <div className="flex-1 p-4 relative">
                {/* If role is Broadcaster, show local video bigger or remote video? 
                 Usually create a grid. For simplicity: 1 main speaker.
             */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full">
                    {/* Local User */}
                    {role === 'BROADCASTER' && localVideoTrack && (
                        <div className="relative border-2 border-primary rounded-lg overflow-hidden">
                            <VideoPlayer videoTrack={localVideoTrack} audioTrack={null} uid="Me (Instructor)" />
                        </div>
                    )}

                    {/* Remote Users */}
                    {remoteUsers.map((user) => (
                        <div key={user.uid} className="relative rounded-lg overflow-hidden bg-gray-800">
                            <VideoPlayer videoTrack={user.videoTrack} audioTrack={user.audioTrack} uid={user.uid} />
                        </div>
                    ))}
                </div>
            </div>

            {/* Controls Bar */}
            <div className="h-16 bg-gray-950 flex items-center justify-between px-6">
                <div className="flex items-center gap-4">
                    {role === 'BROADCASTER' && (
                        <Button
                            variant={isRecording ? "destructive" : "secondary"}
                            onClick={isRecording ? handleStopRecording : handleStartRecording}
                            className="gap-2"
                        >
                            <CircleDot className={cn("h-4 w-4", isRecording && "animate-pulse fill-current")} />
                            {isRecording ? "Stop Recording" : "Record Class"}
                        </Button>
                    )}
                    <div className="text-white font-medium">
                        {channelName}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {role === 'BROADCASTER' && (
                        <>
                            <Button
                                size="icon"
                                variant={isMicOn ? "secondary" : "destructive"}
                                onClick={toggleMic}
                            >
                                {isMicOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                            </Button>
                            <Button
                                size="icon"
                                variant={isCamOn ? "secondary" : "destructive"}
                                onClick={toggleCam}
                            >
                                {isCamOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                            </Button>
                        </>
                    )}
                    <Button variant="destructive" onClick={onLeave} className="gap-2">
                        <PhoneOff className="h-4 w-4" />
                        Leave
                    </Button>
                </div>
            </div>
        </div>
    );
}
