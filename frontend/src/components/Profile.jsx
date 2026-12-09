import { useContext } from "react";
import { Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AuthContext from "../lib/AuthContext";

const ROLE_INFO = {
  admin: {
    title: "Platform Administrator",
    description: "Full oversight of ToyJoy marketplace, single-admin governance, users, and security.",
    permissions: [
      "Manage all toys across every producer",
      "View all Customers, Producers, and single Admin account",
      "Oversee and update all customer orders",
      "Configure Axios domain whitelisting & system security"
    ],
    links: [
      { label: "Manage All Toys →", to: "/products" },
      { label: "Users & Roles →", to: "/customers" },
      { label: "Security Settings →", to: "/settings" }
    ]
  },
  producer: {
    title: "Verified Toy Producer",
    description: "Create, edit, and manage your toy listings for ToyJoy customers to discover and buy.",
    permissions: [
      "List new toys with pricing, stock, and categories",
      "Edit or remove your own listed toys",
      "Track and update status on customer orders for your toys",
      "Collaborate in real-time via Notifications & Chat"
    ],
    links: [
      { label: "Producer Studio (My Toys) →", to: "/products" },
      { label: "Customer Orders →", to: "/my-orders" },
      { label: "ToyJoy Assistant →", to: "/assistant" }
    ]
  },
  customer: {
    title: "ToyJoy Shopper",
    description: "Browse toys listed by verified producers, add favorites to cart, and track deliveries.",
    permissions: [
      "Browse & search toys across all categories",
      "Add toys to Shopping Cart and place orders",
      "Track real-time order status in My Orders",
      "Ask ToyJoy Assistant for gift recommendations"
    ],
    links: [
      { label: "Browse Toy Store →", to: "/dashboard" },
      { label: "View Shopping Cart →", to: "/cart" },
      { label: "My Orders →", to: "/my-orders" }
    ]
  }
};

function Profile({ toys = [], orders = [] }) {
  const { user, cartCount } = useContext(AuthContext);
  const role = user?.role === "student" ? "customer" : user?.role || "customer";
  const info = ROLE_INFO[role] || ROLE_INFO.customer;
  const initials = (user?.name || "U").trim().charAt(0).toUpperCase();

  const myListedToysCount =
    role === "producer"
      ? toys.filter((t) => !t.producer || t.producer === user?.id || t.producer === user?._id).length
      : toys.length;

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-heading">
            <h1>My Profile</h1>
            <p>Account details, role permissions, and quick shortcuts.</p>
          </div>

          <section className="dashboard-card profile-hero-card">
            <div className="profile-avatar-lg">{initials}</div>
            <div className="profile-hero-info">
              <div className="profile-title-row">
                <h2>{user?.name || "ToyJoy User"}</h2>
                <span className={`role-pill role-${role}`}>{role}</span>
              </div>
              <p className="profile-subtitle">{info.title}</p>
              <p className="profile-email">📧 {user?.email || "Not provided"}</p>
              <p className="profile-desc">{info.description}</p>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue">🎭</div>
              <div className="stat-info">
                <p>Account Role</p>
                <h2 style={{ textTransform: "capitalize" }}>{role}</h2>
                <span>Authenticated Session</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                {role === "producer" ? "🧸" : "📦"}
              </div>
              <div className="stat-info">
                <p>{role === "producer" ? "My Listed Toys" : "My Orders"}</p>
                <h2>{role === "producer" ? myListedToysCount : orders.length}</h2>
                <span>{role === "producer" ? "Active in Catalog" : "Total Placed"}</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon pink">🛒</div>
              <div className="stat-info">
                <p>{role === "producer" ? "Catalog Total" : "Cart Items"}</p>
                <h2>{role === "producer" ? toys.length : cartCount || 0}</h2>
                <span>{role === "producer" ? "Across All Producers" : "Ready for Checkout"}</span>
              </div>
            </div>
          </section>

          <div className="demo-actions-grid">
            <section className="dashboard-card">
              <div className="card-heading">
                <h3>🔐 Role Capabilities</h3>
              </div>
              <ul className="profile-permissions-list">
                {info.permissions.map((perm) => (
                  <li key={perm}>✓ {perm}</li>
                ))}
              </ul>
            </section>

            <section className="dashboard-card">
              <div className="card-heading">
                <h3>⚡ Quick Actions</h3>
              </div>
              <div className="profile-quick-links">
                {info.links.map((item) => (
                  <Link key={item.to} to={item.to} className="profile-action-link">
                    {item.label}
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
}

export default Profile;
