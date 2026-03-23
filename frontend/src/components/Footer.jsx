import React from "react";
import { Link } from "react-router";
import { Film, Sparkles, BookMarked, Github } from "lucide-react";

const Footer = () => {
  return (
    <footer style={{
      marginTop: "80px",
      borderTop: "1px solid var(--border-color)",
      background: "var(--bg-secondary)",
      color: "var(--text-muted)",
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "48px 24px 24px" }}>
        {/* Brand row */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "24px" }}>
          <div style={{
            width: "32px", height: "32px",
            background: "var(--gradient-accent)",
            borderRadius: "8px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, fontSize: "16px", color: "white"
          }}>C</div>
          <span style={{ fontWeight: 800, fontSize: "18px", color: "var(--text-primary)" }}>
            Cine<span style={{ color: "var(--cw-accent-light)" }}>Watch</span>
          </span>
        </div>
        <p style={{ fontSize: "13px", maxWidth: "420px", lineHeight: 1.6, marginBottom: "32px" }}>
          Your ultimate cinematic companion. Discover trending movies, get AI-powered recommendations, and manage your personal watchlist.
        </p>

        {/* Links grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "32px", marginBottom: "40px" }}>
          {[
            { heading: "Discover", links: ["Trending", "Top Rated", "Upcoming", "New Releases"] },
            { heading: "Your List", links: ["Watchlist", "Favorites", "Completed", "Profile"] },
            { heading: "Features", links: ["AI Movie Picks", "Personal Notes", "Star Ratings", "Stats"] },
            { heading: "Company", links: ["About", "Help Center", "Terms of Use", "Privacy"] },
          ].map((col) => (
            <div key={col.heading}>
              <h4 style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-secondary)", marginBottom: "12px" }}>
                {col.heading}
              </h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
                {col.links.map((link) => (
                  <li key={link}>
                    <span style={{ fontSize: "13px", color: "var(--text-muted)", cursor: "pointer", transition: "color 0.15s" }}
                      onMouseEnter={(e) => e.currentTarget.style.color = "var(--cw-accent-light)"}
                      onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-muted)"}
                    >
                      {link}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <p style={{ fontSize: "12px", margin: 0 }}>
            © 2025 CineWatch. Built with ❤️ and powered by TMDB .
          </p>
          <div style={{ display: "flex", gap: "16px", fontSize: "12px" }}>
            <span>Movie data from</span>
            <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" style={{ color: "var(--cw-accent-light)", textDecoration: "none" }}>TMDB</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
