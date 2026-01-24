import { cn } from "@/lib/utils";
import { MessageAvatar } from "./message-avatar";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";

interface ConversationItemProps {
    id: string;
    name: string;
    avatar?: string | null;
    lastMessage?: {
        content: string;
        sentAt: string | Date;
    };
    unreadCount?: number;
    isActive: boolean;
    onClick: () => void;
    isGroup?: boolean;
}

export function ConversationItem({
    id,
    name,
    avatar,
    lastMessage,
    unreadCount,
    isActive,
    onClick,
    isGroup,
}: ConversationItemProps) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "flex w-full cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors hover:bg-muted/50",
                isActive && "bg-muted"
            )}
        >
            <div className="relative">
                <MessageAvatar src={avatar} name={name} isGroup={isGroup} />
                {unreadCount ? (
                    <Badge
                        variant="destructive"
                        className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full p-0 text-[10px]"
                    >
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </Badge>
                ) : null}
            </div>
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{name}</span>
                    {lastMessage && (
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                            {formatDistanceToNow(new Date(lastMessage.sentAt), {
                                addSuffix: false,
                            }).replace("about ", "")}
                        </span>
                    )}
                </div>
                {lastMessage ? (
                    <p className="truncate text-xs text-muted-foreground">
                        {lastMessage.content}
                    </p>
                ) : (
                    <p className="text-xs text-muted-foreground italic">No messages yet</p>
                )}
            </div>
        </div>
    );
}
