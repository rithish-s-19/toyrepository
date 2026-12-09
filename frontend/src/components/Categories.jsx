import { Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

const CATEGORY_META = [
  { name: "Plush", emoji: "🧸", desc: "Soft, huggable companions for all ages." },
  { name: "Vehicles", emoji: "🚗", desc: "Cars, trains, rockets, and RC racers." },
  { name: "Educational", emoji: "🧩", desc: "STEM kits, puzzles, and building blocks." },
  { name: "Action Figures", emoji: "🤖", desc: "Robots, heroes, and imaginative playsets." },
  { name: "Board Games", emoji: "🎲", desc: "Family game night favorites and classics." },
  { name: "General", emoji: "🎁", desc: "Everyday playful surprises and gift sets." }
];

function Categories({ toys = [] }) {
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-heading">
            <h1>Toy Categories</h1>
            <p>Explore toys organized by play style and age group.</p>
          </div>

          <div className="store-grid">
            {CATEGORY_META.map((cat) => {
              const count = toys.filter(
                (t) => (t.category || "General") === cat.name
              ).length;

              return (
                <article className="store-toy-card" key={cat.name}>
                  <div className="store-toy-top">
                    <span className="store-toy-emoji">{cat.emoji}</span>
                    <span className="store-toy-category">{count} {count === 1 ? "toy" : "toys"}</span>
                  </div>
                  <h4 className="store-toy-title">{cat.name}</h4>
                  <p className="store-toy-desc">{cat.desc}</p>
                  <Link
                    to="/dashboard"
                    className="store-add-cart-btn"
                    style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}
                  >
                    Browse {cat.name} &rarr;
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
}

export default Categories;
