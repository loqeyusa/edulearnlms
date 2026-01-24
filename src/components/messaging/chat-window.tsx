"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/contexts/auth-context";
import { messagesApi, Message, Conversation, CourseGroup } from "@/lib/api/messages";
import { messagesSocket } from "@/lib/socket/messages-socket";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";
import { MessageAvatar } from "./message-avatar";
import { Loader2, Trash2, MoreVertical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ChatWindowProps {
    type: "DIRECT" | "GROUP";
    item: Conversation | CourseGroup;
}

export function ChatWindow({ type, item }: ChatWindowProps) {
    const { user, accessToken } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const { toast } = useToast();

    // Connect socket
    useEffect(() => {
        if (accessToken) {
            messagesSocket.connect(accessToken);
        }
        return () => {
            // We don't necessarily want to disconnect on unmount if it's shared,
            // but for this component it might be okay.
            // messagesSocket.disconnect(); 
        };
    }, [accessToken]);

    // Join room and fetch messages
    useEffect(() => {
        if (!user) return;

        const loadMessages = async () => {
            setIsLoading(true);
            try {
                let fetchedMessages: Message[] = [];
                if (type === "GROUP") {
                    messagesSocket.joinGroup(item.id);
                    const res = await messagesApi.getGroupMessages(item.id);
                    fetchedMessages = res.data.data.messages;
                } else {
                    messagesSocket.joinConversation(item.id);
                    const res = await messagesApi.getConversationMessages(item.id);
                    fetchedMessages = res.data.data.messages;
                    // Mark as read only if visible
                    if (document.visibilityState === "visible") {
                        await messagesApi.markAsRead(item.id);
                    }
                }
                setMessages(fetchedMessages); // Messages are already chronological from API
            } catch (error) {
                console.error("Failed to load messages:", error);
                toast({
                    title: "Error",
                    description: "Failed to load messages",
                    variant: "destructive",
                });
            } finally {
                setIsLoading(false);
            }
        };

        loadMessages();

        // Listen for visibility changes to mark as read when tab becomes active
        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible" && type === "DIRECT") {
                messagesApi.markAsRead(item.id);
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);

        // Setup listeners
        const handleNewMessage = (data: { groupId?: string; conversationId?: string; message: Message }) => {
            // Verify this message belongs to current room
            if (
                (type === "GROUP" && data.groupId === item.id) ||
                (type === "DIRECT" && data.conversationId === item.id)
            ) {
                setMessages((prev) => {
                    // Prevent duplicates
                    if (prev.some(m => m.id === data.message.id)) {
                        return prev;
                    }
                    return [...prev, data.message];
                });

                // Mark as read if direct AND visible
                if (type === "DIRECT" && document.visibilityState === "visible") {
                    messagesApi.markAsRead(item.id);
                }
            }
        };

        if (type === "GROUP") {
            messagesSocket.onGroupMessage(handleNewMessage as any);
        } else {
            messagesSocket.onConversationMessage(handleNewMessage as any);
        }

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            if (type === "GROUP") {
                messagesSocket.leaveGroup(item.id);
                messagesSocket.offGroupMessage(handleNewMessage as any);
            } else {
                messagesSocket.leaveConversation(item.id);
                messagesSocket.offConversationMessage(handleNewMessage as any);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type, item.id, user]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleSend = async (content: string) => {
        if (!user) return;
        setIsSending(true);
        try {
            if (type === "GROUP") {
                await messagesApi.sendGroupMessage(item.id, content);
            } else {
                await messagesApi.sendDirectMessage(item.id, content);
            }
            // Message will be added via socket event
        } catch (error) {
            console.error("Failed to send message:", error);
            toast({
                title: "Error",
                description: "Failed to send message",
                variant: "destructive",
            });
        } finally {
            setIsSending(false);
        }
    };

    const router = useRouter();

    const handleDeleteGroup = async () => {
        if (!confirm("Are you sure you want to delete this group? All messages will be lost.")) return;

        try {
            await messagesApi.deleteGroup(item.id);
            toast({ title: "Group deleted" });
            window.location.reload();
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to delete group",
                variant: "destructive"
            });
        }
    };

    const getHeaderTitle = () => {
        if (type === "GROUP") {
            return (item as CourseGroup).courseTitle;
        }
        return (item as Conversation).participantName;
    };

    return (
        <div className="flex h-full flex-col bg-background">
            {/* Header */}
            <div className="flex items-center gap-3 border-b p-4 shadow-sm">
                <MessageAvatar
                    name={getHeaderTitle()}
                    isGroup={type === "GROUP"}
                    className="h-10 w-10"
                />
                <div>
                    <h2 className="font-semibold">{getHeaderTitle()}</h2>
                    {type === "GROUP" && (
                        <p className="text-xs text-muted-foreground">Course Group</p>
                    )}
                </div>
                {(type === "GROUP" && (user?.role === "INSTRUCTOR" || user?.role === "ADMIN")) && (
                    <div className="ml-auto">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={handleDeleteGroup} className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Group
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )}
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
                {isLoading ? (
                    <div className="flex h-full items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        {messages.map((msg, index) => {
                            // Determine if we should show avatar (if different sender from previous message)
                            const prevMsg = messages[index - 1];
                            const showAvatar = !prevMsg || prevMsg.senderId !== msg.senderId;

                            const isInstructor = type === "GROUP" && msg.senderId === (item as CourseGroup).instructorId;

                            return (
                                <MessageBubble
                                    key={msg.id}
                                    content={msg.content}
                                    senderName={msg.senderName}
                                    sentAt={msg.sentAt}
                                    isMe={msg.senderId === user?.id}
                                    isGroup={type === "GROUP"}
                                    isInstructor={isInstructor}
                                    showAvatar={showAvatar}
                                />
                            );
                        })}
                        {messages.length === 0 && (
                            <div className="mt-8 text-center text-muted-foreground">
                                No messages here yet. Say hello!
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Input */}
            <MessageInput onSend={handleSend} disabled={isSending || isLoading} />
        </div>
    );
}
