import { useUser } from "../../hooks/useUser";

export default function UserSwitcher() {
  const { users, currentUser, switchUser } = useUser();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="user-switcher" className="sr-only">
        Active user
      </label>
      <select
        id="user-switcher"
        value={currentUser.id}
        onChange={(e) => switchUser(e.target.value)}
        className="max-w-52 rounded border border-gray-300 bg-white px-2 py-1 text-sm"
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