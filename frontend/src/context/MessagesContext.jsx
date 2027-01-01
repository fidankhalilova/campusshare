import { useCallback, useEffect, useMemo, useState } from "react";
import { getConversations, totalUnread } from "../api/messages";
import { MessagesContext } from "./messagesContextValue";

const NONE = [];

export function MessagesProvider({ userId, children }) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null, userId: null, conversations: NONE, error: null });
  const key = `${userId}#${tick}`;

  useEffect(() => {
    let cancelled = false;
    getConversations()
      .then((conversations) => !cancelled && setResult({ key, userId, conversations, error: null }))
      .catch((error) => !cancelled && setResult({ key, userId, conversations: NONE, error }));
    return () => {
      cancelled = true;
    };
  }, [key, userId]);

  const refresh = useCallback(() => setTick((n) => n + 1), []);

  const mine = result.userId === userId;
  const conversations = mine ? result.conversations : NONE;
  const loading = result.key !== key;
  const error = mine && !loading ? result.error : null;
  const unreadCount = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)

  const value = useMemo(
    () => ({ conversations, unreadCount, loading, error, refresh }),
    [conversations, unreadCount, loading, error, refresh],
  );
  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}