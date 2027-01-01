import { NavLink } from "react-router-dom";
import { useUser } from "../../hooks/useUser";

const shorten = (text = "") => (text.length > 50 ? `${text.slice(0, 50)}…` : text);

function lastMessageInfo(last) {
  if (!last) return null;
  if (typeof last === "string") return { text: last, senderId: null };
  return { text: last.text ?? "", senderId: last.senderId ?? null };
}

export default function ConversationList({ conversations }) {
  const { currentUser, users } = useUser();
  const nameOf = (id) => users.find((u) => u.id === id)?.name ?? "Unknown user";

  const sorted = [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
      {sorted.map((c) => {
        const otherId = c.participantIds.find((id) => id !== currentUser.id);
        const last = lastMessageInfo(c.lastMessage);
        return (
          <li key={c.id}>
            <NavLink
              to={`/messages/${c.id}`}
              className={({ isActive }) =>
                `flex items-start justify-between gap-2 p-3 hover:bg-gray-50 ${isActive ? "bg-blue-50" : ""}`
              }
            >
              <span className="min-w-0">
                <span className={`block truncate ${c.unreadCount ? "font-bold" : "font-medium"}`}>
                  {nameOf(otherId)}
                </span>
                {c.listingTitle && <span className="block truncate text-xs text-gray-500">{c.listingTitle}</span>}
                <span className="block truncate text-sm text-gray-600">
                  {last ? `${last.senderId === currentUser.id ? "You: " : ""}${shorten(last.text)}` : "No messages yet"}
                </span>
              </span>
              {c.unreadCount > 0 && (
                <span className="shrink-0 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                  <span aria-hidden="true">{c.unreadCount}</span>
                  <span className="sr-only">{c.unreadCount} unread messages</span>
                </span>
              )}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}