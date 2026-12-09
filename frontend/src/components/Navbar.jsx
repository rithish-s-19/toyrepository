import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthContext from "../lib/AuthContext";

export function NavNotifications() {
  const location = useLocation();
  const isActive = location?.pathname === "/notifications";

  return (
    <Link
      to="/notifications"
      className={`notification ${isActive ? "active" : ""}`}
      title="Notifications"
    >
      Notifications
    </Link>
  );
}

export function NavCart() {
  const auth = useContext(AuthContext);
  const location = useLocation();
  const isActive = location?.pathname === "/cart";
  const count = auth.cartCount || 0;

  return (
    <Link
      to="/cart"
      className={`nav-cart ${isActive ? "active" : ""}`}
      title="Cart"
    >
      🛒 Cart{count > 0 ? ` (${count})` : ""}
    </Link>
  );
}

export function NavProfile({ user }) {
  const location = useLocation();
  const isActive = location?.pathname === "/profile";
  const displayName = user?.name || "User";
  const rawRole = user?.role || "customer";
  const role = rawRole === "student" ? "customer" : rawRole;

  return (
    <Link
      to="/profile"
      className={`admin-profile ${isActive ? "active" : ""}`}
      title="Profile"
    >
      <span>{displayName}</span>
      <span className={`role-pill role-${role}`}>{role}</span>
    </Link>
  );
}

function Navbar({ user }) {
  const auth = useContext(AuthContext);
  const currentUser = user || auth.user;
  return (
    <header className="navbar">
      <div className="navbar-right">
        {currentUser?.role !== "producer" && <NavCart />}
        <NavNotifications />
        <NavProfile user={currentUser} />
      </div>
    </header>
  );
}

export default Navbar;
