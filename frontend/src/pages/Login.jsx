import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link, useLocation } from "react-router-dom";
import loginSchema from "../lib/authSchema";
import { loginApi } from "../lib/api";

function Login({ onLogin, currentUser, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = async (values) => {
    setIsLoading(true);
    setAuthError("");

    try {
      const res = await loginApi(values);
      onLogin(res);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setAuthError(
        err.response?.data?.message ||
        err.friendlyMessage ||
        err.message ||
        "Unable to sign in."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-icon">🧸</div>
          <h2>Toy<span>Joy</span> Unified Portal</h2>
          <p>Sign in with your Admin, Producer, or Customer account.</p>
        </div>

        <div className="auth-tabs">
          <Link to="/login" className="auth-tab active">Sign In</Link>
          <Link to="/register" className="auth-tab">Register</Link>
        </div>

        {currentUser && (
          <div className="login-session-banner" role="status">
            <div>
              Signed in as <strong>{currentUser.name}</strong>{" "}
              <span className={`role-pill role-${currentUser.role}`}>
                {currentUser.role}
              </span>
            </div>
            <div className="login-session-actions">
              <button
                type="button"
                className="session-continue-btn"
                onClick={() => navigate("/dashboard")}
              >
                Go to Dashboard →
              </button>
              <button
                type="button"
                className="session-switch-btn"
                onClick={() => onLogout && onLogout()}
              >
                Switch Account
              </button>
            </div>
          </div>
        )}

        {location.state?.registered && (
          <div className="login-success-message" role="status">
            Account created. Please sign in with your new credentials.
          </div>
        )}

        {authError && (
          <div className="login-alert-error" role="alert">
            ⚠️ {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
          <div className="login-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              {...register("email")}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
            />
            {errors.email && (
              <span className="login-error-text" id="login-email-error">
                {errors.email.message}
              </span>
            )}
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="••••••••"
              {...register("password")}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "login-password-error" : undefined}
            />
            {errors.password && (
              <span className="login-error-text" id="login-password-error">
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign In to Dashboard →"}
          </button>
        </form>

        <div className="login-footer-links">
          <Link to="/register">Don&apos;t have an account? Create one</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
