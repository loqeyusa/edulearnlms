import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { User, Users } from "lucide-react";

interface MessageAvatarProps {
    src?: string | null;
    name?: string;
    isGroup?: boolean;
    className?: string;
}

export function MessageAvatar({ src, name, isGroup, className }: MessageAvatarProps) {
    const initials = name
        ?.split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || (isGroup ? "G" : "U");

    return (
        <Avatar className={cn("h-8 w-8", className)}>
            <AvatarImage src={src || undefined} alt={name || "Avatar"} />
            <AvatarFallback>
                {src ? (
                    initials
                ) : isGroup ? (
                    <Users className="h-4 w-4" />
                ) : (
                    <span className="text-xs">{initials}</span>
                )}
            </AvatarFallback>
        </Avatar>
    );
}
