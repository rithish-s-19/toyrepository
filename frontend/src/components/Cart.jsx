import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

function Cart({ cart = [], onUpdateQuantity, onRemove, onPlaceOrder }) {
  const navigate = useNavigate();
  const [shippingAddress, setShippingAddress] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalAmount = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * item.quantity,
    0
  );

  async function handleCheckout(e) {
    e.preventDefault();
    if (cart.length === 0) return;
    setCheckoutError("");
    setIsSubmitting(true);
    try {
      await onPlaceOrder(shippingAddress);
      navigate("/my-orders");
    } catch (err) {
      setCheckoutError(
        err.response?.data?.message ||
          err.friendlyMessage ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-heading">
            <h1>Shopping Cart</h1>
            <p>Review your selected toys and complete your order.</p>
          </div>

          {cart.length === 0 ? (
            <section className="dashboard-card">
              <p style={{ marginBottom: "16px" }}>Your shopping cart is empty.</p>
              <Link to="/dashboard" className="product-submit-button" style={{ display: "inline-block", textDecoration: "none" }}>
                Browse Toy Store &rarr;
              </Link>
            </section>
          ) : (
            <div className="cart-layout">
              <section className="dashboard-card">
                <div className="card-heading">
                  <h3>Cart Items ({cart.reduce((s, i) => s + i.quantity, 0)})</h3>
                </div>
                {cart.map((item) => (
                  <div className="toy-item" key={item.id}>
                    <div className="toy-image">{item.emoji}</div>
                    <div className="toy-info">
                      <h4>{item.name}</h4>
                      <p>
                        ₹{item.price} each &bull; By {item.producerName}
                      </p>
                    </div>
                    <div className="cart-qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="toy-delete-btn"
                        onClick={() => onRemove(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              <section className="dashboard-card">
                <div className="card-heading">
                  <h3>Order Summary</h3>
                </div>
                {checkoutError && (
                  <p className="product-form-error" role="alert" style={{ marginBottom: "12px" }}>
                    {checkoutError}
                  </p>
                )}
                <form onSubmit={handleCheckout} className="checkout-form">
                  <div className="product-form-field">
                    <label htmlFor="shipping-address">Shipping Address</label>
                    <input
                      id="shipping-address"
                      type="text"
                      placeholder="123 Rainbow Street, Toy City"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                    />
                  </div>
                  <div className="checkout-total-row">
                    <span>Total Amount</span>
                    <strong>₹{totalAmount}</strong>
                  </div>
                  <button
                    type="submit"
                    className="product-submit-button"
                    disabled={isSubmitting}
                    style={{ width: "100%" }}
                  >
                    {isSubmitting ? "Placing Order..." : `Place Order (₹${totalAmount}) →`}
                  </button>
                </form>
              </section>
            </div>
          )}
        </div>
        <Footer />
      </main>
    </div>
  );
}

export default Cart;
