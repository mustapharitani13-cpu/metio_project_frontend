import { useState } from "react";
import axios from "axios";
import "../App.css";

const API_URL = "https://metio-project-backend-1.onrender.com";

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        // Handle Sign In
        const res = await axios.post(`${API_URL}/signin`, { email, password });
        if (res.data.status === "error") {
          setError(res.data.message);
        } else {
          // Login successful
          onLogin(res.data);
        }
      } else {
        // Handle Sign Up
        const res = await axios.post(`${API_URL}/signup`, { name, email, password });
        if (res.data.status === "error") {
          setError(res.data.message);
        } else {
          // Signup successful, switch to login view
          setIsLogin(true);
          setEmail("");
          setPassword("");
          setError("Account created perfectly! Please sign in.");
        }
      }
    } catch (err) {
      console.error(err);
      setError("Server connection failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-box">
        <div className="auth-header">
          <h2>{isLogin ? "Welcome Back 👋" : "Create Account 🚀"}</h2>
          <p>{isLogin ? "Sign in to continue to Metio Bot" : "Join Metio Bot and get started"}</p>
        </div>

        {error && (
          <div className={`auth-error ${error.includes('created') ? 'success' : ''}`}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="auth-input-group">
              <label>Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}
          
          <div className="auth-input-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="hello@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Loading..." : isLogin ? "Sign In" : "Sign Up"}
          </button>
        </form>

        <div className="auth-footer">
          {isLogin ? (
            <p>
              Don't have an account?{" "}
              <span onClick={() => { setIsLogin(false); setError(""); }}>Sign up here</span>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <span onClick={() => { setIsLogin(true); setError(""); }}>Sign in here</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
