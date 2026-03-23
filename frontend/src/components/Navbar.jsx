import { BookMarked, Sparkles, LogOut, Search, Settings, HelpCircle, Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useAuthStore } from "../store/authStore";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const [showMenu, setShowMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const avatarUrl = user
    ? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.username)}`
    : "";

  const handleLogout = async () => {
    try {
      const { message } = await logout();
      toast.success(message);
      setShowMenu(false);
      navigate("/signin");
    } catch {
      toast.error("Logout failed");
    }
  };

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Movies", to: "/" },
    { label: "Watchlist", to: "/watchlist" },
    { label: "Profile", to: "/profile" },
  ];

  return (
    <nav style={{
      background: "rgba(10,10,15,0.95)",
      backdropFilter: "blur(12px)",
      borderBottom: "1px solid var(--border-color)",
      color: "var(--text-primary)",
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      <div style={{
        maxWidth: "1400px", margin: "0 auto",
        padding: "0 20px",
        height: "70px",
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px"
      }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: "none", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "36px", height: "36px",
              background: "var(--gradient-accent)",
              borderRadius: "10px",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, fontSize: "18px", color: "white"
            }}>C</div>
            <span style={{ fontWeight: 800, fontSize: "20px", color: "var(--text-primary)", letterSpacing: "-0.5px" }}>
              Cine<span style={{ color: "var(--cw-accent-light)" }}>Watch</span>
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <ul style={{ display: "flex", gap: "8px", listStyle: "none", margin: 0, padding: 0 }} className="hidden-mobile">
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                style={{
                  textDecoration: "none",
                  color: "var(--text-secondary)",
                  fontSize: "14px",
                  fontWeight: 500,
                  padding: "6px 14px",
                  borderRadius: "8px",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "var(--text-primary)";
                  e.currentTarget.style.background = "var(--bg-card)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "var(--text-secondary)";
                  e.currentTarget.style.background = "transparent";
                }}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right Side */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", position: "relative" }}>
          {/* AI Picks Button */}
          <Link to={user ? "/ai-recommendations" : "/signin"} style={{ textDecoration: "none" }} className="hidden-mobile">
            <button className="btn-accent" style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", padding: "8px 16px", borderRadius: "8px" }}>
              <Sparkles size={15} />
              AI Picks
            </button>
          </Link>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User / Sign In */}
          {!user ? (
            <Link to="/signin" style={{ textDecoration: "none" }}>
              <button style={{
                border: "1px solid var(--border-color)",
                background: "transparent",
                color: "var(--text-primary)",
                padding: "8px 16px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: 500,
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-card)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                Sign In
              </button>
            </Link>
          ) : (
            <div style={{ position: "relative" }}>
              <img
                src={avatarUrl}
                alt={user.username}
                onClick={() => setShowMenu(!showMenu)}
                style={{
                  width: "38px", height: "38px",
                  borderRadius: "50%",
                  border: "2px solid var(--cw-accent)",
                  cursor: "pointer",
                  transition: "border-color 0.2s",
                }}
              />

              {showMenu && (
                <div style={{
                  position: "absolute", right: 0, top: "48px",
                  width: "240px",
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "12px",
                  padding: "12px",
                  boxShadow: "var(--shadow)",
                  zIndex: 200,
                  animation: "fadeIn 0.15s ease",
                }}>
                  <div style={{ textAlign: "center", padding: "8px 0 12px", borderBottom: "1px solid var(--border-color)", marginBottom: "8px" }}>
                    <img src={avatarUrl} alt="" style={{ width: "48px", height: "48px", borderRadius: "50%", margin: "0 auto 6px" }} />
                    <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: "var(--text-primary)" }}>{user.username}</p>
                    <p style={{ margin: 0, fontSize: "11px", color: "var(--text-muted)" }}>{user.email}</p>
                  </div>

                  {[
                    { Icon: BookMarked, label: "My Watchlist", action: () => { navigate("/watchlist"); setShowMenu(false); } },
                    { Icon: HelpCircle, label: "Help Center", action: () => setShowMenu(false) },
                    { Icon: Settings, label: "Settings", action: () => setShowMenu(false) },
                  ].map(({ Icon, label, action }) => (
                    <button key={label} onClick={action} style={{
                      width: "100%", display: "flex", alignItems: "center", gap: "10px",
                      padding: "10px 12px", borderRadius: "8px",
                      background: "transparent", border: "none",
                      color: "var(--text-secondary)", fontSize: "13px", cursor: "pointer",
                      transition: "all 0.15s ease", textAlign: "left"
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-card)"; e.currentTarget.style.color = "var(--text-primary)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-secondary)"; }}
                    >
                      <Icon size={15} /> {label}
                    </button>
                  ))}

                  <button onClick={handleLogout} style={{
                    width: "100%", display: "flex", alignItems: "center", gap: "10px",
                    padding: "10px 12px", borderRadius: "8px", marginTop: "4px",
                    background: "rgba(239,68,68,0.1)", border: "none",
                    color: "#ef4444", fontSize: "13px", cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.2)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.1)"; }}
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="mobile-only"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", padding: "4px" }}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{
          background: "var(--bg-secondary)",
          borderTop: "1px solid var(--border-color)",
          padding: "16px 20px",
          display: "flex", flexDirection: "column", gap: "8px"
        }}>
          {navLinks.map((link) => (
            <Link key={link.label} to={link.to}
              onClick={() => setMobileOpen(false)}
              style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "15px", padding: "10px 0", borderBottom: "1px solid var(--border-color)" }}
            >
              {link.label}
            </Link>
          ))}
          <Link to={user ? "/ai-recommendations" : "/signin"} onClick={() => setMobileOpen(false)}
            style={{ textDecoration: "none", marginTop: "8px" }}
          >
            <button className="btn-accent" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <Sparkles size={16} /> AI Movie Picks
            </button>
          </Link>
        </div>
      )}

      <style>{`
        @media (min-width: 768px) { .mobile-only { display: none !important; } }
        @media (max-width: 767px) { .hidden-mobile { display: none !important; } }
      `}</style>
    </nav>
  );
};

export default Navbar;
