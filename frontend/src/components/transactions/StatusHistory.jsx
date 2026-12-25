import { useUser } from "../../hooks/useUser";
import { formatDateTime } from "../../utils/dates";
import StatusBadge from "../common/StatusBadge";

// Every status change, from the oldest to the newest.
export default function StatusHistory({ history }) {
  const { users } = useUser();

  return (
    <ol className="grid gap-3">
      {history.map((item) => {
        const user = users.find((u) => u.id === item.changedBy);
        return (
          <li key={item.status} className="flex flex-wrap items-center gap-2 text-sm">
            <StatusBadge status={item.status} />
            <span>
              by {user?.name ?? "Unknown user"} on {formatDateTime(item.changedAt)}
            </span>
            {item.reason && <span className="text-gray-600">Reason: {item.reason}</span>}
          </li>
        );
      })}
    </ol>
  );
}
