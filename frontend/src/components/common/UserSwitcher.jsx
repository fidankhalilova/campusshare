import { useId } from "react";
import { useUser } from "../../hooks/useUser";

export default function UserSwitcher({ stacked = false }) {
  const { users, currentUser, switchUser } = useUser();
  const selectId = useId();

  return (
    <div className={`flex w-full gap-2 ${stacked ? "flex-col" : "items-center"}`}>
      <label htmlFor={selectId} className="sr-only">
        Active user
      </label>
      <select
        id={selectId}
        value={currentUser.id}
        onChange={(e) => switchUser(e.target.value)}
        className={`min-w-0 rounded border border-gray-300 bg-white px-2 py-2 text-sm ${
          stacked ? "w-full" : "flex-1 sm:max-w-64 sm:flex-none lg:py-1"
        }`}
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.roles.join(", ")})
          </option>
        ))}
      </select>
      <ul aria-label="Roles of the active user" className="flex gap-1">
        {currentUser.roles.map((role) => (
          <li
            key={role}
            className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium capitalize text-blue-800"
          >
            {role}
          </li>
        ))}
      </ul>
    </div>
  );
}