import { Link, useParams } from "react-router-dom";
import ConversationList from "../components/messages/ConversationList";
import MessageThread from "../components/messages/MessageThread";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Spinner from "../components/common/Spinner";
import { useMessages } from "../hooks/useMessages";

export default function Messages() {
  const { conversationId } = useParams();
  const { conversations, loading, error, refresh } = useMessages();

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Messages</h1>
        <button type="button" onClick={refresh} className="text-sm text-blue-700 underline">
          Refresh
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
        <div className={conversationId ? "hidden md:block" : ""}>
          {error ? (
            <ErrorMessage message={error.message} onRetry={refresh} />
          ) : loading && conversations.length === 0 ? (
            <Spinner />
          ) : conversations.length === 0 ? (
            <EmptyState
              title="No conversations yet"
              message="Use “Message” on a listing or a request to start one."
            />
          ) : (
            <ConversationList conversations={conversations} />
          )}
        </div>

        <div className={conversationId ? "" : "hidden md:block"}>
          {conversationId ? (
            <>
              <Link to="/messages" className="mb-2 inline-block text-sm text-blue-700 underline md:hidden">
                ← All conversations
              </Link>
              <MessageThread key={conversationId} conversationId={conversationId} />
            </>
          ) : (
            <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">
              Select a conversation.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}