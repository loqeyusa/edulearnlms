"use client";

import { io, Socket } from "socket.io-client";
import { Message } from "../api/messages";

class MessagesSocketClient {
    private socket: Socket | null = null;
    private token: string | null = null;
    private isAuthenticated = false;
    private pendingQueue: Array<() => void> = [];

    connect(token: string) {
        if (this.socket && this.token === token) {
            if (!this.socket.connected) {
                this.socket.connect();
            }
            return this.socket;
        }

        if (this.socket) {
            this.socket.disconnect();
        }

        this.token = token;
        this.isAuthenticated = false;
        this.pendingQueue = [];

        this.socket = io(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/messages`, {
            auth: {
                token,
            },
            transports: ["websocket", "polling"],
        });

        this.socket.on("connect", () => {
            console.log("Connected to messages socket");
        });

        this.socket.on("authenticated", () => {
            console.log("Socket authenticated");
            this.isAuthenticated = true;
            this.processPendingQueue();
        });

        this.socket.on("disconnect", () => {
            console.log("Disconnected from messages socket");
            this.isAuthenticated = false;
        });

        this.socket.on("connect_error", (error) => {
            console.error("Socket connection error:", error);
            this.isAuthenticated = false;
        });

        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isAuthenticated = false;
            this.pendingQueue = [];
        }
    }

    private processPendingQueue() {
        if (!this.socket || !this.isAuthenticated) return;

        while (this.pendingQueue.length > 0) {
            const action = this.pendingQueue.shift();
            if (action) action();
        }
    }

    joinGroup(groupId: string) {
        if (!this.socket) return;

        const action = () => {
            this.socket?.emit("join:group", { groupId }, (response: any) => {
                if (response?.error) {
                    console.error("Failed to join group:", response.error);
                }
            });
        };

        if (this.isAuthenticated) {
            action();
        } else {
            this.pendingQueue.push(action);
        }
    }

    leaveGroup(groupId: string) {
        if (!this.socket) return;
        this.socket.emit("leave:group", { groupId });
    }

    joinConversation(conversationId: string) {
        if (!this.socket) return;

        const action = () => {
            this.socket?.emit("join:conversation", { conversationId }, (response: any) => {
                if (response?.error) {
                    console.error("Failed to join conversation:", response.error);
                }
            });
        };

        if (this.isAuthenticated) {
            action();
        } else {
            this.pendingQueue.push(action);
        }
    }

    leaveConversation(conversationId: string) {
        if (!this.socket) return;
        this.socket.emit("leave:conversation", { conversationId });
    }

    onGroupMessage(callback: (data: { groupId: string; message: Message }) => void) {
        if (!this.socket) return;
        this.socket.on("message:group", callback);
    }

    onConversationMessage(callback: (data: { conversationId: string; message: Message }) => void) {
        if (!this.socket) return;
        this.socket.on("message:conversation", callback);
    }

    onMessageRead(callback: (data: { conversationId: string; userId: string }) => void) {
        if (!this.socket) return;
        this.socket.on("message:read", callback);
    }

    offGroupMessage(callback?: (data: { groupId: string; message: Message }) => void) {
        if (!this.socket) return;
        this.socket.off("message:group", callback);
    }

    offConversationMessage(callback?: (data: { conversationId: string; message: Message }) => void) {
        if (!this.socket) return;
        this.socket.off("message:conversation", callback);
    }

    offMessageRead(callback?: (data: { conversationId: string; userId: string }) => void) {
        if (!this.socket) return;
        this.socket.off("message:read", callback);
    }

    getSocket() {
        return this.socket;
    }
}

// Singleton instance
export const messagesSocket = new MessagesSocketClient();
