export type Conversation = {
  id: string; title: string; createdBy: string; isPinned: boolean; isActive?: boolean;
  messageCount?: number; lastMessagePreview?: string; lastMessageAt?: string;
};
export type Message = {
  id: string; senderUserId: string; senderName?: string; body: string; createdAt?: string;
  isRead?: boolean; editedAt?: string;
};
export type Academic = { status: string; gradeName?: string; sectionName?: string; academicYearName?: string };
export type Profile = {
  conversationId?: string;
  institution: { id: string; name: string };
  participants: {
    id: string; fullName: string; role: string; gender?: string;
    children?: { id: string; fullName: string; kinshipType?: string; academic?: Academic }[];
  }[];
};
