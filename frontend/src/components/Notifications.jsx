import { useContext, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AuthContext from "../lib/AuthContext";
import { getWorkspaceSnapshot } from "../lib/api";
import { workspaceSocket } from "../lib/workspaceSocket";
import "./Notifications.css";

function mergeRecent(current, incoming, newestFirst) {
  const entries = new Map([...incoming, ...current].map((item) => [item.id, item]));
  return [...entries.values()]
    .sort((left, right) => new Date(left.createdAt) - new Date(right.createdAt))
    .slice(-100)
    .sort((left, right) => (new Date(left.createdAt) - new Date(right.createdAt)) * (newestFirst ? -1 : 1));
}

function Notifications() {
  const { user } = useContext(AuthContext);
  const [activity, setActivity] = useState([]);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("Connecting");
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    getWorkspaceSnapshot()
      .then((snapshot) => {
        if (!isMounted) return;
        setActivity((current) => mergeRecent(current, snapshot.activity || [], true));
        setMessages((current) => mergeRecent(current, snapshot.messages || [], false));
      })
      .catch((loadError) => {
        if (isMounted) setError(loadError.friendlyMessage || loadError.message);
      });

    function handleConnect() {
      setConnectionStatus("Live");
      setError("");
    }
    function handleDisconnect() {
      setConnectionStatus("Reconnecting");
    }
    function handleConnectError(connectError) {
      setConnectionStatus("Offline");
      setError(connectError.message);
    }
    function handleActivity(event) {
      setActivity((current) => mergeRecent(current, [event], true));
    }
    function handleChatMessage(item) {
      setMessages((current) => mergeRecent(current, [item], false));
    }

    workspaceSocket.on("connect", handleConnect);
    workspaceSocket.on("disconnect", handleDisconnect);
    workspaceSocket.on("connect_error", handleConnectError);
    workspaceSocket.on("workspace:activity", handleActivity);
    workspaceSocket.on("chat:message", handleChatMessage);
    if (workspaceSocket.connected) handleConnect();

    return () => {
      isMounted = false;
      workspaceSocket.off("connect", handleConnect);
      workspaceSocket.off("disconnect", handleDisconnect);
      workspaceSocket.off("connect_error", handleConnectError);
      workspaceSocket.off("workspace:activity", handleActivity);
      workspaceSocket.off("chat:message", handleChatMessage);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendMessage(event) {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || !workspaceSocket.connected) {
      setError("Connect to the live workspace before sending a message.");
      return;
    }

    workspaceSocket.emit("chat:send", { message: trimmedMessage }, (result) => {
      if (!result?.success) {
        setError(result?.message || "Message could not be sent.");
        return;
      }
      setError("");
      setMessage("");
    });
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <div className="page-heading">
            <h1>Workspace</h1>
            <p>Live team activity and chat</p>
          </div>
          {error && <p className="workspace-error" role="alert">{error}</p>}
          <div className="workspace-grid">
            <section className="workspace-panel" aria-labelledby="activity-heading">
              <div className="workspace-panel-heading">
                <div>
                  <h2 id="activity-heading">Activity feed</h2>
                  <p>Recent changes across the workspace</p>
                </div>
                <span className={`workspace-status ${connectionStatus === "Live" ? "connected" : ""}`}>
                  <span aria-hidden="true" />
                  {connectionStatus}
                </span>
              </div>
              {activity.length === 0 ? (
                <p className="workspace-empty">No workspace activity yet.</p>
              ) : (
                <ol className="activity-list">
                  {activity.map((item) => (
                    <li className="activity-item" key={item.id}>
                      <span className="activity-marker" aria-hidden="true" />
                      <div>
                        <p>{item.summary}</p>
                        <time dateTime={item.createdAt}>
                          {new Date(item.createdAt).toLocaleString()}
                        </time>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="workspace-panel chat-panel" aria-labelledby="chat-heading">
              <div className="workspace-panel-heading">
                <div>
                  <h2 id="chat-heading">Workspace chat</h2>
                  <p>Chat with people signed in to ToyJoy</p>
                </div>
                <span className="chat-member">{user?.name?.slice(0, 1) || "U"}</span>
              </div>
              <div className="chat-messages" aria-live="polite">
                {messages.length === 0 ? (
                  <p className="workspace-empty">Start the conversation.</p>
                ) : messages.map((item) => (
                  <article
                    className={`chat-message ${item.actorId === user?.id || item.actorId?._id === user?.id ? "own-message" : ""}`}
                    key={item.id}
                  >
                    <div className="chat-message-meta">
                      <strong>{item.actorName}</strong>
                      <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
                    </div>
                    <p>{item.message}</p>
                  </article>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <form className="chat-form" onSubmit={sendMessage}>
                <label className="sr-only" htmlFor="workspace-message">Message</label>
                <input
                  id="workspace-message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={1000}
                  placeholder="Write a message..."
                  autoComplete="off"
                />
                <button type="submit" aria-label="Send message" disabled={!message.trim()}>
                  <Send size={18} />
                </button>
              </form>
              <p className="chat-note">Messages are visible to signed-in workspace members.</p>
            </section>
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
}

export default Notifications;
