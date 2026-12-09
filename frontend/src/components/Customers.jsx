import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { getUsersApi } from "../lib/api";

function Customers() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    getUsersApi()
      .then((data) => {
        if (isMounted) setUsers(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (isMounted) setError(err.friendlyMessage || err.message || "Failed to load users.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-heading">
            <h1>Users &amp; Roles</h1>
            <p>View the single Admin account, Producers, and Customers registered on ToyJoy.</p>
          </div>

          <section className="dashboard-card">
            <div className="card-heading">
              <h3>Registered Accounts ({users.length})</h3>
            </div>

            {error && <p className="product-form-error" role="alert">{error}</p>}
            {isLoading ? (
              <p>Loading accounts...</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id || u._id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`role-pill role-${u.role}`}>{u.role}</span>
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

export default Customers;
