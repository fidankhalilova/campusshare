import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAllPages } from "../api/fetchAllPages";
import { getApiUserId, setApiUserId } from "../api/client";
import { UserContext } from "./userContextValue";

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(getApiUserId());
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchAllPages("/users")
      .then((list) => {
        if (cancelled) return;
        const saved = getApiUserId();
        const id = list.some((u) => u.id === saved)
          ? saved
          : (list[0]?.id ?? null);
        setApiUserId(id);
        setCurrentUserId(id);
        setUsers(list);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err);
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const switchUser = useCallback((id) => {
    setApiUserId(id);
    setCurrentUserId(id);
  }, []);

  const reload = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  // derived, not stored (T17)
  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId],
  );

  const value = useMemo(
    () => ({
      users,
      currentUser,
      switchUser,
      reload,
      isProvider: currentUser?.roles.includes("provider") ?? false,
      isConsumer: currentUser?.roles.includes("consumer") ?? false,
    }),
    [users, currentUser, switchUser, reload],
  );

  // children only render once a user is selected
    if (status === "loading")
    return <p role="status" className="p-8 text-center text-gray-500">Loading users…</p>;
    if (status === "error")
    return (
      <div role="alert" className="mx-auto mt-8 max-w-md rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-800">Could not load users: {error?.message}</p>
        <button
          onClick={reload}
          className="mt-4 rounded bg-red-700 px-4 py-2 text-white hover:bg-red-800"
        >
          Try again
        </button>
      </div>
    );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
