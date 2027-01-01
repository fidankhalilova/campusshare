import { useCallback, useEffect, useState } from "react";
import { getConversation } from "../api/messages";

export function useConversation(conversationId) {
    const [tick, setTick] = useState(0);
    const [result, setResult] = useState({ key: null, conversation: null, error: null });
    const key = `${conversationId}#${tick}`;

    useEffect(() => {
        let cancelled = false;
        getConversation(conversationId)
            .then((conversation) => !cancelled && setResult({ key, conversation, error: null }))
            .catch((error) => !cancelled && setResult({ key, conversation: null, error }));
        return () => {
            cancelled = true;
        };
    }, [conversationId, key]);

    const refetch = useCallback(() => setTick((n) => n + 1), []);
    const loading = result.key !== key;

    return { conversation: result.conversation, loading, error: loading ? null : result.error, refetch };
}