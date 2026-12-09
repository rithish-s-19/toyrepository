import { Component } from "react";

/**
 * ErrorBoundary component that catches JavaScript errors anywhere in the child component tree,
 * logs the errors, and displays a user-friendly fallback UI instead of crashing the entire application.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Catch errors in any components below and re-render with error message
    this.setState({ errorInfo });
    // In production, this can also log to an error reporting service
    console.error("[ErrorBoundary caught an error]:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false
    });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = "/";
  };

  toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (this.state.hasError) {
      // If a custom fallback is provided as a prop, use it
      if (typeof this.props.fallback === "function") {
        return this.props.fallback({
          error: this.state.error,
          resetError: this.handleReset
        });
      }
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default user-friendly error UI
      return (
        <div className="error-boundary-wrapper">
          <div className="error-boundary-card">
            <div className="error-icon-box">🧸⚠️</div>
            <h1 className="error-title">Oops! Something went wrong</h1>
            <p className="error-description">
              We encountered an unexpected problem while displaying this section.
              Don't worry, your session and toy store data are safe!
            </p>

            <div className="error-message-box">
              <strong>Error:</strong> {this.state.error?.message || "Unknown application error"}
            </div>

            <div className="error-actions">
              <button
                type="button"
                className="error-btn primary-btn"
                onClick={this.handleReset}
              >
                🔄 Try Again
              </button>
              <button
                type="button"
                className="error-btn secondary-btn"
                onClick={this.handleReload}
              >
                🌐 Reload Page
              </button>
              <button
                type="button"
                className="error-btn home-btn"
                onClick={this.handleGoHome}
              >
                🏠 Back to Dashboard
              </button>
            </div>

            <div className="error-details-section">
              <button
                type="button"
                className="error-details-toggle"
                onClick={this.toggleDetails}
              >
                {this.state.showDetails ? "▲ Hide Technical Details" : "▼ Show Technical Details"}
              </button>

              {this.state.showDetails && (
                <div className="error-stack-trace">
                  <p><strong>Stack trace:</strong></p>
                  <pre>{this.state.error?.stack}</pre>
                  {this.state.errorInfo?.componentStack && (
                    <>
                      <p><strong>Component stack:</strong></p>
                      <pre>{this.state.errorInfo.componentStack}</pre>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
