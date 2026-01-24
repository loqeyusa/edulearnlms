import { cn } from "@/lib/utils";
import { MessageAvatar } from "./message-avatar";
import { format } from "date-fns";

interface MessageBubbleProps {
    content: string;
    senderName: string;
    senderAvatar?: string | null;
    sentAt: string | Date;
    isMe: boolean;
    isGroup?: boolean; // New prop to determine if we should show avatar/name
    isInstructor?: boolean;
    showAvatar?: boolean; // Controls if avatar is shown (e.g. for consecutive messages)
}

export function MessageBubble({
    content,
    senderName,
    senderAvatar,
    sentAt,
    isMe,
    isGroup = false,
    isInstructor = false,
    showAvatar = true,
}: MessageBubbleProps) {
    return (
        <div
            className={cn(
                "flex w-full gap-2 mb-4",
                isMe ? "justify-end" : "justify-start"
            )}
        >
            {!isMe && showAvatar && (
                <MessageAvatar src={senderAvatar} name={senderName} className="mt-1" />
            )}
            {!isMe && !showAvatar && <div className="w-8" />} {/* Spacer */}

            <div
                className={cn(
                    "flex max-w-[70%] flex-col",
                    isMe ? "items-end" : "items-start"
                )}
            >
                {!isMe && isGroup && showAvatar && (
                    <div className="flex items-center gap-2 mb-1 ml-1">
                        <span className="text-xs text-muted-foreground">
                            {senderName}
                        </span>
                        {isInstructor && (
                            <span className="rounded bg-primary/10 px-1 py-0.5 text-[10px] font-medium text-primary uppercase">
                                Instructor
                            </span>
                        )}
                    </div>
                )}
                <div
                    className={cn(
                        "rounded-lg px-4 py-2 text-sm",
                        isMe
                            ? "bg-primary text-primary-foreground rounded-br-none"
                            : "bg-muted text-foreground rounded-bl-none"
                    )}
                >
                    {content}
                </div>
                <span className="mt-1 text-[10px] text-muted-foreground">
                    {format(new Date(sentAt), "h:mm a")}
                </span>
            </div>
        </div>
    );
}
