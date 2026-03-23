import { Link } from "react-router";
import { Bookmark, Heart, CheckCircle, Star } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useMovieStore } from "../store/movieStore";
import { toast } from "react-hot-toast";

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

const MovieCard = ({ movie }) => {
  const { user } = useAuthStore();
  const { addMovie, removeMovie, getMovieStatus, userMovies } = useMovieStore();
  const [hovering, setHovering] = useState(false);

  const currentStatus = getMovieStatus(movie.id || movie.tmdbId);
  const tmdbId = movie.id || movie.tmdbId;
  const posterPath = movie.poster_path;

  const handleAction = async (status, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Sign in to manage your list");
      return;
    }
    try {
      if (currentStatus === status) {
        const msg = await removeMovie(tmdbId);
        toast.success(msg || "Removed");
      } else {
        const msg = await addMovie({
          tmdbId,
          title: movie.title,
          poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
          status,
        });
        toast.success(msg || "Added!");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  return (
    <div
      className="hover-lift"
      style={{ position: "relative", borderRadius: "12px", overflow: "hidden", background: "var(--bg-card)" }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <Link to={`/movie/${tmdbId}`}>
        {posterPath ? (
          <img
            src={`${TMDB_IMG}${posterPath}`}
            alt={movie.title}
            style={{ width: "100%", height: "176px", objectFit: "cover", display: "block" }}
          />
        ) : (
          <div style={{ width: "100%", height: "176px", background: "var(--bg-elevated)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "12px" }}>
            No Image
          </div>
        )}
        <div style={{ padding: "10px 12px" }}>
          <p style={{ fontWeight: 600, fontSize: "13px", color: "var(--text-primary)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {movie.title}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "4px" }}>
            <Star size={11} style={{ color: "#fbbf24" }} />
            <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
              {movie.vote_average?.toFixed(1) || "N/A"}
            </span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              {movie.release_date?.slice(0, 4)}
            </span>
          </div>
        </div>
      </Link>

      {/* Hover action overlay */}
      {hovering && (
        <div style={{
          position: "absolute", top: "8px", right: "8px",
          display: "flex", flexDirection: "column", gap: "6px",
          animation: "fadeIn 0.15s ease"
        }}>
          {[
            { status: "watchlist", Icon: Bookmark, label: "Watchlist" },
            { status: "favorite", Icon: Heart, label: "Favorite" },
            { status: "completed", Icon: CheckCircle, label: "Completed" },
          ].map(({ status, Icon, label }) => (
            <button
              key={status}
              onClick={(e) => handleAction(status, e)}
              title={label}
              style={{
                width: "32px", height: "32px",
                borderRadius: "50%",
                background: currentStatus === status ? "var(--cw-accent)" : "rgba(0,0,0,0.75)",
                border: "1px solid var(--border-color)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer",
                color: currentStatus === status ? "white" : "var(--text-secondary)",
                transition: "all 0.15s ease",
              }}
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MovieCard;
