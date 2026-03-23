import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { getAIRecommendation } from "../lib/AIModel";
import RecommendedMovies from "../components/RecommendedMovies";
import MovieCard from "../components/MovieCard";
import SkeletonCard from "../components/SkeletonCard";
import { Sparkles, ChevronLeft, ChevronRight, Zap } from "lucide-react";

const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;
const HAS_AI_KEY = !!import.meta.env.VITE_GOOGLE_GENAI_API_KEY;

// TMDB genre map for fallback
const TMDB_GENRE_MAP = {
  Action: 28, Comedy: 35, Drama: 18, Horror: 27,
  Romance: 10749, "Sci-Fi": 878, Animation: 16, Thriller: 53,
};

const steps = [
  { name: "genre", label: "What's your favorite genre?", options: ["Action", "Comedy", "Drama", "Horror", "Romance", "Sci-Fi", "Animation", "Thriller"] },
  { name: "mood", label: "What's your current mood?", options: ["Excited", "Relaxed", "Thoughtful", "Scared", "Inspired", "Romantic", "Adventurous"] },
  { name: "decade", label: "Preferred decade?", options: ["2020s", "2010s", "2000s", "1990s", "1980s", "Older"] },
  { name: "language", label: "Preferred language?", options: ["English", "Korean", "Spanish", "French", "Japanese", "Other"] },
  { name: "length", label: "Preferred movie length?", options: ["Short (<90 min)", "Standard (90-120 min)", "Long (>120 min)"] },
];

const LANGUAGE_CODES = {
  English: "en", Korean: "ko", Spanish: "es",
  French: "fr", Japanese: "ja", Other: "",
};

const DECADE_RANGES = {
  "2020s": { gte: "2020-01-01", lte: "2029-12-31" },
  "2010s": { gte: "2010-01-01", lte: "2019-12-31" },
  "2000s": { gte: "2000-01-01", lte: "2009-12-31" },
  "1990s": { gte: "1990-01-01", lte: "1999-12-31" },
  "1980s": { gte: "1980-01-01", lte: "1989-12-31" },
  Older: { gte: "1900-01-01", lte: "1979-12-31" },
};

const RUNTIME_RANGES = {
  "Short (<90 min)": { lte: 90 },
  "Standard (90-120 min)": { gte: 90, lte: 120 },
  "Long (>120 min)": { gte: 120 },
};

const initialState = steps.reduce((acc, step) => { acc[step.name] = ""; return acc; }, {});

