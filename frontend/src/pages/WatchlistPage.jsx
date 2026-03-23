import React, { useState } from "react";
import { useMovieStore } from "../store/movieStore";
import MovieCard from "../components/MovieCard";
import { Bookmark, Heart, CheckCircle, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";

const tabs = [
  { key: "watchlist", label: "Watchlist", Icon: Bookmark },
  { key: "favorite", label: "Favorites", Icon: Heart },
  { key: "completed", label: "Completed", Icon: CheckCircle },
];

const WatchlistPage = () => {
  const [activeTab, setActiveTab] = useState("watchlist");
  const { getWatchlist, getFavorites, getCompleted, removeMovie, isLoading } = useMovieStore();

  const movies = {
    watchlist: getWatchlist(),
    favorite: getFavorites(),
    completed: getCompleted(),
  };

  const currentMovies = movies[activeTab];

  const handleRemove = async (tmdbId, title) => {
    try {
      const msg = await removeMovie(tmdbId);
      toast.success(msg || `Removed "${title}"`);
    } catch {
      toast.error("Failed to remove");
    }
  };

  return (
    <div style={{ padding: "32px 24px", maxWidth: "1400px", margin: "0 auto" }}>
      <h1 style={{ margin: "0 0 8px", fontSize: "28px", fontWeight: 800, color: "var(--text-primary)" }}>My List</h1>
      <p style={{ margin: "0 0 32px", color: "var(--text-muted)", fontSize: "14px" }}>
        Manage your watching journey across watchlist, favorites, and completed films.
      </p>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "32px", padding: "6px", background: "var(--bg-card)", borderRadius: "12px", width: "fit-content", border: "1px solid var(--border-color)" }}>
        {tabs.map(({ key, label, Icon }) => {
          const count = movies[key].length;
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              style={{
                display: "flex", alignItems: "center", gap: "8px",
                padding: "10px 20px",
                borderRadius: "8px",
                background: active ? "var(--cw-accent)" : "transparent",
                border: "none",
                color: active ? "white" : "var(--text-secondary)",
                fontWeight: active ? 700 : 500,
                fontSize: "14px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <Icon size={15} />
              {label}
              <span style={{
                background: active ? "rgba(255,255,255,0.2)" : "var(--bg-elevated)",
                color: active ? "white" : "var(--text-muted)",
                borderRadius: "100px",
                padding: "2px 8px",
                fontSize: "11px",
                fontWeight: 700,
              }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {currentMovies.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 20px", background: "var(--bg-card)", borderRadius: "16px", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>
            {activeTab === "watchlist" ? "🎬" : activeTab === "favorite" ? "❤️" : "✅"}
          </div>
          <h3 style={{ margin: "0 0 8px", color: "var(--text-primary)", fontSize: "18px", fontWeight: 700 }}>
            {activeTab === "watchlist" ? "Your watchlist is empty" : activeTab === "favorite" ? "No favorites yet" : "Nothing completed yet"}
          </h3>
          <p style={{ color: "var(--text-muted)", fontSize: "14px", maxWidth: "320px", margin: "0 auto" }}>
            Browse movies and add them to your {activeTab === "watchlist" ? "watchlist" : activeTab === "favorite" ? "favorites" : "completed list"} by hovering over any movie card.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: "16px" }} className="fade-in">
          {currentMovies.map((movie) => (
            <div key={movie._id} style={{ position: "relative" }}>
              <MovieCard movie={{ ...movie, id: movie.tmdbId }} />
              <button
                onClick={() => handleRemove(movie.tmdbId, movie.title)}
                title="Remove from list"
                style={{
                  position: "absolute", top: "8px", left: "8px",
                  width: "28px", height: "28px",
                  background: "rgba(239,68,68,0.85)",
                  border: "none", borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", color: "white",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
                }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;
