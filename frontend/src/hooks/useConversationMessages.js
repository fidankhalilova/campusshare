import { useCallback, useEffect, useMemo, useState } from "react";
import { getMessages } from "../api/messages";

export function useConversationMessages(conversationId) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null, messages: [], error: null });
  const key = `${conversationId}#${tick}`;

  useEffect(() => {
    let cancelled = false;
    getMessages(conversationId)
      .then((list) => !cancelled && setResult({ key, messages: list, error: null }))
      .catch((error) => !cancelled && setResult({ key, messages: [], error }));
    return () => {
      cancelled = true;
    };
  }, [conversationId, key]);

  const refetch = useCallback(() => setTick((n) => n + 1), []);
  const loading = result.key !== key;
  const messages = useMemo(
    () => [...result.messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [result.messages],
  );

  return { messages, loading, error: loading ? null : result.error, refetch };
}