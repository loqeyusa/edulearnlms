"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { NavSection } from "@/config/navigation";
import { messagesApi } from "@/lib/api/messages";
import { messagesSocket } from "@/lib/socket/messages-socket";
import { useAuth } from "@/contexts/auth-context";

interface SidebarProps {
  navigation: NavSection[];
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ navigation, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { isAuthenticated, accessToken } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      // Fetch initial count
      const fetchUnread = async () => {
        try {
          const res = await messagesApi.getUnreadCount();
          setUnreadCount(res.data.data.unreadCount);
        } catch (error) {
          console.error("Failed to fetch unread count", error);
        }
      };

      // Initial fetch
      fetchUnread();

      // Connect socket if not connected (MessagesSocket handles deduplication)
      const socket = messagesSocket.connect(accessToken);

      // Listen for socket events to update unread count
      if (socket) {
        const handleNewMessage = (data: any) => {
          console.log("Sidebar: Received new message event", data);
          fetchUnread();
        };

        const handleRead = (data: any) => {
          console.log("Sidebar: Received read event", data);
          fetchUnread();
        };

        const handleConnect = () => {
          console.log("Sidebar: Reconnected, refreshing unread count");
          fetchUnread();
        };

        socket.on("message:group", handleNewMessage);
        socket.on("message:conversation", handleNewMessage);
        socket.on("message:read", handleRead);

        // Ensure we refresh on reconnection in case we missed events while disconnected
        socket.on("connect", handleConnect);
        socket.on("reconnect", handleConnect);

        return () => {
          socket.off("message:group", handleNewMessage);
          socket.off("message:conversation", handleNewMessage);
          socket.off("message:read", handleRead);
          socket.off("connect", handleConnect);
          socket.off("reconnect", handleConnect);
        };
      }
    }
  }, [isAuthenticated, accessToken]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-background transition-transform duration-300 lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6" />
            <span className="font-semibold">EduLearn</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close menu</span>
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          {navigation.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-6">
              {section.title && (
                <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {section.title}
                </h3>
              )}
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/" &&
                      pathname.startsWith(item.href) &&
                      item.href.split("/").length ===
                      pathname.split("/").length);
                  const Icon = item.icon;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="flex-1">{item.label}</span>
                        {item.label === "Messages" && unreadCount > 0 && (
                          <Badge
                            variant="destructive"
                            className="h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px]"
                          >
                            {unreadCount > 9 ? "9+" : unreadCount}
                          </Badge>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
