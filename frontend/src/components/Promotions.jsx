import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

const PROMOS = [
  {
    code: "TOYJOY10",
    title: "10% Off First Toy Order",
    desc: "Valid on all plush toys, vehicles, and building blocks.",
    badge: "Active"
  },
  {
    code: "PLAYTIME20",
    title: "20% Off Educational STEM Kits",
    desc: "Save big on puzzles and STEM learning toys this season.",
    badge: "Popular"
  },
  {
    code: "FREESHIP",
    title: "Free Express Shipping",
    desc: "Complimentary delivery on orders above ₹999.",
    badge: "Limited"
  }
];

function Promotions() {
  const [copiedCode, setCopiedCode] = useState("");

  function handleCopy(code) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 1800);
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-heading">
            <h1>Promotions &amp; Offers</h1>
            <p>Active ToyJoy store deals and seasonal discount codes.</p>
          </div>

          <div className="store-grid">
            {PROMOS.map((promo) => (
              <article className="store-toy-card" key={promo.code}>
                <div className="store-toy-top">
                  <span className="store-toy-emoji">🏷️</span>
                  <span className="store-toy-category">{promo.badge}</span>
                </div>
                <h4 className="store-toy-title">{promo.title}</h4>
                <p className="store-toy-desc">{promo.desc}</p>
                <div className="store-toy-meta">
                  <span className="store-toy-price">{promo.code}</span>
                </div>
                <button
                  type="button"
                  className="store-add-cart-btn"
                  onClick={() => handleCopy(promo.code)}
                >
                  {copiedCode === promo.code ? "✓ Copied Code!" : "📋 Copy Coupon Code"}
                </button>
              </article>
            ))}
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
}

export default Promotions;
