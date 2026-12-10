import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthContext from "../lib/AuthContext";

export function NavNotifications() {
  const location = useLocation();
  const isActive = location?.pathname === "/notifications";

  return (
    <Link
      to="/notifications"
      className={`nav-link-item ${isActive ? "active" : ""}`}
      title="Notifications"
    >
      Activity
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
      className={`nav-link-item ${isActive ? "active" : ""}`}
      title="Cart"
    >
      Cart{count > 0 ? ` (${count})` : ""}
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
  const role = currentUser?.role === "student" ? "customer" : currentUser?.role || "customer";

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to="/dashboard" className="navbar-brand">
          Toy<span>Joy</span>
        </Link>
        <nav className="navbar-links">
          <Link to="/dashboard" className="nav-link-item">Storefront</Link>
          <Link to="/categories" className="nav-link-item">Categories</Link>
          <Link to="/promotions" className="nav-link-item">Offers</Link>
        </nav>
      </div>

      <div className="navbar-right">
        {role !== "producer" && <NavCart />}
        <NavNotifications />
        <NavProfile user={currentUser} />
        <Link
          to={role === "producer" || role === "admin" ? "/products" : "/cart"}
          className="nav-pill-cta"
        >
          {role === "producer" ? "+ List Toy" : role === "admin" ? "Manage Catalog" : "Checkout →"}
        </Link>
      </div>
    </header>
  );
}

export default Navbar;
