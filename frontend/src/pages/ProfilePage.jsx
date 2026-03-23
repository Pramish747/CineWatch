import React from "react";
import { useAuthStore } from "../store/authStore";
import { useMovieStore } from "../store/movieStore";
import { Bookmark, Heart, CheckCircle, Star, Film } from "lucide-react";

const ProfilePage = () => {
  const { user } = useAuthStore();
  const { getWatchlist, getFavorites, getCompleted, userMovies } = useMovieStore();

  const watchlist = getWatchlist();
  const favorites = getFavorites();
  const completed = getCompleted();

  const averageRating = (() => {
    const rated = userMovies.filter((m) => m.rating);
    if (!rated.length) return null;
    return (rated.reduce((acc, m) => acc + m.rating, 0) / rated.length).toFixed(1);
  })();

  const avatarUrl = user
    ? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.username)}`
    : "";

  const stats = [
    { Icon: Bookmark, label: "Watchlist", value: watchlist.length, color: "#8b5cf6" },
    { Icon: Heart, label: "Favorites", value: favorites.length, color: "#ec4899" },
    { Icon: CheckCircle, label: "Completed", value: completed.length, color: "#22c55e" },
    { Icon: Star, label: "Avg Rating", value: averageRating ? `${averageRating}/5` : "—", color: "#f59e0b" },
  ];

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })
    : "Recently";

  const completionRate = userMovies.length > 0
    ? Math.round((completed.length / userMovies.length) * 100)
    : 0;

  return (
    <div style={{ padding: "32px 24px", maxWidth: "900px", margin: "0 auto" }}>
      {/* Profile Card */}
      <div style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-color)",
        borderRadius: "20px",
        padding: "32px",
        marginBottom: "24px",
        display: "flex", gap: "24px", alignItems: "center", flexWrap: "wrap"
      }} className="fade-in">
        <img
          src={avatarUrl}
          alt={user?.username}
          style={{
            width: "80px", height: "80px",
            borderRadius: "50%",
            border: "3px solid var(--cw-accent)",
            flexShrink: 0,
          }}
        />
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: "26px", fontWeight: 800, color: "var(--text-primary)" }}>
            {user?.username}
          </h1>
          <p style={{ margin: "0 0 8px", fontSize: "14px", color: "var(--text-muted)" }}>{user?.email}</p>
          <span style={{
            background: "rgba(139,92,246,0.15)",
            border: "1px solid rgba(139,92,246,0.3)",
            color: "var(--cw-accent-light)",
            padding: "3px 12px",
            borderRadius: "100px",
            fontSize: "12px",
            fontWeight: 600,
          }}>
            🎬 CineWatch Member since {memberSince}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "24px" }}>
        {stats.map(({ Icon, label, value, color }) => (
          <div key={label} style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "16px",
            padding: "20px 24px",
            display: "flex", flexDirection: "column", gap: "8px",
          }} className="fade-in">
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "36px", height: "36px", background: `${color}20`, borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={18} style={{ color }} />
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-muted)" }}>{label}</span>
            </div>
            <p style={{ margin: 0, fontSize: "32px", fontWeight: 800, color: "var(--text-primary)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Progress / Completion Rate */}
      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "24px", marginBottom: "24px" }}>
        <h2 style={{ margin: "0 0 16px", fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>Completion Rate</h2>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            {completed.length} of {userMovies.length} movies watched
          </span>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--cw-accent-light)" }}>{completionRate}%</span>
        </div>
        <div style={{ height: "8px", background: "var(--bg-elevated)", borderRadius: "100px", overflow: "hidden" }}>
          <div style={{
            height: "100%",
            width: `${completionRate}%`,
            background: "var(--gradient-accent)",
            borderRadius: "100px",
            transition: "width 0.5s ease",
          }} />
        </div>
      </div>

      {/* Recent Activity */}
      {userMovies.length > 0 && (
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "24px" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: "16px", fontWeight: 700 }}>Recent Activity</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {[...userMovies]
              .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
              .slice(0, 8)
              .map((m) => {
                const statusColors = { watchlist: "#8b5cf6", favorite: "#ec4899", completed: "#22c55e" };
                const statusLabels = { watchlist: "Watchlisted", favorite: "Favorited", completed: "Completed" };
                return (
                  <div key={m._id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px", borderRadius: "10px", background: "var(--bg-elevated)" }}>
                    {m.poster_path ? (
                      <img src={`https://image.tmdb.org/t/p/w92${m.poster_path}`} alt={m.title} style={{ width: "36px", height: "52px", borderRadius: "6px", objectFit: "cover", flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: "36px", height: "52px", background: "var(--bg-card)", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Film size={14} style={{ color: "var(--text-muted)" }} />
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.title}</p>
                      <span style={{ fontSize: "11px", fontWeight: 600, color: statusColors[m.status] }}>● {statusLabels[m.status]}</span>
                      {m.rating && <span style={{ fontSize: "11px", color: "var(--text-muted)", marginLeft: "8px" }}>{'⭐'.repeat(m.rating)}</span>}
                    </div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", flexShrink: 0 }}>
                      {new Date(m.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
