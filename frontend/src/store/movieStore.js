import { create } from "zustand";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Helper: get auth config with token
const authConfig = () => {
  const token = localStorage.getItem("cinewatch-token");
  return {
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
};

export const useMovieStore = create((set, get) => ({
  userMovies: [],
  isLoading: false,
  error: null,

  // Fetch all user movies
  fetchUserMovies: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.get(`${API_URL}/usermovies`, authConfig());
      set({ userMovies: res.data.movies, isLoading: false });
    } catch (error) {
      set({ isLoading: false, error: error.response?.data?.message || "Failed to fetch movies" });
    }
  },

  // Add a movie to the user's list
  addMovie: async (movieData) => {
    try {
      const res = await axios.post(`${API_URL}/usermovies`, movieData, authConfig());
      set((state) => ({
        userMovies: state.userMovies.some((m) => m.tmdbId === movieData.tmdbId)
          ? state.userMovies.map((m) => m.tmdbId === movieData.tmdbId ? res.data.movie : m)
          : [...state.userMovies, res.data.movie],
      }));
      return res.data.message;
    } catch (error) {
      throw error;
    }
  },

  // Update movie status or rating
  updateMovie: async (tmdbId, updateData) => {
    try {
      const res = await axios.put(`${API_URL}/usermovies/${tmdbId}`, updateData, authConfig());
      set((state) => ({
        userMovies: state.userMovies.map((m) =>
          m.tmdbId === Number(tmdbId) ? res.data.movie : m
        ),
      }));
      return res.data.message;
    } catch (error) {
      throw error;
    }
  },

  // Remove a movie from the user's list
  removeMovie: async (tmdbId) => {
    try {
      const res = await axios.delete(`${API_URL}/usermovies/${tmdbId}`, authConfig());
      set((state) => ({
        userMovies: state.userMovies.filter((m) => m.tmdbId !== Number(tmdbId)),
      }));
      return res.data.message;
    } catch (error) {
      throw error;
    }
  },

  // Helpers to check status
  getMovieStatus: (tmdbId) => {
    const movie = get().userMovies.find((m) => m.tmdbId === Number(tmdbId));
    return movie?.status || null;
  },

  getMovieRating: (tmdbId) => {
    const movie = get().userMovies.find((m) => m.tmdbId === Number(tmdbId));
    return movie?.rating || null;
  },

  // Filter helpers
  getWatchlist: () => get().userMovies.filter((m) => m.status === "watchlist"),
  getFavorites: () => get().userMovies.filter((m) => m.status === "favorite"),
  getCompleted: () => get().userMovies.filter((m) => m.status === "completed"),
}));