const AIRecommendations = () => {
  const [inputs, setInputs] = useState(initialState);
  const [step, setStep] = useState(0);
  const [aiRecommendation, setAiRecommendation] = useState([]);   // AI title list
  const [tmdbMovies, setTmdbMovies] = useState([]);               // TMDB fallback results
  const [isLoading, setIsLoading] = useState(false);
  const [usedMethod, setUsedMethod] = useState("");               // "ai" | "tmdb"

  const handleOption = (value) => setInputs({ ...inputs, [steps[step].name]: value });
  const handleNext = () => { if (step < steps.length - 1) setStep(step + 1); };
  const handleBack = () => { if (step > 0) setStep(step - 1); };

  // ─── TMDB Discover Fallback ──────────────────────────────────
  const fetchTMDBDiscover = async () => {
    const genreId = TMDB_GENRE_MAP[inputs.genre];
    const decade = DECADE_RANGES[inputs.decade] || {};
    const lang = LANGUAGE_CODES[inputs.language] || "";
    const runtime = RUNTIME_RANGES[inputs.length] || {};

    let url = `https://api.themoviedb.org/3/discover/movie?sort_by=vote_average.desc&vote_count.gte=100&page=1`;
    if (genreId) url += `&with_genres=${genreId}`;
    if (decade.gte) url += `&primary_release_date.gte=${decade.gte}`;
    if (decade.lte) url += `&primary_release_date.lte=${decade.lte}`;
    if (lang) url += `&with_original_language=${lang}`;
    if (runtime.gte) url += `&with_runtime.gte=${runtime.gte}`;
    if (runtime.lte) url += `&with_runtime.lte=${runtime.lte}`;

    try {
      const res = await fetch(url, {
        headers: { accept: "application/json", Authorization: `Bearer ${TMDB_TOKEN}` },
      });
      const data = await res.json();
      return data.results?.slice(0, 12) || [];
    } catch (err) {
      console.error("TMDB discover error:", err);
      return [];
    }
  };

  // ─── AI Recommendation ──────────────────────────────────────
  const tryAIRecommendation = async () => {
    const userPrompt = `Given user preferences: Genre: ${inputs.genre}, Mood: ${inputs.mood}, Decade: ${inputs.decade}, Language: ${inputs.language}, Length: ${inputs.length} — Recommend exactly 10 movies. Return ONLY a JSON array of movie titles, no extra text, no markdown:
["Title 1", "Title 2", "Title 3", "Title 4", "Title 5", "Title 6", "Title 7", "Title 8", "Title 9", "Title 10"]`;

    const result = await getAIRecommendation(userPrompt);
    if (!result) return null;

    const cleaned = result.replace(/```json\n?/i, "").replace(/\n?```/i, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      return null;
    }
  };

  // ─── Main Generate Handler ──────────────────────────────────
  const generateRecommendations = async () => {
    setIsLoading(true);
    setAiRecommendation([]);
    setTmdbMovies([]);

    // Try AI first if key exists
    if (HAS_AI_KEY) {
      const aiResult = await tryAIRecommendation();
      if (aiResult && aiResult.length > 0) {
        setAiRecommendation(aiResult);
        setUsedMethod("ai");
        setIsLoading(false);
        return;
      }
      toast("AI unavailable, using TMDB Discover instead.", { icon: "🔄" });
    }

    // Fallback: TMDB Discover API
    const movies = await fetchTMDBDiscover();
    if (movies.length > 0) {
      setTmdbMovies(movies);
      setUsedMethod("tmdb");
    } else {
      toast.error("No movies found. Try different preferences.");
    }

    setIsLoading(false);
  };

  const hasResults = aiRecommendation.length > 0 || tmdbMovies.length > 0;
  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div style={{
      minHeight: "calc(100vh - 70px)",
      background: "var(--bg-primary)",
      display: "flex", alignItems: "flex-start", justifyContent: "center",
      padding: "40px 24px",
      position: "relative", overflow: "hidden",
    }}>
      {/* BG decoration */}
      <div style={{
        position: "absolute", top: "-200px", right: "-200px",
        width: "600px", height: "600px",
        background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {!hasResults && (
        <img
          src="/background_banner.jpg"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.04, pointerEvents: "none" }}
          alt=""
        />
      )}

      {hasResults ? (
        <div style={{ width: "100%", maxWidth: "1200px" }} className="fade-in">
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "100px", padding: "8px 20px", marginBottom: "16px" }}>
              {usedMethod === "ai" ? <Sparkles size={16} style={{ color: "var(--cw-accent)" }} /> : <Zap size={16} style={{ color: "#f59e0b" }} />}
              <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)" }}>
                {usedMethod === "ai" ? "AI-Powered Picks" : "TMDB Smart Picks"}
              </span>
            </div>
            <h2 style={{ margin: "0 0 8px", fontSize: "28px", fontWeight: 800, color: "var(--text-primary)" }}>
              Your Personalized Recommendations
            </h2>
            <p style={{ margin: "0 0 24px", color: "var(--text-muted)", fontSize: "14px" }}>
              Based on: <span style={{ color: "var(--cw-accent-light)" }}>{inputs.genre} · {inputs.mood} · {inputs.decade} · {inputs.language}</span>
            </p>
            <button onClick={() => { setAiRecommendation([]); setTmdbMovies([]); setStep(0); setInputs(initialState); setUsedMethod(""); }}
              style={{ background: "transparent", border: "1px solid var(--border-color)", color: "var(--text-secondary)", borderRadius: "8px", padding: "8px 20px", cursor: "pointer", fontSize: "13px", fontWeight: 500 }}>
              ← Start Over
            </button>
          </div>

          {/* Results */}
          {usedMethod === "ai" && <RecommendedMovies movieTitles={aiRecommendation} />}

          {usedMethod === "tmdb" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "16px" }} className="fade-in">
              {tmdbMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{
          width: "100%", maxWidth: "460px",
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "24px",
          padding: "40px 36px",
          boxShadow: "var(--shadow)",
          position: "relative",
        }} className="fade-in">
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <div style={{
              width: "52px", height: "52px",
              background: "var(--gradient-accent)",
              borderRadius: "16px",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 14px",
            }}>
              <Sparkles size={24} style={{ color: "white" }} />
            </div>
            <h2 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: 800, color: "var(--text-primary)" }}>Movie Wizard</h2>
            <p style={{ margin: 0, fontSize: "13px", color: "var(--text-muted)" }}>
              {HAS_AI_KEY ? "Answer 5 quick questions for AI-curated picks" : "Answer 5 quick questions for smart picks"}
            </p>

            {/* Method badge */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginTop: "10px", background: HAS_AI_KEY ? "rgba(139,92,246,0.15)" : "rgba(245,158,11,0.15)", border: `1px solid ${HAS_AI_KEY ? "rgba(139,92,246,0.3)" : "rgba(245,158,11,0.3)"}`, borderRadius: "100px", padding: "4px 12px", fontSize: "11px", fontWeight: 600, color: HAS_AI_KEY ? "var(--cw-accent-light)" : "#f59e0b" }}>
              {HAS_AI_KEY ? <><Sparkles size={12} /> Gemini AI</> : <><Zap size={12} /> TMDB Discover</>}
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
            <div style={{ flex: 1, height: "6px", background: "var(--bg-elevated)", borderRadius: "100px", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${progress}%`, background: "var(--gradient-accent)", borderRadius: "100px", transition: "width 0.3s ease" }} />
            </div>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
              {step + 1} / {steps.length}
            </span>
          </div>

          {/* Step pills */}
          <div style={{ display: "flex", gap: "6px", marginBottom: "24px", justifyContent: "center" }}>
            {steps.map((_, i) => (
              <div key={i} style={{
                height: "6px",
                width: i === step ? "24px" : "8px",
                borderRadius: "100px",
                background: i <= step ? "var(--cw-accent)" : "var(--bg-elevated)",
                transition: "all 0.3s ease",
              }} />
            ))}
          </div>

          {/* Question */}
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)", textAlign: "center", marginBottom: "20px" }}>
            {steps[step].label}
          </h3>

          {/* Options */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "28px" }}>
            {steps[step].options.map((opt) => {
              const selected = inputs[steps[step].name] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => handleOption(opt)}
                  style={{
                    padding: "12px",
                    borderRadius: "12px",
                    border: `2px solid ${selected ? "var(--cw-accent)" : "var(--border-color)"}`,
                    background: selected ? "rgba(139,92,246,0.15)" : "var(--bg-elevated)",
                    color: selected ? "var(--cw-accent-light)" : "var(--text-secondary)",
                    fontWeight: selected ? 700 : 500,
                    fontSize: "13px",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    textAlign: "center",
                    transform: selected ? "scale(1.02)" : "scale(1)",
                  }}
                  onMouseEnter={(e) => { if (!selected) { e.currentTarget.style.borderColor = "rgba(139,92,246,0.4)"; e.currentTarget.style.color = "var(--text-primary)"; } }}
                  onMouseLeave={(e) => { if (!selected) { e.currentTarget.style.borderColor = "var(--border-color)"; e.currentTarget.style.color = "var(--text-secondary)"; } }}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
            <button onClick={handleBack} disabled={step === 0} style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "11px 20px", borderRadius: "10px",
              background: "transparent", border: "1px solid var(--border-color)",
              color: step === 0 ? "var(--text-muted)" : "var(--text-secondary)",
              cursor: step === 0 ? "not-allowed" : "pointer",
              fontSize: "13px", fontWeight: 600, opacity: step === 0 ? 0.5 : 1,
            }}>
              <ChevronLeft size={16} /> Back
            </button>

            {step === steps.length - 1 ? (
              <button
                onClick={generateRecommendations}
                disabled={!inputs[steps[step].name] || isLoading}
                className="btn-accent"
                style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", opacity: (!inputs[steps[step].name] || isLoading) ? 0.6 : 1, cursor: (!inputs[steps[step].name] || isLoading) ? "not-allowed" : "pointer" }}
              >
                {isLoading ? (
                  <>
                    <div style={{ width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                    Finding movies...
                  </>
                ) : (
                  <>{HAS_AI_KEY ? <Sparkles size={16} /> : <Zap size={16} />} Get Picks</>
                )}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={!inputs[steps[step].name]}
                className="btn-accent"
                style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", opacity: !inputs[steps[step].name] ? 0.6 : 1, cursor: !inputs[steps[step].name] ? "not-allowed" : "pointer" }}
              >
                Next <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default AIRecommendations;
