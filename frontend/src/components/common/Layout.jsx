import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { FavouritesProvider } from "../../context/FavouritesContext";
import { useUser } from "../../hooks/useUser";
import { BundleProvider } from "../../context/BundleContext";
import UserSwitcher from "./UserSwitcher";
import { MessagesProvider } from "../../context/MessagesContext";
import { useMessages } from "../../hooks/useMessages";

const NAV_ITEMS = [
  { to: "/", label: "Discover" },
  { to: "/favourites", label: "Favourites", role: "consumer" },
  { to: "/my-listings", label: "My listings", role: "provider" },
  { to: "/transactions", label: "Transactions" },
  { to: "/bundle", label: "Bundle", role: "consumer" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/profile", label: "Profile" },
  { to: "/messages", label: "Messages" },
];

// header links (tablet and desktop)
const linkClass = ({ isActive }) =>
  `rounded px-3 py-2 text-sm hover:bg-gray-100 lg:px-2 lg:py-1 ${
    isActive ? "font-bold text-blue-700" : "text-gray-700"
  }`;

// sidebar links (phone)
const drawerLinkClass = ({ isActive }) =>
  `block rounded px-3 py-3 text-base hover:bg-gray-100 ${
    isActive ? "bg-blue-50 font-bold text-blue-700" : "text-gray-700"
  }`;

function NavLabel({ item }) {
  const { unreadCount } = useMessages();
  return (
    <>
      {item.label}
      {item.to === "/messages" && unreadCount > 0 && (
        <span className="ml-1 rounded-full bg-red-600 px-1.5 py-0.5 text-xs font-semibold text-white">
          <span aria-hidden="true">{unreadCount}</span>
          <span className="sr-only"> unread messages</span>
        </span>
      )}
    </>
  );
}

function LayoutShell() {
  const { currentUser } = useUser();
  const { unreadCount } = useMessages();
  const links = NAV_ITEMS.filter(
    (item) => !item.role || currentUser.roles.includes(item.role),
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const panelRef = useRef(null);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus(); // give focus back to the burger button
  }, []);

  // close the sidebar after switching user
  const [seenUserId, setSeenUserId] = useState(currentUser.id);
  if (seenUserId !== currentUser.id) {
    setSeenUserId(currentUser.id);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        closeMenu();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
        "a[href], button:not([disabled]), select",
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, closeMenu]);

  // if the window grows to tablet size while the sidebar is open, close it
  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const onChange = (e) => {
      if (e.matches) setMenuOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-blue-700 focus:shadow"
      >
        Skip to main content
      </a>

      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-gray-200 bg-white px-4 py-3">
        <NavLink to="/" className="order-1 text-lg font-bold text-blue-700">
          CampusShare
        </NavLink>

        {/* phone: burger button */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="order-2 ml-auto rounded p-2 hover:bg-gray-100 sm:hidden relative"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-600">
              <span className="sr-only">{unreadCount} unread messages</span>
            </span>
          )}
        </button>

        {/* tablet and desktop: switcher and nav in the header */}
        <div className="order-2 hidden w-full sm:ml-auto sm:block sm:w-auto lg:order-3 lg:ml-0">
          <UserSwitcher />
        </div>
        <nav
          aria-label="Main"
          className="order-3 hidden w-full flex-wrap gap-1 sm:flex lg:order-2 lg:w-auto lg:flex-1"
        >
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={linkClass}
            >
              <NavLabel item={item} />
            </NavLink>
          ))}
        </nav>
      </header>

      {/* phone: sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 sm:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeMenu}
            aria-hidden="true"
          />
          <div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col gap-5 overflow-y-auto bg-white p-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-blue-700">
                CampusShare
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeMenu}
                aria-label="Close menu"
                className="rounded p-2 hover:bg-gray-100"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <section aria-labelledby="menu-user-heading">
              <h2
                id="menu-user-heading"
                className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500"
              >
                Active user
              </h2>
              <UserSwitcher stacked />
            </section>

            <nav aria-label="Main">
              <ul className="space-y-1">
                {links.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      className={drawerLinkClass}
                      onClick={closeMenu}
                    >
                      <NavLabel item={item} />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      )}

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-5xl p-4 focus:outline-none"
      >
        <FavouritesProvider key={currentUser.id} userId={currentUser.id}>
          <BundleProvider userId={currentUser.id}>
            <Outlet />
          </BundleProvider>
        </FavouritesProvider>
      </main>
    </div>
  );
}

export default function Layout() {
  const { currentUser } = useUser();
  return (
    <MessagesProvider userId={currentUser.id}>
      <LayoutShell />
    </MessagesProvider>
  );
}