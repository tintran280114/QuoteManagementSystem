import { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/auth-context";
import apiService from "../services/api";
import ambLogo from "../assets/amb-logo.png";

// Eye toggle SVGs
const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
    <line x1="1" y1="1" x2="23" y2="23"></line>
  </svg>
);

// Right Arrow icon
const ArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

export const Login = () => {
  const { currentUser, login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [retryTime, setRetryTime] = useState(0);
  const navigate = useNavigate();

  // If already logged in, redirect to home
  useEffect(() => {
    if (currentUser) {
      navigate("/");
    }
  }, [currentUser, navigate]);

  // Set default credentials on mount
  useEffect(() => {
    const loadDefaultCredentials = async () => {
      try {
        const response = await apiService.getUsers();
        const users = response.data || [];
        const defaultUser = users.find((user) => user.role === "Sales") || users[0];

        if (defaultUser?.email) {
          setEmail(defaultUser.email);
          setPassword("demo1234");
          return;
        }
      } catch (error) {
        console.error("Unable to prefill demo credentials:", error);
      }

      setEmail("siow@amb.com.sg");
      setPassword("demo1234");
    };

    loadDefaultCredentials();
  }, []);

  const startRetryTimer = (seconds) => {
    setRetryTime(seconds);
    const interval = setInterval(() => {
      setRetryTime((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Email cannot be empty.");
      return;
    }
    if (!password) {
      setError("Password cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      // Call backend API login
      const response = await apiService.login(email.trim(), password);
      const rawData = response.data;
      
      // Extract user: rawData.data.user for real backend, rawData for mock fallback
      const user = rawData.data && rawData.data.user
        ? rawData.data.user
        : rawData;
      
      // Store user data in context & localStorage
      login(user);
      navigate("/");
    } catch (err) {
      if (err.response) {
        const status = err.response.status;
        if (status === 401) {
          setError("Incorrect email or password.");
        } else if (status === 403) {
          setError("Account is pending Admin approval.");
        } else if (status === 429) {
          const retryAfter = err.response.data?.retryAfter || err.response.headers?.['retry-after'] || 30;
          setError(`Too many attempts. Please try again after ${retryAfter} seconds.`);
          startRetryTimer(retryAfter);
        } else {
          setError(err.response.data?.message || "Login failed. Please try again.");
        }
      } else {
        setError("Unable to connect to the server.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split-container fade-in">
      <div className="login-left-pane">
        <div className="login-packaging-lines" aria-hidden="true"></div>
        <div className="login-brand-card">
          <div className="login-hero-logo-tile">
            <img src={ambLogo} alt="AMB Packaging" />
          </div>
          <div className="login-brand-kicker">
            Corrugated quote portal
          </div>
          <h1 className="login-brand-title" style={{ color: "white" }}>
            Packaging quotes, packed neatly.
          </h1>
          <p className="login-brand-desc">
            The No.1 Manufacturer & Supplier for Corrugated Packaging Solutions in Singapore
          </p>
        </div>
      </div>

      <div className="login-right-pane">
        <div className="login-logo-lockup">
          <img className="login-logo-image" src={ambLogo} alt="AMB Packaging" />
          <div>
            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#001e40", margin: 0, lineHeight: 1.1 }}>AMB PACKAGING</h2>
            <p style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>
              Quote & Order Management System
            </p>
          </div>
        </div>

        <div className="login-right-content-wrapper">
          <div className="login-form-heading">
            <span>Sales Workspace</span>
            <h3>Welcome Back</h3>
          </div>

          {error && (
            <div style={{ 
              backgroundColor: "var(--danger-light)", 
              color: "var(--danger)", 
              padding: "0.75rem", 
              borderRadius: "var(--radius-sm)", 
              fontSize: "0.8rem", 
              fontWeight: 700, 
              marginBottom: "1rem" 
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            

            <div className="form-group">
              <label className="form-label">Corporate Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="username@amb.com.sg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ height: "40px", fontWeight: 600 }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Secure Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ height: "40px", fontWeight: 600 }}
                />
                <button 
                  type="button" 
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", cursor: "pointer", fontWeight: 600, color: "var(--text-secondary)" }}>
                <input type="checkbox" defaultChecked style={{ accentColor: "var(--primary)" }} /> Remember me
              </label>
              <a href="#" onClick={(e) => e.preventDefault()} style={{ fontSize: "0.8rem", color: "var(--primary)", textDecoration: "none", fontWeight: 600 }}>
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className="btn btn-primary login-submit-btn"
              disabled={loading || retryTime > 0}
            >
              {loading ? (
                "Signing In..."
              ) : retryTime > 0 ? (
                `Retry in ${retryTime}s`
              ) : (
                <>
                  Sign In <ArrowRight />
                </>
              )}
            </button>
          </form>

          <div style={{ marginTop: "1.5rem", textAlign: "center", fontSize: "0.85rem" }}>
            <span style={{ color: "var(--text-secondary)" }}>Don't have an account? </span>
            <Link to="/signup" style={{ color: "var(--primary)", fontWeight: 700, textDecoration: "none" }}>
              Sign Up
            </Link>
          </div>
        </div>

        <div className="login-right-footer">
          <div className="login-footer-status">
            <span className="login-status-dot"></span>
            <span>Secure Quote Management</span>
          </div>
          <div className="login-footer-links">
            <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
            <a href="#" onClick={(e) => e.preventDefault()}>System Status</a>
            <a href="#" onClick={(e) => e.preventDefault()}>Support</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
