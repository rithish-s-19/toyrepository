import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

const statuses = ["Processing", "Shipped", "Delivered", "Cancelled"];

function MyOrders({ orders = [], isLoading, user, onUpdateStatus }) {
  const canManageStatus = user?.role === "admin" || user?.role === "producer";

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="dashboard-content">
          <div className="page-heading">
            <h1>{user?.role === "producer" ? "Customer Orders" : "My Orders"}</h1>
            <p>
              {user?.role === "producer"
                ? "Track and update orders containing toys you listed."
                : "View your ToyJoy order history and delivery status."}
            </p>
          </div>

          <section className="dashboard-card">
            <div className="card-heading">
              <h3>Orders ({orders.length})</h3>
            </div>

            {isLoading ? (
              <p>Loading orders...</p>
            ) : orders.length === 0 ? (
              <p>No orders found yet.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Toys</th>
                      <th>Shipping</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id?.slice(-6).toUpperCase()}</td>
                        <td>{order.customerName}</td>
                        <td>
                          {order.items?.map((item, idx) => (
                            <div key={`${order.id}-${idx}`}>
                              {item.emoji} {item.name} × {item.quantity} (₹{item.price})
                            </div>
                          ))}
                        </td>
                        <td>{order.shippingAddress}</td>
                        <td>
                          <strong>₹{order.totalAmount}</strong>
                        </td>
                        <td>
                          {canManageStatus ? (
                            <select
                              className="order-status-select"
                              value={order.status}
                              onChange={(e) => onUpdateStatus(order.id, e.target.value)}
                            >
                              {statuses.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className={`status ${order.status?.toLowerCase()}`}>
                              {order.status}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default MyOrders;
