import { NavLink, Outlet } from "react-router-dom";
import { FavouritesProvider } from "../../context/FavouritesContext";
import { useUser } from "../../hooks/useUser";
import UserSwitcher from "./UserSwitcher";

const NAV_ITEMS = [
  { to: "/", label: "Discover" },
  { to: "/favourites", label: "Favourites", role: "consumer" },
  { to: "/my-listings", label: "My listings", role: "provider" },
  { to: "/transactions", label: "Transactions" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/profile", label: "Profile" },
];

const linkClass = ({ isActive }) =>
  `rounded px-2 py-1 text-sm hover:bg-gray-100 ${
    isActive ? "font-bold text-blue-700" : "text-gray-700"
  }`;

export default function Layout() {
  const { currentUser } = useUser();
  const links = NAV_ITEMS.filter(
    (item) => !item.role || currentUser.roles.includes(item.role),
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <NavLink to="/" className="text-lg font-bold text-blue-700">
          CampusShare
        </NavLink>
        <nav aria-label="Main" className="flex flex-1 flex-wrap gap-1">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <UserSwitcher />
      </header>
      <main className="mx-auto max-w-5xl p-4">
        <FavouritesProvider key={currentUser.id} userId={currentUser.id}>
          <Outlet />
        </FavouritesProvider>
      </main>
    </div>
  );
}
