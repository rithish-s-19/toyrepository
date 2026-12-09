import { useContext, useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AuthContext from "../lib/AuthContext";

const INITIAL_REVIEWS = [
  {
    id: "rev-1",
    author: "Ananya R.",
    toyName: "Teddy Bear",
    rating: 5,
    comment: "Super soft and safe stitching. My kids love it!"
  },
  {
    id: "rev-2",
    author: "Karthik M.",
    toyName: "Toy Car",
    rating: 5,
    comment: "Great build quality and fast shipping from the producer."
  }
];

function Reviews({ toys = [] }) {
  const { user } = useContext(AuthContext);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [toyName, setToyName] = useState(toys[0]?.name || "Toy Car");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  function handleAddReview(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: user?.name || "Customer",
        toyName,
        rating: Number(rating),
        comment: comment.trim()
      },
      ...prev
    ]);
    setComment("");
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-heading">
            <h1>Customer Reviews</h1>
            <p>Verified ratings and feedback on ToyJoy toys.</p>
          </div>

          <section className="dashboard-card">
            <div className="card-heading">
              <h3>⭐ Leave a Toy Review</h3>
            </div>
            <form onSubmit={handleAddReview} className="product-form">
              <div className="product-form-field">
                <label htmlFor="review-toy">Toy</label>
                <select
                  id="review-toy"
                  className="product-select"
                  value={toyName}
                  onChange={(e) => setToyName(e.target.value)}
                >
                  {(toys.length > 0 ? toys : [{ id: "1", name: "Toy Car" }, { id: "2", name: "Teddy Bear" }]).map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div className="product-form-field">
                <label htmlFor="review-rating">Rating</label>
                <select
                  id="review-rating"
                  className="product-select"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                >
                  <option value={5}>5 Stars ⭐⭐⭐⭐⭐</option>
                  <option value={4}>4 Stars ⭐⭐⭐⭐</option>
                  <option value={3}>3 Stars ⭐⭐⭐</option>
                </select>
              </div>
              <div className="product-form-field">
                <label htmlFor="review-comment">Comment</label>
                <input
                  id="review-comment"
                  type="text"
                  placeholder="Share your experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>
              <div className="form-buttons-group">
                <button type="submit" className="product-submit-button">
                  Post Review
                </button>
              </div>
            </form>
          </section>

          <section className="dashboard-card">
            <div className="card-heading">
              <h3>Recent Reviews ({reviews.length})</h3>
            </div>
            {reviews.map((rev) => (
              <div className="toy-item" key={rev.id}>
                <div className="toy-image">⭐</div>
                <div className="toy-info">
                  <h4>{rev.toyName} &bull; {"⭐".repeat(rev.rating)}</h4>
                  <p>{rev.comment} — <strong>{rev.author}</strong></p>
                </div>
              </div>
            ))}
          </section>
        </div>
        <Footer />
      </main>
    </div>
  );
}

export default Reviews;
