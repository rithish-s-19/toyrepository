import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getOnlineMemberCount, workspaceSocket } from "../lib/workspaceSocket";
import "./Dashboard.css";

function Dashboard({ toys = [], user, onLogout, onAddToCart }) {
  const userName = user?.name || "there";
  const role = user?.role === "student" ? "customer" : user?.role || "customer";
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addedToyId, setAddedToyId] = useState(null);
  const [socketStatus, setSocketStatus] = useState(
    workspaceSocket.connected ? "Connected" : "Connecting"
  );
  const [onlineMembers, setOnlineMembers] = useState(getOnlineMemberCount);

  useEffect(() => {
    function handleConnect() {
      setSocketStatus("Connected");
    }
    function handleDisconnect() {
      setSocketStatus("Reconnecting");
    }
    function handleConnectError() {
      setSocketStatus("Offline");
    }
    function handlePresence({ count }) {
      setOnlineMembers(count);
    }

    workspaceSocket.on("connect", handleConnect);
    workspaceSocket.on("disconnect", handleDisconnect);
    workspaceSocket.on("connect_error", handleConnectError);
    workspaceSocket.on("workspace:presence", handlePresence);

    if (workspaceSocket.connected) handleConnect();

    return () => {
      workspaceSocket.off("connect", handleConnect);
      workspaceSocket.off("disconnect", handleDisconnect);
      workspaceSocket.off("connect_error", handleConnectError);
      workspaceSocket.off("workspace:presence", handlePresence);
    };
  }, []);

  const categories = useMemo(() => {
    const unique = new Set(toys.map((t) => t.category || "General"));
    return ["All", ...Array.from(unique)];
  }, [toys]);

  const filteredToys = useMemo(() => {
    return toys.filter((toy) => {
      const matchesCategory =
        selectedCategory === "All" || (toy.category || "General") === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        toy.name?.toLowerCase().includes(q) ||
        toy.producerName?.toLowerCase().includes(q) ||
        toy.category?.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [toys, selectedCategory, searchQuery]);

  function handleAddToCart(toy) {
    if (!onAddToCart) return;
    onAddToCart(toy);
    setAddedToyId(toy.id);
    setTimeout(() => {
      setAddedToyId((prev) => (prev === toy.id ? null : prev));
    }, 1200);
  }

  return (
    <div className="dashboard-layout">
      <Sidebar onLogout={onLogout} user={user} />

      <main className="main-content">
        <Navbar user={user} />

        <div className="dashboard-content">
          {/* Split Editorial Hero Section */}
          <section className="hero-split">
            <div className="hero-copy">
              <span className="hero-eyebrow">Curated Toy Marketplace &bull; {role}</span>
              <h1 className="hero-title">
                Timeless playthings crafted for curious minds, {userName}.
              </h1>
              <p className="hero-subtitle">
                {role === "producer"
                  ? "Publish your handcrafted toys, manage live inventory, and fulfill customer orders seamlessly."
                  : role === "admin"
                    ? "Oversee ToyJoy producers, customer orders, and marketplace security from one editorial console."
                    : "Discover heirloom-quality toys listed directly by verified independent producers."}
              </p>
              <div className="hero-actions">
                <Link
                  to={role === "producer" || role === "admin" ? "/products" : "/cart"}
                  className="btn-primary-cobalt"
                >
                  {role === "producer" ? "Open Producer Studio →" : role === "admin" ? "Manage All Toys →" : "Go to Shopping Cart →"}
                </Link>
                <Link to="/categories" className="btn-outline-editorial">
                  Explore Categories
                </Link>
              </div>
            </div>

            <div className="hero-showcase-frame">
              <div className="hero-showcase-grid">
                <div className="showcase-tile">
                  <span className="showcase-emoji">🧸</span>
                  <span>Plush</span>
                </div>
                <div className="showcase-tile">
                  <span className="showcase-emoji">🚗</span>
                  <span>Vehicles</span>
                </div>
                <div className="showcase-tile">
                  <span className="showcase-emoji">🧩</span>
                  <span>STEM</span>
                </div>
                <div className="showcase-tile">
                  <span className="showcase-emoji">🎁</span>
                  <span>Gifts</span>
                </div>
              </div>
              <div className="hero-showcase-caption">
                <span>Featured Collection</span>
                <strong>{toys.length} Active Listings</strong>
              </div>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue">📦</div>
              <div className="stat-info">
                <p>Toys Available</p>
                <h2>{toys.length} Items</h2>
                <span>Listed by Producers</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">⭐</div>
              <div className="stat-info">
                <p>Featured Toy</p>
                <h2>{toys[0]?.name || "Toy Car"}</h2>
                <span>₹{toys[0]?.price ?? 499}</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon pink">👥</div>
              <div className="stat-info">
                <p>Account Role</p>
                <h2 style={{ textTransform: "capitalize" }}>{role}</h2>
                <span>Signed in as {userName}</span>
              </div>
            </div>
          </section>

          <section className="live-workspace-card" aria-labelledby="live-workspace-heading">
            <div className="live-workspace-copy">
              <span className={`live-workspace-indicator ${socketStatus === "Connected" ? "connected" : ""}`} />
              <div>
                <h2 id="live-workspace-heading">Live marketplace</h2>
                <p>{onlineMembers} authenticated {onlineMembers === 1 ? "member" : "members"} online</p>
              </div>
            </div>
            <div className="live-workspace-actions">
              <span className={`live-workspace-status ${socketStatus === "Connected" ? "connected" : ""}`}>
                Socket.IO {socketStatus}
              </span>
              <Link to="/notifications" className="view-all-link">
                Open activity &amp; chat &rarr;
              </Link>
            </div>
          </section>

          <section className="dashboard-card">
            <div className="card-heading">
              <h3>ToyJoy Storefront Catalog</h3>
              {(role === "admin" || role === "producer") && (
                <Link to="/products" className="view-all-link">
                  + List New Toy &rarr;
                </Link>
              )}
            </div>

            <div className="store-controls">
              <input
                type="search"
                className="store-search-input"
                placeholder="Search toys, categories, or producers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="category-pills">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`category-pill ${selectedCategory === cat ? "active" : ""}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredToys.length === 0 ? (
              <p className="empty-catalog-msg">
                No toys match your search yet.{" "}
                {(role === "producer" || role === "admin") && (
                  <Link to="/products" className="view-all-link">Add a toy now →</Link>
                )}
              </p>
            ) : (
              <div className="store-grid">
                {filteredToys.map((toy) => {
                  const outOfStock = typeof toy.stock === "number" && toy.stock <= 0;
                  return (
                    <article className="store-toy-card" key={toy.id}>
                      <div className="store-toy-top">
                        <span className="store-toy-emoji">{toy.emoji || "🧸"}</span>
                        <span className="store-toy-category">{toy.category || "General"}</span>
                      </div>
                      <h4 className="store-toy-title">{toy.name}</h4>
                      <p className="store-toy-producer">
                        By <strong>{toy.producerName || "ToyJoy Studio"}</strong>
                      </p>
                      <p className="store-toy-desc">
                        {toy.description || "Crafted for joyful, safe, and imaginative playtime."}
                      </p>
                      <div className="store-toy-meta">
                        <span className="store-toy-price">₹{toy.price ?? 499}</span>
                        <span className={`store-toy-stock ${outOfStock ? "out" : ""}`}>
                          {outOfStock ? "Out of stock" : `${toy.stock ?? 25} in stock`}
                        </span>
                      </div>
                      {role !== "producer" && (
                        <button
                          type="button"
                          className="store-add-cart-btn"
                          disabled={outOfStock}
                          onClick={() => handleAddToCart(toy)}
                        >
                          {outOfStock
                            ? "Out of Stock"
                            : addedToyId === toy.id
                              ? "✓ Added to Cart"
                              : "Add to Cart"}
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default Dashboard;
