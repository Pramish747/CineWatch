import { Play, Bookmark, Heart, CheckCircle, Star, Edit3, Trash2, Plus, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useAuthStore } from "../store/authStore";
import { useMovieStore } from "../store/movieStore";
import { toast } from "react-hot-toast";
import axios from "axios";

const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const opts = {
  method: "GET",
  headers: { accept: "application/json", Authorization: `Bearer ${TMDB_TOKEN}` },
};

const Moviepage = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [trailerKey, setTrailerKey] = useState(null);
  const [loading, setLoading] = useState(true);

  const { user } = useAuthStore();
  const { addMovie, removeMovie, updateMovie, getMovieStatus, getMovieRating } = useMovieStore();

  // Notes state
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [editingNote, setEditingNote] = useState(null);
  const [editText, setEditText] = useState("");
  const [notesLoading, setNotesLoading] = useState(false);

  // Star rating state
  const currentStatus = getMovieStatus(Number(id));
  const currentRating = getMovieRating(Number(id));
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`https://api.themoviedb.org/3/movie/${id}?language=en-US`, opts).then(r => r.json()),
      fetch(`https://api.themoviedb.org/3/movie/${id}/recommendations?language=en-US&page=1`, opts).then(r => r.json()),
      fetch(`https://api.themoviedb.org/3/movie/${id}/videos?language=en-US`, opts).then(r => r.json()),
    ]).then(([movieData, recsData, videosData]) => {
      setMovie(movieData);
      setRecommendations(recsData.results || []);
      const trailer = videosData.results?.find(v => v.site === "YouTube" && v.type === "Trailer");
      setTrailerKey(trailer?.key || null);
      setLoading(false);
    }).catch(err => { console.error(err); setLoading(false); });
  }, [id]);

  // Fetch notes
  useEffect(() => {
    if (!user) return;
    setNotesLoading(true);
    axios.get(`${API_URL}/notes/${id}`, { withCredentials: true })
      .then(res => { setNotes(res.data.notes); setNotesLoading(false); })
      .catch(() => setNotesLoading(false));
  }, [id, user]);

  const handleStatusToggle = async (status) => {
    if (!user) { toast.error("Sign in to manage your list"); return; }
    try {
      if (currentStatus === status) {
        const msg = await removeMovie(id);
        toast.success(msg || "Removed");
      } else {
        const msg = await addMovie({
          tmdbId: Number(id),
          title: movie.title,
          poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
          status,
        });
        toast.success(msg || `Added to ${status}!`);
      }
    } catch { toast.error("Something went wrong"); }
  };

  const handleRate = async (rating) => {
    if (!user) { toast.error("Sign in to rate movies"); return; }
    try {
      if (!currentStatus) {
        await addMovie({
          tmdbId: Number(id), title: movie.title, poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path, release_date: movie.release_date,
          vote_average: movie.vote_average, status: "completed",
        });
      }
      const msg = await updateMovie(id, { rating });
      toast.success(msg || `Rated ${rating}/5 ⭐`);
    } catch { toast.error("Failed to rate"); }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    try {
      const res = await axios.post(`${API_URL}/notes`, { tmdbId: Number(id), content: noteText }, { withCredentials: true });
      setNotes([res.data.note, ...notes]);
      setNoteText("");
      toast.success("Note added!");
    } catch { toast.error("Failed to add note"); }
  };

  const handleEditNote = async (noteId) => {
    if (!editText.trim()) return;
    try {
      const res = await axios.put(`${API_URL}/notes/${noteId}`, { content: editText }, { withCredentials: true });
      setNotes(notes.map(n => n._id === noteId ? res.data.note : n));
      setEditingNote(null);
      toast.success("Note updated!");
    } catch { toast.error("Failed to update note"); }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await axios.delete(`${API_URL}/notes/${noteId}`, { withCredentials: true });
      setNotes(notes.filter(n => n._id !== noteId));
      toast.success("Note deleted.");
    } catch { toast.error("Failed to delete note"); }
  };

  if (loading) {
    return (
      <div style={{ padding: "24px" }}>
        <div className="skeleton" style={{ height: "420px", borderRadius: "16px", marginBottom: "24px" }} />
        <div className="skeleton" style={{ height: "200px", borderRadius: "16px" }} />
      </div>
    );
  }

  if (!movie) return <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>Movie not found.</div>;

  const actionButtons = [
    { status: "watchlist", Icon: Bookmark, label: "Watchlist" },
    { status: "favorite", Icon: Heart, label: "Favorite" },
    { status: "completed", Icon: CheckCircle, label: "Completed" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", color: "var(--text-primary)" }}>
      {/* Hero Banner */}
      <div style={{ position: "relative", height: "500px" }}>
        <img
          src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
          alt={movie.title}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to top, var(--bg-primary) 0%, rgba(10,10,15,0.6) 50%, transparent 100%)"
        }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "40px", display: "flex", gap: "32px", alignItems: "flex-end" }} className="fade-in">
          <img
            src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
            alt={movie.title}
            style={{ width: "160px", borderRadius: "12px", boxShadow: "0 20px 60px rgba(0,0,0,0.8)", flexShrink: 0 }}
            className="hidden-mobile"
          />
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: "0 0 8px", fontSize: "clamp(22px, 4vw, 40px)", fontWeight: 800 }}>{movie.title}</h1>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "12px", fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
              <span>⭐ {movie.vote_average?.toFixed(1)}</span>
              <span>{movie.release_date}</span>
              <span>{movie.runtime} min</span>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
              {movie.genres?.map(g => (
                <span key={g.id} style={{ background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.4)", color: "var(--cw-accent-light)", padding: "3px 10px", borderRadius: "100px", fontSize: "12px" }}>
                  {g.name}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {trailerKey && (
                <a href={`https://www.youtube.com/watch?v=${trailerKey}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                  <button className="btn-accent" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Play size={16} fill="white" /> Watch Trailer
                  </button>
                </a>
              )}
            </div>
          </div>
        </div>
        <style>{`@media(max-width:767px){.hidden-mobile{display:none!important;}}`}</style>
      </div>

      <div style={{ padding: "32px 24px", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "32px" }} className="movie-grid">
          {/* Left: overview + notes */}
          <div>
            {/* Overview */}
            <section style={{ marginBottom: "32px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px", borderLeft: "3px solid var(--cw-accent)", paddingLeft: "12px" }}>Overview</h2>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, fontSize: "15px" }}>{movie.overview}</p>
              {movie.tagline && <p style={{ fontStyle: "italic", color: "var(--text-muted)", marginTop: "12px" }}>"{movie.tagline}"</p>}
            </section>

            {/* Details */}
            <section style={{ background: "var(--bg-card)", borderRadius: "16px", padding: "24px", marginBottom: "32px", border: "1px solid var(--border-color)" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "16px" }}>Details</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {[
                  { label: "Status", value: movie.status },
                  { label: "Language", value: movie.original_language?.toUpperCase() },
                  { label: "Budget", value: movie.budget ? `$${movie.budget.toLocaleString()}` : "N/A" },
                  { label: "Revenue", value: movie.revenue ? `$${movie.revenue.toLocaleString()}` : "N/A" },
                  { label: "Companies", value: movie.production_companies?.map(c => c.name).join(", ") || "N/A" },
                  { label: "Countries", value: movie.production_countries?.map(c => c.name).join(", ") || "N/A" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p style={{ margin: 0, fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: "4px" }}>{label}</p>
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>{value}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Personal Notes */}
            {user && (
              <section style={{ marginBottom: "32px" }}>
                <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "16px", borderLeft: "3px solid var(--cw-accent)", paddingLeft: "12px" }}>📝 My Notes</h2>
                <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
                  <textarea
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    placeholder="Write your thoughts about this movie..."
                    rows={3}
                    style={{
                      flex: 1, background: "var(--bg-card)", border: "1px solid var(--border-color)",
                      borderRadius: "10px", padding: "12px", color: "var(--text-primary)",
                      fontSize: "13px", resize: "vertical", outline: "none", lineHeight: 1.6,
                      fontFamily: "Poppins, sans-serif",
                    }}
                    onFocus={e => e.currentTarget.style.borderColor = "var(--cw-accent)"}
                    onBlur={e => e.currentTarget.style.borderColor = "var(--border-color)"}
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={!noteText.trim()}
                    className="btn-accent"
                    style={{ alignSelf: "flex-end", display: "flex", alignItems: "center", gap: "6px", padding: "10px 16px", opacity: noteText.trim() ? 1 : 0.5 }}
                  >
                    <Plus size={16} /> Add
                  </button>
                </div>

                {notesLoading ? (
                  <div className="skeleton" style={{ height: "80px", borderRadius: "10px" }} />
                ) : notes.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "13px", fontStyle: "italic" }}>No notes yet. Be the first to add one!</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {notes.map(note => (
                      <div key={note._id} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "10px", padding: "14px 16px" }}>
                        {editingNote === note._id ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            <textarea
                              value={editText}
                              onChange={e => setEditText(e.target.value)}
                              rows={3}
                              style={{ background: "var(--bg-elevated)", border: "1px solid var(--cw-accent)", borderRadius: "8px", padding: "10px", color: "var(--text-primary)", fontSize: "13px", resize: "vertical", outline: "none", fontFamily: "Poppins, sans-serif" }}
                            />
                            <div style={{ display: "flex", gap: "8px" }}>
                              <button onClick={() => handleEditNote(note._id)} className="btn-accent" style={{ fontSize: "12px", padding: "6px 14px" }}>Save</button>
                              <button onClick={() => setEditingNote(null)} style={{ background: "transparent", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "8px", padding: "6px 14px", cursor: "pointer", fontSize: "12px" }}>Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                            <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.6, flex: 1 }}>{note.content}</p>
                            <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                              <button onClick={() => { setEditingNote(note._id); setEditText(note.content); }} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "4px" }}>
                                <Edit3 size={14} />
                              </button>
                              <button onClick={() => handleDeleteNote(note._id)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", padding: "4px" }}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        )}
                        <p style={{ margin: "8px 0 0", fontSize: "11px", color: "var(--text-muted)" }}>
                          {new Date(note.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right: Actions panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* My List actions */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "20px" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: "15px", fontWeight: 700 }}>My List</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {actionButtons.map(({ status, Icon, label }) => {
                  const active = currentStatus === status;
                  return (
                    <button key={status} onClick={() => handleStatusToggle(status)} style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "10px 14px", borderRadius: "10px",
                      background: active ? "var(--cw-accent)" : "var(--bg-elevated)",
                      border: `1px solid ${active ? "var(--cw-accent)" : "var(--border-color)"}`,
                      color: active ? "white" : "var(--text-secondary)",
                      cursor: "pointer", fontSize: "13px", fontWeight: 500,
                      transition: "all 0.2s",
                    }}>
                      <Icon size={16} /> {active ? `✓ In ${label}` : `Add to ${label}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Star Rating */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "20px" }}>
              <h3 style={{ margin: "0 0 12px", fontSize: "15px", fontWeight: 700 }}>My Rating</h3>
              <div style={{ display: "flex", gap: "6px" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => handleRate(star)}
                    style={{
                      background: "none", border: "none", padding: "4px",
                      cursor: user ? "pointer" : "default",
                      fontSize: "24px",
                      filter: (hoverRating || currentRating) >= star ? "none" : "grayscale(1) opacity(0.3)",
                      transform: hoverRating >= star ? "scale(1.2)" : "scale(1)",
                      transition: "all 0.1s",
                    }}
                  >
                    ⭐
                  </button>
                ))}
              </div>
              {currentRating && (
                <p style={{ margin: "8px 0 0", fontSize: "12px", color: "var(--text-muted)" }}>
                  Your rating: {currentRating}/5
                </p>
              )}
              {!user && (
                <p style={{ margin: "8px 0 0", fontSize: "12px", color: "var(--text-muted)" }}>Sign in to rate</p>
              )}
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div style={{ marginTop: "40px" }}>
            <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "16px", borderLeft: "3px solid var(--cw-accent)", paddingLeft: "12px" }}>You Might Also Like</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "12px" }}>
              {recommendations.slice(0, 10).map(rec => (
                <Link key={rec.id} to={`/movie/${rec.id}`} style={{ textDecoration: "none" }}>
                  <div className="hover-lift" style={{ background: "var(--bg-card)", borderRadius: "12px", overflow: "hidden", border: "1px solid var(--border-color)" }}>
                    {rec.poster_path && (
                      <img src={`https://image.tmdb.org/t/p/w300${rec.poster_path}`} alt={rec.title} style={{ width: "100%", height: "180px", objectFit: "cover" }} />
                    )}
                    <div style={{ padding: "10px 12px" }}>
                      <p style={{ margin: 0, fontSize: "12px", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{rec.title}</p>
                      <p style={{ margin: "4px 0 0", fontSize: "11px", color: "var(--text-muted)" }}>{rec.release_date?.slice(0, 4)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media(max-width:900px) { 
          .movie-grid { grid-template-columns: 1fr !important; }
        }
        @media(max-width:767px) {
          .hidden-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default Moviepage;
