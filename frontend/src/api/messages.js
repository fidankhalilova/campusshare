import { api } from "./client";
import { fetchAllPages } from "./fetchAllPages";

// Conversations of the current user, newest activity first.
// Each one has listingTitle, participantIds, lastMessage and unreadCount.
export const getConversations = () => fetchAllPages("/conversations");

export const getConversation = (id) => api.get(`/conversations/${id}`).then((res) => res.data);

// Starts a conversation or returns the existing one.
// Pass { listingId } from a listing page or { transactionId } from a transaction page.
export const startConversation = (about) => api.post("/conversations", about).then((res) => res.data);

// Oldest message first.
export const getMessages = (id) => fetchAllPages(`/conversations/${id}/messages`);

export const sendMessage = (id, text) =>
  api.post(`/conversations/${id}/messages`, { text }).then((res) => res.data);

// Call this when the user opens a conversation.
export const markAsRead = (id) => api.patch(`/conversations/${id}/read`).then((res) => res.data);

// For the number next to "Messages" in the navigation.
export const totalUnread = (conversations) =>
  conversations.reduce((sum, conversation) => sum + conversation.unreadCount, 0);
