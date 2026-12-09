import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ErrorBoundary from "./ErrorBoundary";
import apiClient, {
  WHITELISTED_DOMAINS,
  isDomainWhitelisted,
  checkBackendHealth
} from "../lib/api";

// Sub-component used to trigger an intentional error to demonstrate Error Boundary
function BuggyToyCounter({ shouldCrash }) {
  if (shouldCrash) {
    throw new Error("Simulated render crash: Toy database inventory sync failed!");
  }
  return (
    <div className="buggy-counter-box">
      <span className="status-badge status-good">Component Status: Healthy 🟢</span>
      <p>Click the button below to trigger an intentional render exception and test the Error Boundary.</p>
    </div>
  );
}

function Settings() {
  // Error Boundary demo state
  const [shouldCrash, setShouldCrash] = useState(false);

  // Axios domain whitelisting demo states
  const [customUrl, setCustomUrl] = useState("https://api.toyjoy.com/v1/toys");
  const [urlCheckResult, setUrlCheckResult] = useState(null);
  const [apiResponse, setApiResponse] = useState(null);
  const [apiLoading, setApiLoading] = useState(false);

  // Express backend demo states
  const [backendResult, setBackendResult] = useState(null);
  const [backendLoading, setBackendLoading] = useState(false);

  // Ping Node.js & Express backend health check
  const handlePingBackend = async () => {
    setBackendLoading(true);
    setBackendResult(null);
    try {
      const data = await checkBackendHealth();
      setBackendResult({
        success: true,
        data
      });
    } catch (err) {
      setBackendResult({
        success: false,
        error: err.friendlyMessage || err.message
      });
    } finally {
      setBackendLoading(false);
    }
  };

  // Check URL against whitelist
  const handleCheckUrl = () => {
    const result = isDomainWhitelisted(customUrl);
    setUrlCheckResult(result);
  };

  // Test an allowed request using Axios
  const handleTestAllowed = async () => {
    setApiLoading(true);
    setApiResponse(null);
    try {
      // jsonplaceholder is in the whitelist for testing
      const res = await apiClient.get("https://jsonplaceholder.typicode.com/todos/1");
      setApiResponse({
        success: true,
        status: res.status,
        url: "https://jsonplaceholder.typicode.com/todos/1",
        data: res.data
      });
    } catch (err) {
      setApiResponse({
        success: false,
        error: err.friendlyMessage || err.message,
        isSecurityBlock: err.isSecurityBlock
      });
    } finally {
      setApiLoading(false);
    }
  };

  // Test an untrusted/blocked request using Axios
  const handleTestBlocked = async () => {
    setApiLoading(true);
    setApiResponse(null);
    try {
      // Domain not in whitelist -> will be intercepted and blocked before sending
      await apiClient.get("https://untrusted-thirdparty-api.com/toys");
    } catch (err) {
      setApiResponse({
        success: false,
        error: err.friendlyMessage || err.message,
        isSecurityBlock: err.isSecurityBlock,
        blockedDomain: err.blockedDomain
      });
    } finally {
      setApiLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <Navbar />

        <div className="dashboard-content">
          <div className="page-heading">
            <h1>Security & System Settings</h1>
            <p>Configure and verify Axios domain whitelisting and React Error Boundaries.</p>
          </div>

          {/* Section 1: Axios Domain Whitelisting */}
          <section className="dashboard-card demo-card">
            <div className="card-heading">
              <h3>🛡️ Axios Domain Whitelisting Configuration</h3>
              <span className="badge-active">Active Protection</span>
            </div>

            <p className="card-subtitle">
              All outgoing HTTP requests via Axios are intercepted and checked against approved domains
              to prevent Server-Side Request Forgery (SSRF) and data leaks to unverified origins.
            </p>

            <div className="whitelist-display">
              <strong>Approved Whitelisted Domains:</strong>
              <div className="whitelist-tags">
                {WHITELISTED_DOMAINS.map((domain) => (
                  <span className="domain-tag" key={domain}>
                    ✓ {domain}
                  </span>
                ))}
                <span className="domain-tag domain-relative">
                  ✓ Same-Origin (/api/*)
                </span>
              </div>
            </div>

            <div className="demo-actions-grid">
              <div className="action-panel">
                <h4>1. Live API Interceptor Tests</h4>
                <p>Execute actual Axios calls to verify security interceptor enforcement:</p>
                <div className="btn-group">
                  <button
                    type="button"
                    className="btn btn-allowed"
                    onClick={handleTestAllowed}
                    disabled={apiLoading}
                  >
                    {apiLoading ? "Calling..." : "✓ Test Allowed Domain API"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-blocked"
                    onClick={handleTestBlocked}
                    disabled={apiLoading}
                  >
                    {apiLoading ? "Calling..." : "🚫 Test Blocked Domain API"}
                  </button>
                </div>

                {apiResponse && (
                  <div
                    className={`api-result-box ${
                      apiResponse.success
                        ? "result-success"
                        : apiResponse.isSecurityBlock
                        ? "result-security-block"
                        : "result-error"
                    }`}
                  >
                    {apiResponse.success ? (
                      <>
                        <div className="result-header">✅ Request Allowed & Completed</div>
                        <p><strong>Status:</strong> {apiResponse.status} OK</p>
                        <p><strong>Target:</strong> {apiResponse.url}</p>
                        <pre>{JSON.stringify(apiResponse.data, null, 2)}</pre>
                      </>
                    ) : (
                      <>
                        <div className="result-header">
                          {apiResponse.isSecurityBlock ? "🛡️ Security Interceptor Blocked Request" : "❌ Error"}
                        </div>
                        <p className="error-text">{apiResponse.error}</p>
                        {apiResponse.blockedDomain && (
                          <p><strong>Blocked Domain:</strong> {apiResponse.blockedDomain}</p>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="action-panel">
                <h4>2. URL Whitelist Validator</h4>
                <p>Test any URL to verify if it satisfies the security criteria:</p>
                <div className="url-test-input-group">
                  <input
                    type="text"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="e.g. https://api.toyjoy.com/items"
                    className="demo-input"
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCheckUrl}
                  >
                    Check
                  </button>
                </div>

                {urlCheckResult && (
                  <div
                    className={`url-check-result ${
                      urlCheckResult.allowed ? "result-allowed" : "result-denied"
                    }`}
                  >
                    {urlCheckResult.allowed ? (
                      <span>✅ Domain <strong>'{urlCheckResult.domain}'</strong> is whitelisted.</span>
                    ) : (
                      <span>🚫 Domain <strong>'{urlCheckResult.domain}'</strong> is NOT whitelisted. ({urlCheckResult.reason})</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Error Boundary */}
          <section className="dashboard-card demo-card">
            <div className="card-heading">
              <h3>🚨 React Error Boundary Demo</h3>
              <span className="badge-active">Graceful Failure</span>
            </div>

            <p className="card-subtitle">
              Error Boundaries catch rendering exceptions inside child components, preventing the entire page from breaking
              into a blank screen, and presenting an actionable, user-friendly recovery interface.
            </p>

            <div className="error-boundary-demo-container">
              <ErrorBoundary
                onReset={() => setShouldCrash(false)}
                fallback={({ error, resetError }) => (
                  <div className="demo-error-fallback">
                    <div className="error-icon-box">🧸💥</div>
                    <h4>Component Crash Caught by Error Boundary</h4>
                    <p className="error-desc">
                      A runtime error was safely isolated inside this container. The rest of the ToyJoy application continues running smoothly.
                    </p>
                    <div className="error-message-box">
                      <strong>Exception:</strong> {error?.message}
                    </div>
                    <button
                      type="button"
                      className="error-btn primary-btn"
                      onClick={resetError}
                    >
                      🔄 Reset & Recover Component
                    </button>
                  </div>
                )}
              >
                <BuggyToyCounter shouldCrash={shouldCrash} />
              </ErrorBoundary>

              {!shouldCrash && (
                <button
                  type="button"
                  className="btn btn-danger-simulate"
                  onClick={() => setShouldCrash(true)}
                >
                  ⚡ Simulate Component Crash (Trigger Error Boundary)
                </button>
              )}
            </div>
          </section>

          {/* Section 3: Node.js & Express Backend Status */}
          <section className="dashboard-card demo-card">
            <div className="card-heading">
              <h3>🚀 Node.js & Express Backend Service</h3>
              <span className="badge-active">Express v5 + Helmet</span>
            </div>

            <p className="card-subtitle">
              The project includes a dedicated Node.js and Express backend running on <code>http://localhost:5000</code> with
              Helmet security headers, CORS origin protection, and REST API endpoints for live inventory.
            </p>

            <div className="demo-actions-grid">
              <div className="action-panel">
                <h4>Backend Endpoints & Architecture</h4>
                <ul className="backend-endpoints-list">
                  <li><code>GET /api/health</code> &mdash; Server status, uptime & origins</li>
                  <li><code>GET /api/toys</code> &mdash; Retrieve live catalog items</li>
                  <li><code>POST /api/toys</code> &mdash; Add new toy item with validation</li>
                  <li><code>PUT /api/toys/:id</code> &mdash; Edit & update existing toy</li>
                  <li><code>POST /api/auth/login</code> &mdash; Secure credential verification</li>
                </ul>
              </div>

              <div className="action-panel">
                <h4>Live Connection Test</h4>
                <p>Ping the Express backend via Axios through the whitelisted proxy:</p>
                <button
                  type="button"
                  className="btn btn-allowed"
                  onClick={handlePingBackend}
                  disabled={backendLoading}
                >
                  {backendLoading ? "Pinging..." : "⚡ Ping Express Backend (/api/health)"}
                </button>

                {backendResult && (
                  <div
                    className={`api-result-box ${
                      backendResult.success ? "result-success" : "result-error"
                    }`}
                  >
                    {backendResult.success ? (
                      <>
                        <div className="result-header">🟢 Express Backend Online</div>
                        <pre>{JSON.stringify(backendResult.data, null, 2)}</pre>
                      </>
                    ) : (
                      <>
                        <div className="result-header">⚠️ Backend Not Reachable</div>
                        <p className="error-text">{backendResult.error}</p>
                        <p className="hint-text">
                          Start the backend server by running <code>cd backend && npm start</code> in your terminal.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default Settings;
