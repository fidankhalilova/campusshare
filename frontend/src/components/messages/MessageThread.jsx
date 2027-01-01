import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ErrorMessage from "../common/ErrorMessage";
import Spinner from "../common/Spinner";
import MessageForm from "./MessageForm";
import { markAsRead } from "../../api/messages";
import { useConversation } from "../../hooks/useConversation";
import { useConversationMessages } from "../../hooks/useConversationMessages";
import { useMessages } from "../../hooks/useMessages";
import { useUser } from "../../hooks/useUser";

export default function MessageThread({ conversationId }) {
  const { currentUser, users } = useUser();
  const { refresh } = useMessages();
  const { conversation, error: conversationError, refetch: refetchConversation } = useConversation(conversationId);
  const { messages, loading, error, refetch } = useConversationMessages(conversationId);
  const endRef = useRef(null);

  const nameOf = (id) => users.find((u) => u.id === id)?.name ?? "Unknown user";

  const hasUnread = messages.some((m) => m.senderId !== currentUser.id && !m.readAt);
  useEffect(() => {
    if (!hasUnread) return;
    let cancelled = false;
    markAsRead(conversationId)
      .then(() => {
        if (cancelled) return;
        refetch();
        refresh();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [hasUnread, conversationId, refetch, refresh]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  if (conversationError) return <ErrorMessage message={conversationError.message} onRetry={refetchConversation} />;

  const otherId = conversation?.participantIds.find((id) => id !== currentUser.id);

  return (
    <div className="flex h-full flex-col rounded-lg border border-gray-200 bg-white">
      <div className="border-b border-gray-100 p-3">
        <h2 className="font-semibold">{otherId ? nameOf(otherId) : "Conversation"}</h2>
        {conversation?.listingId && (
          <p className="text-sm text-gray-600">
            About the listing{" "}
            <Link to={`/listings/${conversation.listingId}`} className="text-blue-700 underline">
              {conversation.listingTitle ?? conversation.listingId}
            </Link>
          </p>
        )}
        {conversation?.transactionId && (
          <p className="text-sm text-gray-600">
            About the request{" "}
            <Link to={`/transactions/${conversation.transactionId}`} className="text-blue-700 underline">
              {conversation.transactionId}
            </Link>
          </p>
        )}
      </div>

      <div className="max-h-[50vh] min-h-48 flex-1 overflow-y-auto p-3">
        {error ? (
          <ErrorMessage message={error.message} onRetry={refetch} />
        ) : loading ? (
          <Spinner />
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-gray-500">No messages yet. Say hello.</p>
        ) : (
          <ul className="space-y-2">
            {messages.map((m) => {
              const mine = m.senderId === currentUser.id;
              return (
                <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-lg px-3 py-2 ${mine ? "bg-blue-700 text-white" : "bg-gray-100"}`}>
                    <p className="whitespace-pre-wrap wrap-break-words">{m.text}</p>
                    <time dateTime={m.createdAt} className={`block text-xs ${mine ? "text-blue-100" : "text-gray-500"}`}>
                      {new Date(m.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-gray-100 p-3">
        <MessageForm
          conversationId={conversationId}
          onSent={() => {
            refetch();
            refetchConversation();
            refresh();
          }}
        />
      </div>
    </div>
  );
}