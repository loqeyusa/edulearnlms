"use client";

import { useState, useEffect, useRef } from 'react';
import AgoraRTC, {
    IAgoraRTCClient,
    ICameraVideoTrack,
    IMicrophoneAudioTrack,
    UID,
} from 'agora-rtc-sdk-ng';

const APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID || '';

export type AgoraRole = 'BROADCASTER' | 'AUDIENCE';

export const useAgora = () => {
    const [localVideoTrack, setLocalVideoTrack] = useState<ICameraVideoTrack | null>(null);
    const [localAudioTrack, setLocalAudioTrack] = useState<IMicrophoneAudioTrack | null>(null);
    const [joinState, setJoinState] = useState(false);
    const [remoteUsers, setRemoteUsers] = useState<any[]>([]);
    const client = useRef<IAgoraRTCClient | null>(null);

    useEffect(() => {
        if (!client.current) {
            client.current = AgoraRTC.createClient({ codec: 'vp8', mode: 'live' });
        }

        const handleUserPublished = async (user: any, mediaType: 'audio' | 'video') => {
            await client.current?.subscribe(user, mediaType);
            if (mediaType === 'video') {
                setRemoteUsers((prev) => [...prev, user]);
            }
            if (mediaType === 'audio') {
                user.audioTrack?.play();
            }
        };

        const handleUserUnpublished = (user: any, mediaType: 'audio' | 'video') => {
            if (mediaType === 'audio') {
                if (user.audioTrack) user.audioTrack.stop();
            }
            if (mediaType === 'video') {
                setRemoteUsers((prev) => prev.filter((u) => u.uid !== user.uid));
            }
        };

        const handleUserLeft = (user: any) => {
            setRemoteUsers((prev) => prev.filter((u) => u.uid !== user.uid));
        };

        client.current.on('user-published', handleUserPublished);
        client.current.on('user-unpublished', handleUserUnpublished);
        client.current.on('user-left', handleUserLeft);

        return () => {
            client.current?.off('user-published', handleUserPublished);
            client.current?.off('user-unpublished', handleUserUnpublished);
            client.current?.off('user-left', handleUserLeft);
        };
    }, []);

    const joinChannel = async (
        channelName: string,
        token: string,
        uid: UID | null,
        role: AgoraRole
    ) => {
        if (!client.current) return;

        await client.current.setClientRole(role === 'BROADCASTER' ? 'host' : 'audience');
        await client.current.join(APP_ID, channelName, token, uid);

        if (role === 'BROADCASTER') {
            const [microphoneTrack, cameraTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
            setLocalAudioTrack(microphoneTrack);
            setLocalVideoTrack(cameraTrack);
            await client.current.publish([microphoneTrack, cameraTrack]);
        }

        setJoinState(true);
    };

    const leaveChannel = async () => {
        if (localAudioTrack) {
            localAudioTrack.stop();
            localAudioTrack.close();
        }
        if (localVideoTrack) {
            localVideoTrack.stop();
            localVideoTrack.close();
        }
        setRemoteUsers([]);
        setJoinState(false);
        await client.current?.leave();
    };

    return {
        localAudioTrack,
        localVideoTrack,
        joinState,
        leaveChannel,
        joinChannel,
        remoteUsers,
    };
};
