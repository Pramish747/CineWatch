import React from "react";
import Hero from "../components/Hero";
import CardList from "../components/CardList";
import Footer from "../components/Footer";
import { useAuthStore } from "../store/authStore";
import { useMovieStore } from "../store/movieStore";
import { Link } from "react-router";
import { Sparkles, BookMarked, ArrowRight } from "lucide-react";
import MovieCard from "../components/MovieCard";

const Homepage = () => {
  const { user } = useAuthStore();
  const { getWatchlist } = useMovieStore();
  const watchlist = getWatchlist();

  return (
    <div style={{ padding: "24px 20px", maxWidth: "1400px", margin: "0 auto" }}>
      {/* Hero */}
      <Hero />

      {/* Welcome banner / CTA for non-logged-in users */}
      {!user && (
        <div style={{
          marginTop: "40px",
          background: "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(99,102,241,0.15))",
          border: "1px solid rgba(139,92,246,0.3)",
          borderRadius: "16px",
          padding: "32px",
          display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "12px"
        }} className="fade-in">
          <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--cw-accent)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            ✨ Personalized Experience
          </div>
          <h2 style={{ margin: 0, fontSize: "clamp(20px, 3vw, 28px)", fontWeight: 700, color: "var(--text-primary)" }}>
            Your cinema, your way.
          </h2>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "15px", maxWidth: "480px", lineHeight: 1.6 }}>
            Sign in to save movies, get AI-powered picks, track your favorites, and write personal notes.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link to="/signup" style={{ textDecoration: "none" }}>
              <button className="btn-accent" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                Get Started <ArrowRight size={16} />
              </button>
            </Link>
            <Link to="/ai-recommendations" style={{ textDecoration: "none" }}>
              <button style={{
                display: "flex", alignItems: "center", gap: "8px",
                background: "transparent", border: "1px solid var(--border-color)",
                color: "var(--text-primary)", borderRadius: "8px",
                padding: "10px 20px", cursor: "pointer", fontSize: "14px", fontWeight: 600,
                transition: "all 0.15s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--cw-accent)"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--border-color)"}
              >
                <Sparkles size={16} /> Try AI Picks
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* Watchlist preview (for logged-in users) */}
      {user && watchlist.length > 0 && (
        <div style={{ marginTop: "40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, borderLeft: "3px solid var(--cw-accent)", paddingLeft: "12px" }}>
              My Watchlist
            </h2>
            <Link to="/watchlist" style={{ color: "var(--cw-accent)", textDecoration: "none", fontSize: "13px", display: "flex", alignItems: "center", gap: "4px" }}>
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "12px" }}>
            {watchlist.slice(0, 5).map((movie) => (
              <MovieCard key={movie._id} movie={{ ...movie, id: movie.tmdbId }} />
            ))}
          </div>
        </div>
      )}

      {/* Movie rows */}
      <CardList title="🔥 Trending Now" category="popular" />
      <CardList title="⭐ Top Rated" category="top_rated" />
      <CardList title="🎬 Now Playing" category="now_playing" />
      <CardList title="🚀 Upcoming" category="upcoming" />

      {/* AI CTA */}
      <div style={{
        marginTop: "60px",
        background: "var(--bg-card)",
        border: "1px solid var(--border-color)",
        borderRadius: "20px",
        padding: "40px 32px",
        textAlign: "center",
      }} className="fade-in">
        <Sparkles size={40} style={{ color: "var(--cw-accent)", marginBottom: "16px" }} />
        <h2 style={{ margin: "0 0 8px", fontSize: "26px", fontWeight: 800, color: "var(--text-primary)" }}>
          Not sure what to watch?
        </h2>
        <p style={{ color: "var(--text-secondary)", margin: "0 0 24px", fontSize: "15px" }}>
          Let our Gemini AI find the perfect movie based on your mood, genre, and preferences.
        </p>
        <Link to={user ? "/ai-recommendations" : "/signin"} style={{ textDecoration: "none" }}>
          <button className="btn-accent" style={{ fontSize: "16px", padding: "12px 28px", display: "inline-flex", alignItems: "center", gap: "10px" }}>
            <Sparkles size={18} /> Get AI Movie Picks
          </button>
        </Link>
      </div>

      <Footer />
    </div>
  );
};

export default Homepage;
