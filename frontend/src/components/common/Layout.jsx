import { NavLink, Outlet } from "react-router-dom";
import { useUser } from "../../hooks/useUser";

const linkClass = ({ isActive }) =>
  `rounded px-2 py-1 text-sm hover:bg-gray-100 ${
    isActive ? "font-bold text-blue-700" : "text-gray-700"
  }`;

export default function Layout() {
  const { currentUser } = useUser();
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <NavLink to="/" className="text-lg font-bold text-blue-700">
          CampusShare
        </NavLink>
        <nav aria-label="Main" className="flex flex-1 flex-wrap gap-1">
          <NavLink to="/" className={linkClass}>Discover</NavLink>
          <NavLink to="/favourites" className={linkClass}>Favourites</NavLink>
          <NavLink to="/my-listings" className={linkClass}>My listings</NavLink>
          <NavLink to="/transactions" className={linkClass}>Transactions</NavLink>
          <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
          <NavLink to="/profile" className={linkClass}>Profile</NavLink>
        </nav>
        <span className="text-sm text-gray-600">{currentUser.name}</span>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        <Outlet key={currentUser.id} />
      </main>
    </div>
  );
}