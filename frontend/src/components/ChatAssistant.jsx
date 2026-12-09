import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { askAssistantApi } from "../lib/api";

function ChatAssistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I can help with toy recommendations and general questions."
    }
  ]);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const message = question.trim();
    if (!message || isSending) return;

    setMessages((current) => [...current, { role: "user", content: message }]);
    setQuestion("");
    setError("");
    setIsSending(true);

    try {
      const answer = await askAssistantApi(message);
      setMessages((current) => [...current, { role: "assistant", content: answer }]);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.friendlyMessage ||
        "The assistant is unavailable. Please try again."
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="dashboard-content">
          <section className="assistant-card" aria-labelledby="assistant-heading">
            <header className="assistant-heading">
              <div>
                <h1 id="assistant-heading">ToyJoy Assistant</h1>
                <p>Ask for recommendations or help choosing a toy.</p>
              </div>
              <span className="assistant-badge">AI assistant</span>
            </header>

            <div className="assistant-messages" aria-live="polite">
              {messages.map((message, index) => (
                <p className={`assistant-message ${message.role}`} key={`${index}-${message.role}`}>
                  {message.content}
                </p>
              ))}
              {isSending && <p className="assistant-status">Thinking...</p>}
            </div>

            {error && <p className="assistant-error" role="alert">{error}</p>}

            <form className="assistant-form" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="assistant-question">Your message</label>
              <input
                id="assistant-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={2000}
                placeholder="What are you looking for?"
                disabled={isSending}
              />
              <button type="submit" disabled={isSending || !question.trim()}>
                {isSending ? "Sending..." : "Send"}
              </button>
            </form>
            <p className="assistant-note">Please don’t share sensitive personal information.</p>
          </section>
        </div>
        <Footer />
      </main>
    </div>
  );
}

export default ChatAssistant;
