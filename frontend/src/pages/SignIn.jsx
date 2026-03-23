import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";

const SignIn = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [localError, setLocalError] = useState("");
  const { login, isLoading, error } = useAuthStore();

  const validate = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) return "Email is required.";
    if (!emailRegex.test(email)) return "Please enter a valid email.";
    if (!password) return "Password is required.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    return "";
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLocalError("");

    const validationMsg = validate();
    if (validationMsg) {
      setLocalError(validationMsg);
      return;
    }

    try {
      const { message } = await login(email, password);
      toast.success(message || "Welcome back!");
      navigate("/");
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed.";
      toast.error(msg);
    }
  };

  const displayError = localError || error;

  return (
    <div style={{
      minHeight: "calc(100vh - 70px)",
      backgroundImage: "linear-gradient(rgba(10,10,15,0.8), rgba(10,10,15,0.9)), url('/background_banner.jpg')",
      backgroundSize: "cover", backgroundPosition: "center",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "24px",
    }}>
      <div style={{
        width: "100%", maxWidth: "420px",
        background: "rgba(17,17,24,0.95)",
        backdropFilter: "blur(20px)",
        border: "1px solid var(--border-color)",
        borderRadius: "20px",
        padding: "40px 36px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
      }} className="fade-in">
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{
            width: "48px", height: "48px",
            background: "var(--gradient-accent)",
            borderRadius: "14px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, fontSize: "24px", color: "white",
            margin: "0 auto 12px",
          }}>C</div>
          <h1 style={{ margin: 0, fontSize: "26px", fontWeight: 800, color: "var(--text-primary)" }}>Sign In</h1>
          <p style={{ margin: "6px 0 0", fontSize: "13px", color: "var(--text-muted)" }}>Welcome back to CineWatch</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: "6px" }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setLocalError(""); }}
              placeholder="you@example.com"
              required
              style={{
                width: "100%", height: "46px",
                background: "var(--bg-card)",
                border: `1px solid ${localError && !email ? "#ef4444" : "var(--border-color)"}`,
                borderRadius: "10px",
                padding: "0 14px",
                color: "var(--text-primary)",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s",
              }}
              onFocus={e => e.currentTarget.style.borderColor = "var(--cw-accent)"}
              onBlur={e => e.currentTarget.style.borderColor = "var(--border-color)"}
            />
          </div>

          <div>
            <label style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: "6px" }}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setLocalError(""); }}
                placeholder="Enter your password"
                required
                style={{
                  width: "100%", height: "46px",
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "10px",
                  padding: "0 44px 0 14px",
                  color: "var(--text-primary)",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box",
                  transition: "border-color 0.2s",
                }}
                onFocus={e => e.currentTarget.style.borderColor = "var(--cw-accent)"}
                onBlur={e => e.currentTarget.style.borderColor = "var(--border-color)"}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{
                position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 0,
              }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {displayError && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#ef4444" }}>
              {displayError}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn-accent"
            style={{ height: "46px", fontSize: "15px", fontWeight: 700, marginTop: "4px", opacity: isLoading ? 0.7 : 1 }}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--text-muted)" }}>
          New to CineWatch?{" "}
          <Link to="/signup" style={{ color: "var(--cw-accent-light)", textDecoration: "none", fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignIn;
