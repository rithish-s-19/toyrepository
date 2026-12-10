import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyOrders from "./components/Myorders";
import Products from "./components/Products";
import Customers from "./components/Customers";
import Categories from "./components/Categories";
import Promotions from "./components/Promotions";
import Reviews from "./components/Reviews";
import Settings from "./components/Settings";
import Notifications from "./components/Notifications";
import Profile from "./components/Profile";
import Cart from "./components/Cart";
import ChatAssistant from "./components/ChatAssistant";
import ErrorBoundary from "./components/ErrorBoundary";
import AuthContext from "./lib/AuthContext";
import { workspaceSocket } from "./lib/workspaceSocket";
import {
  getToys,
  createToyApi,
  updateToyApi,
  deleteToyApi,
  getProfileApi,
  logoutApi,
  getOrdersApi,
  createOrderApi,
  updateOrderStatusApi
} from "./lib/api";
import "./App.css";

function RequireAuth({ user, isLoadingAuth }) {
  if (isLoadingAuth) {
    return <div className="auth-loading" role="status">Checking your session...</div>;
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function RequireAdmin({ user, children }) {
  return user?.role === "admin"
    ? children
    : <Navigate to="/dashboard" replace />;
}

function RequireProducerOrAdmin({ user, children }) {
  return user?.role === "admin" || user?.role === "producer"
    ? children
    : <Navigate to="/dashboard" replace />;
}

function App() {
  const [toys, setToys] = useState([]);
  const [isLoadingToys, setIsLoadingToys] = useState(true);
  const [toyLoadError, setToyLoadError] = useState("");
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("toyjoy_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("toyjoy_cart", JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    let isMounted = true;
    getProfileApi()
      .then((profile) => {
        if (isMounted) {
          if (profile && (profile.id || profile._id) && profile.email) {
            setUser(profile);
          } else {
            setUser(null);
          }
        }
      })
      .catch(() => {
        if (isMounted) setUser(null);
      })
      .finally(() => {
        if (isMounted) setIsLoadingAuth(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      workspaceSocket.connect();
    } else {
      workspaceSocket.disconnect();
    }
  }, [user]);

  useEffect(() => {
    let isMounted = true;
    async function loadToysFromBackend() {
      if (!user) {
        setToys([]);
        setIsLoadingToys(false);
        return;
      }
      setIsLoadingToys(true);
      setToyLoadError("");
      try {
        const backendToys = await getToys();
        if (isMounted) {
          setToys(Array.isArray(backendToys) ? backendToys : []);
        }
      } catch (err) {
        if (isMounted) {
          setToyLoadError(err.friendlyMessage || err.message);
        }
      } finally {
        if (isMounted) {
          setIsLoadingToys(false);
        }
      }
    }
    loadToysFromBackend();
    return () => {
      isMounted = false;
    };
  }, [user]);

  useEffect(() => {
    let isMounted = true;
    async function loadOrdersFromBackend() {
      if (!user) {
        setOrders([]);
        return;
      }
      setIsLoadingOrders(true);
      try {
        const backendOrders = await getOrdersApi();
        if (isMounted) {
          setOrders(Array.isArray(backendOrders) ? backendOrders : []);
        }
      } catch {
        if (isMounted) setOrders([]);
      } finally {
        if (isMounted) setIsLoadingOrders(false);
      }
    }
    loadOrdersFromBackend();
    return () => {
      isMounted = false;
    };
  }, [user]);

  function handleLogin(userData) {
    setUser(userData);
  }

  async function handleLogout() {
    setUser(null);
    setCart([]);
    try {
      await logoutApi();
    } catch (err) {
      console.error("Failed to clear the server session", err);
    }
  }

  async function addToy(toy) {
    const createdToy = await createToyApi(toy);
    setToys((current) => [createdToy, ...current]);
  }

  async function updateToy(id, updatedFields) {
    const updatedToy = await updateToyApi(id, updatedFields);
    setToys((current) =>
      current.map((toy) => (toy.id === id ? updatedToy : toy))
    );
  }

  async function deleteToy(id) {
    await deleteToyApi(id);
    setToys((current) => current.filter((toy) => toy.id !== id));
  }

  function addToCart(toy) {
    setCart((current) => {
      const existing = current.find((item) => item.id === toy.id);
      if (existing) {
        return current.map((item) =>
          item.id === toy.id
            ? { ...item, quantity: Math.min(item.quantity + 1, toy.stock ?? 99) }
            : item
        );
      }
      return [
        ...current,
        {
          id: toy.id,
          name: toy.name,
          emoji: toy.emoji || "🧸",
          price: typeof toy.price === "number" ? toy.price : 499,
          producerName: toy.producerName || "ToyJoy Studio",
          stock: toy.stock ?? 25,
          quantity: 1
        }
      ];
    });
  }

  function updateCartQuantity(id, quantity) {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(quantity, item.stock ?? 99) }
          : item
      )
    );
  }

  function removeFromCart(id) {
    setCart((current) => current.filter((item) => item.id !== id));
  }

  async function placeOrder(shippingAddress) {
    const order = await createOrderApi({
      items: cart.map((item) => ({ toyId: item.id, quantity: item.quantity })),
      shippingAddress
    });
    setOrders((current) => [order, ...current]);
    setCart([]);
    const refreshedToys = await getToys();
    if (Array.isArray(refreshedToys)) {
      setToys(refreshedToys);
    }
    return order;
  }

  async function updateOrderStatus(orderId, status) {
    const updated = await updateOrderStatusApi(orderId, status);
    setOrders((current) =>
      current.map((o) => (o.id === orderId ? updated : o))
    );
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AuthContext.Provider value={{ user, onLogout: handleLogout, cartCount }}>
      <BrowserRouter>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route
              path="/login"
              element={<Login onLogin={handleLogin} />}
            />
            <Route
              path="/register"
              element={
                user ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <Register />
                )
              }
            />
            <Route element={<RequireAuth user={user} isLoadingAuth={isLoadingAuth} />}>
              <Route
                path="/dashboard"
                element={
                  <Dashboard
                    toys={toys}
                    user={user}
                    onLogout={handleLogout}
                    onAddToCart={addToCart}
                  />
                }
              />
              <Route
                path="/my-orders"
                element={
                  <MyOrders
                    orders={orders}
                    isLoading={isLoadingOrders}
                    user={user}
                    onUpdateStatus={updateOrderStatus}
                  />
                }
              />
              <Route
                path="/products"
                element={
                  <RequireProducerOrAdmin user={user}>
                    <Products
                      toys={toys}
                      user={user}
                      isLoading={isLoadingToys}
                      loadError={toyLoadError}
                      onAddToy={addToy}
                      onUpdateToy={updateToy}
                      onDeleteToy={deleteToy}
                    />
                  </RequireProducerOrAdmin>
                }
              />
              <Route
                path="/customers"
                element={<RequireAdmin user={user}><Customers /></RequireAdmin>}
              />
              <Route path="/categories" element={<Categories toys={toys} />} />
              <Route path="/promotions" element={<Promotions />} />
              <Route path="/reviews" element={<Reviews toys={toys} />} />
              <Route
                path="/settings"
                element={<RequireAdmin user={user}><Settings /></RequireAdmin>}
              />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/profile" element={<Profile toys={toys} orders={orders} />} />
              <Route
                path="/cart"
                element={
                  <Cart
                    cart={cart}
                    onUpdateQuantity={updateCartQuantity}
                    onRemove={removeFromCart}
                    onPlaceOrder={placeOrder}
                  />
                }
              />
              <Route path="/assistant" element={<ChatAssistant />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </ErrorBoundary>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
