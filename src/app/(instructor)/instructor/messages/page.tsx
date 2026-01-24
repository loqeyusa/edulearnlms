"use client";

import { useState } from "react";
import { ConversationList } from "@/components/messaging/conversation-list";
import { ChatWindow } from "@/components/messaging/chat-window";
import { Conversation, CourseGroup } from "@/lib/api/messages";
import { MessageSquare } from "lucide-react";

export default function InstructorMessagesPage() {
    const [selectedType, setSelectedType] = useState<"DIRECT" | "GROUP">("DIRECT");
    const [selectedItem, setSelectedItem] = useState<Conversation | CourseGroup | null>(null);

    const handleSelect = (type: "DIRECT" | "GROUP", item: Conversation | CourseGroup) => {
        setSelectedType(type);
        setSelectedItem(item);
    };

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col md:flex-row overflow-hidden rounded-lg border bg-background shadow-sm">
            <div
                className={`w-full md:w-80 border-r bg-muted/10 ${selectedItem ? "hidden md:flex" : "flex"
                    }`}
            >
                <ConversationList
                    selectedId={selectedItem?.id || null}
                    onSelect={handleSelect}
                    userRole="INSTRUCTOR"
                />
            </div>

            <div className={`flex-1 flex flex-col ${!selectedItem ? "hidden md:flex" : "flex"}`}>
                {selectedItem ? (
                    <div className="flex flex-col h-full">
                        <div className="md:hidden border-b p-2">
                            <button
                                onClick={() => setSelectedItem(null)}
                                className="text-sm text-muted-foreground hover:text-primary px-2 py-1"
                            >
                                ← Back to messages
                            </button>
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <ChatWindow type={selectedType} item={selectedItem} />
                        </div>
                    </div>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center p-8 text-center text-muted-foreground bg-muted/5">
                        <div className="rounded-full bg-muted p-4 mb-4">
                            <MessageSquare className="h-8 w-8" />
                        </div>
                        <h3 className="text-lg font-semibold">No conversation selected</h3>
                        <p className="max-w-sm">
                            Select a conversation or course group to start messaging.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
