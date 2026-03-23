import { Bookmark, Play, BookmarkCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuthStore } from "../store/authStore";
import { useMovieStore } from "../store/movieStore";
import { toast } from "react-hot-toast";

const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;

const Hero = () => {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { addMovie, removeMovie, getMovieStatus } = useMovieStore();

  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${TMDB_TOKEN}`,
    },
  };

  useEffect(() => {
    fetch("https://api.themoviedb.org/3/movie/upcoming?language=en-US&page=1", options)
      .then((res) => res.json())
      .then((res) => {
        if (res.results && res.results.length > 0) {
          const randomIndex = Math.floor(Math.random() * Math.min(res.results.length, 10));
          setMovie(res.results[randomIndex]);
        }
        setLoading(false);
      })
      .catch((err) => { console.error(err); setLoading(false); });
  }, []);

  const handleWatchlist = async (e) => {
    e.preventDefault();
    if (!user) { toast.error("Sign in to save movies"); return; }
    try {
      const status = getMovieStatus(movie.id);
      if (status === "watchlist") {
        const msg = await removeMovie(movie.id);
        toast.success(msg || "Removed from watchlist");
      } else {
        const msg = await addMovie({
          tmdbId: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
          status: "watchlist",
        });
        toast.success(msg || "Added to watchlist!");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  if (loading) {
    return (
      <div className="skeleton" style={{ width: "100%", height: "520px", borderRadius: "16px" }} />
    );
  }

  if (!movie) return null;

  const isWatchlisted = getMovieStatus(movie.id) === "watchlist";

  return (
    <div style={{ position: "relative", borderRadius: "16px", overflow: "hidden", height: "530px" }}>
      {/* Background */}
      <img
        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
        alt={movie.title}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
      />

      {/* Gradient overlay */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to top, rgba(10,10,15,0.98) 0%, rgba(10,10,15,0.5) 40%, rgba(10,10,15,0.1) 100%)"
      }} />

      {/* Content */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        padding: "40px 36px",
      }} className="fade-in">
        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "var(--cw-accent)", borderRadius: "100px", padding: "4px 12px", fontSize: "11px", fontWeight: 600, color: "white", marginBottom: "12px" }}>
          🎬 Now Showing
        </div>
        <h1 style={{ fontSize: "clamp(24px, 5vw, 42px)", fontWeight: 800, color: "white", margin: "0 0 8px", lineHeight: 1.15, maxWidth: "600px" }}>
          {movie.title}
        </h1>
        {movie.overview && (
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px", maxWidth: "520px", margin: "0 0 20px", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {movie.overview}
          </p>
        )}

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <Link to={`/movie/${movie.id}`} style={{ textDecoration: "none" }}>
            <button style={{
              display: "flex", alignItems: "center", gap: "8px",
              background: "white", color: "#0a0a0f",
              border: "none", borderRadius: "100px",
              padding: "12px 24px", fontWeight: 700, fontSize: "15px",
              cursor: "pointer", transition: "opacity 0.2s",
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
            >
              <Play size={18} fill="currentColor" /> Watch Now
            </button>
          </Link>

          <button
            onClick={handleWatchlist}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              background: isWatchlisted ? "var(--cw-accent)" : "rgba(255,255,255,0.15)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.3)",
              borderRadius: "100px", color: "white",
              padding: "12px 24px", fontWeight: 600, fontSize: "15px",
              cursor: "pointer", transition: "all 0.2s",
            }}
          >
            {isWatchlisted ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            {isWatchlisted ? "Saved" : "Save to Watchlist"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;
