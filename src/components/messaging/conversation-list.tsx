"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Plus, Search, Loader2 } from "lucide-react";
import { ConversationItem } from "./conversation-item";
import { messagesApi, Conversation, CourseGroup } from "@/lib/api/messages";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { NewChatModal } from "./new-chat-modal";
import { messagesSocket } from "@/lib/socket/messages-socket";
import { useAuth } from "@/contexts/auth-context";

interface ConversationListProps {
    selectedId: string | null;
    onSelect: (type: "DIRECT" | "GROUP", item: Conversation | CourseGroup) => void;
    userRole: "STUDENT" | "INSTRUCTOR" | "ADMIN";
}

export function ConversationList({ selectedId, onSelect, userRole }: ConversationListProps) {
    const [activeTab, setActiveTab] = useState<"direct" | "groups">("direct");
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [groups, setGroups] = useState<CourseGroup[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const { toast } = useToast();
    const { accessToken } = useAuth(); // Assuming useAuth exposes accessToken, otherwise we use contexts

    useEffect(() => {
        if (!accessToken) return;

        fetchData();

        const socket = messagesSocket.connect(accessToken);

        if (socket) {
            const handleNewMessage = (data: { conversationId?: string, groupId?: string, message: any }) => {
                // If direct message
                if (data.conversationId) {
                    setConversations(prev => {
                        // Find if conversation exists
                        const index = prev.findIndex(c => c.id === data.conversationId);
                        if (index !== -1) {
                            const updated = { ...prev[index] };
                            updated.lastMessage = {
                                content: data.message.content,
                                sentAt: data.message.sentAt
                            };
                            // Only increment unread if not currently selected
                            if (selectedId !== data.conversationId) {
                                updated.unreadCount = (updated.unreadCount || 0) + 1;
                            }
                            updated.updatedAt = new Date().toISOString(); // To facilitate sorting if needed

                            // Move to top
                            const newConversations = [...prev];
                            newConversations.splice(index, 1);
                            newConversations.unshift(updated);
                            return newConversations;
                        } else {
                            // New conversation, fetch it or add it if we have full data?
                            // For now, re-fetching is safest to get full participant details
                            fetchData();
                            return prev;
                        }
                    });
                }
            };

            const handleRead = (data: { conversationId: string, userId: string }) => {
                setConversations(prev => prev.map(c => {
                    if (c.id === data.conversationId) {
                        return { ...c, unreadCount: 0 };
                    }
                    return c;
                }));
            };

            socket.on("message:conversation", handleNewMessage);
            socket.on("message:read", handleRead);

            return () => {
                socket.off("message:conversation", handleNewMessage);
                socket.off("message:read", handleRead);
            };
        }
    }, [userRole, accessToken, selectedId]);

    const handleCreateChat = async (instructorId: string) => {
        try {
            const res = await messagesApi.createConversation(instructorId);
            const newConversation = res.data.data;

            // Refresh list or add to state
            setConversations(prev => {
                if (prev.find(c => c.id === newConversation.id)) return prev;
                return [newConversation as any, ...prev];
            });

            // Select the new conversation
            onSelect("DIRECT", newConversation as any);
            setActiveTab("direct");
        } catch (error) {
            console.error("Failed to create conversation:", error);
            toast({
                title: "Error",
                description: "Failed to start conversation",
                variant: "destructive",
            });
        }
    };

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [convRes, groupRes] = await Promise.all([
                messagesApi.getConversations(),
                messagesApi.getGroups(),
            ]);
            setConversations(convRes.data.data.conversations);
            setGroups(groupRes.data.data.groups);
        } catch (error) {
            console.error("Failed to fetch conversations:", error);
            toast({
                title: "Error",
                description: "Failed to load conversations",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const filteredConversations = conversations.filter((c) =>
        c.participantName?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredGroups = groups.filter((g) =>
        g.courseTitle.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex h-full flex-col border-r bg-background/50">
            <div className="p-4 border-b space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight">Messages</h2>
                    {userRole === "STUDENT" && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsNewChatOpen(true)}
                            title="New Message"
                        >
                            <Plus className="h-5 w-5" />
                        </Button>
                    )}
                </div>
                <NewChatModal
                    open={isNewChatOpen}
                    onOpenChange={setIsNewChatOpen}
                    onSelectInstructor={handleCreateChat}
                />
                <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8"
                    />
                </div>
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="direct">Direct</TabsTrigger>
                        <TabsTrigger value="groups">Groups</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <div className="flex-1 overflow-y-auto">
                <div className="p-2 space-y-1">
                    {isLoading ? (
                        <div className="flex justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : activeTab === "direct" ? (
                        filteredConversations.length > 0 ? (
                            filteredConversations.map((conv) => (
                                <ConversationItem
                                    key={conv.id}
                                    id={conv.id}
                                    name={conv.participantName}
                                    // avatar={conv.participantAvatar} // Assuming we might add this later
                                    lastMessage={conv.lastMessage}
                                    unreadCount={conv.unreadCount}
                                    isActive={selectedId === conv.id}
                                    onClick={() => onSelect("DIRECT", conv)}
                                />
                            ))
                        ) : (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                                No conversations found
                            </div>
                        )
                    ) : (
                        filteredGroups.length > 0 ? (
                            filteredGroups.map((group) => (
                                <ConversationItem
                                    key={group.id}
                                    id={group.id}
                                    name={group.courseTitle}
                                    isGroup
                                    // @ts-ignore
                                    lastMessage={group.lastMessage}
                                    isActive={selectedId === group.id}
                                    onClick={() => onSelect("GROUP", group)}
                                />
                            ))
                        ) : (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                                No course groups found
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}
