import { NavLink, Outlet } from "react-router-dom";
import { useUser } from "../../hooks/useUser";

export default function Layout() {
  const { currentUser } = useUser();
  return (
    <>
      <header className="app-header">
        <NavLink to="/" className="brand">
          CampusShare
        </NavLink>
        <nav aria-label="Main">
          <NavLink to="/">Discover</NavLink>
          <NavLink to="/favourites">Favourites</NavLink>
          <NavLink to="/my-listings">My listings</NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <span>{currentUser.name}</span>{" "}
      </header>
      <main>
        <Outlet key={currentUser.id} />
      </main>
    </>
  );
}
