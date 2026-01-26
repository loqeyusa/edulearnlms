import { api } from "./client";

// ==================== INTERFACES ====================

export interface CourseGroup {
    id: string;
    courseId: string;
    instructorId: string;
    courseTitle: string;
    createdAt: string;
}

export interface Conversation {
    id: string;
    participantId: string;
    participantName: string;
    participantRole: "STUDENT" | "INSTRUCTOR";
    lastMessage?: {
        content: string;
        sentAt: string;
    };
    unreadCount: number;
    updatedAt: string;
}

export interface Message {
    id: string;
    senderId: string;
    senderName: string;
    content: string;
    sentAt: string;
    isOwnMessage?: boolean;
}

export interface SendMessageDto {
    content: string;
}

export interface CreateConversationDto {
    instructorId: string;
}

export interface Instructor {
    id: string;
    fullName: string;
    email: string;
    courseTitle: string;
}

// ==================== API CLIENT ====================

export const messagesApi = {
    // ==================== COURSE GROUPS ====================

    createGroup: (courseId: string) =>
        api.post<{ data: CourseGroup }>("/messages/groups", { courseId }),

    getAvailableInstructors: () =>
        api.get<{ data: { instructors: Instructor[] } }>("/messages/instructors/available"),

    getGroups: () =>
        api.get<{ data: { groups: CourseGroup[] } }>("/messages/groups"),

    deleteGroup: (groupId: string) =>
        api.delete(`/messages/groups/${groupId}`),

    sendGroupMessage: (groupId: string, content: string) =>
        api.post<{ data: Message }>(`/messages/groups/${groupId}/messages`, { content }),

    getGroupMessages: (groupId: string, limit: number = 50, before?: string) =>
        api.get<{ data: { messages: Message[] } }>(
            `/messages/groups/${groupId}/messages`,
            { params: { limit, before } }
        ),

    // ==================== DIRECT MESSAGES ====================

    createConversation: (instructorId: string) =>
        api.post<{ data: Conversation }>("/messages/conversations", { instructorId }),

    getConversations: () =>
        api.get<{ data: { conversations: Conversation[] } }>("/messages/conversations"),

    getConversation: (conversationId: string) =>
        api.get<{ data: { conversationId: string } }>(
            `/messages/conversations/${conversationId}`
        ),

    sendDirectMessage: (conversationId: string, content: string) =>
        api.post<{ data: Message }>(
            `/messages/conversations/${conversationId}/messages`,
            { content }
        ),

    getConversationMessages: (
        conversationId: string,
        limit: number = 50,
        before?: string
    ) =>
        api.get<{ data: { messages: Message[] } }>(
            `/messages/conversations/${conversationId}/messages`,
            { params: { limit, before } }
        ),

    markAsRead: (conversationId: string) =>
        api.post(`/messages/conversations/${conversationId}/mark-read`),

    getUnreadCount: () =>
        api.get<{ data: { unreadCount: number } }>("/messages/unread-count"),

    // ==================== ADMIN ====================

    adminGetAllGroups: () =>
        api.get<{ data: { groups: CourseGroup[] } }>("/messages/admin/groups"),

    adminGetGroupMessages: (groupId: string, limit: number = 50, before?: string) =>
        api.get<{ data: { messages: Message[] } }>(
            `/messages/admin/groups/${groupId}/messages`,
            { params: { limit, before } }
        ),

    adminGetAllConversations: () =>
        api.get<{ data: { conversations: any[] } }>("/messages/admin/conversations"),
};
