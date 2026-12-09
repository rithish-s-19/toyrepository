import { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthContext from "../lib/AuthContext";

function Sidebar({ onLogout, user }) {
  const auth = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = user || auth.user;
  const logout = onLogout || auth.onLogout;
  const rawRole = currentUser?.role || "customer";
  const role = rawRole === "student" ? "customer" : rawRole;

  const menuItems = [
    { name: role === "customer" ? "Toy Store" : "Dashboard", path: "/dashboard" },
    ...(role === "producer" || role === "admin"
      ? [{ name: role === "producer" ? "My Listed Toys" : "Manage Toys", path: "/products" }]
      : []),
    ...(role === "customer" || role === "admin"
      ? [{ name: `Cart${auth.cartCount ? ` (${auth.cartCount})` : ""}`, path: "/cart" }]
      : []),
    { name: role === "producer" ? "Customer Orders" : "My Orders", path: "/my-orders" },
    { name: "Categories", path: "/categories" },
    { name: "Promotions", path: "/promotions" },
    { name: "Reviews", path: "/reviews" },
    { name: "ToyJoy Assistant", path: "/assistant" },
    ...(role === "admin"
      ? [
          { name: "Users & Roles", path: "/customers" },
          { name: "Settings", path: "/settings" }
        ]
      : []),
    { name: "Profile", path: "/profile" }
  ];

  const handleLogoutClick = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>
          Toy<span>Joy</span>
        </h2>
        <span className={`role-pill role-${role}`}>{role}</span>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path === "/dashboard" && location.pathname === "/");

          return (
            <Link
              to={item.path}
              className={`menu-item ${isActive ? "active" : ""}`}
              key={item.path}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className="logout-button"
          onClick={handleLogoutClick}
          title="Sign out of ToyJoy Portal"
        >
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
