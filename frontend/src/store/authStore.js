import { create } from "zustand";
import axios from "axios";

axios.defaults.withCredentials = true;

const API_URL = import.meta.env.VITE_API_URL || "https://cinewatch-t7dj.onrender.com/api";

// Helper: get stored token
const getToken = () => localStorage.getItem("cinewatch-token");

// Helper: set auth header
const authHeader = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const useAuthStore = create((set) => ({
  user: null,
  isLoading: false,
  error: null,
  message: null,
  fetchingUser: true,

  // ─── SIGNUP ───────────────────────────────────────────────────
  signup: async (username, email, password) => {
    set({ isLoading: true, error: null, message: null });

    try {
      const response = await axios.post(`${API_URL}/signup`, {
        username,
        email,
        password,
      });

      const { user, token, message } = response.data;

      // Store token
      if (token) localStorage.setItem("cinewatch-token", token);

      set({ user, message, isLoading: false, error: null });
      return { user, message };
    } catch (error) {
      const errMsg =
        error.response?.data?.message || "Error signing up. Please try again.";
      set({ isLoading: false, error: errMsg });
      throw error;
    }
  },

  // ─── LOGIN ────────────────────────────────────────────────────
  login: async (email, password) => {
    set({ isLoading: true, error: null, message: null });

    try {
      const response = await axios.post(`${API_URL}/login`, {
        email,
        password,
      });

      const { user, token, message } = response.data;

      if (token) localStorage.setItem("cinewatch-token", token);

      set({ user, message, isLoading: false, error: null });
      return { user, message };
    } catch (error) {
      const errMsg =
        error.response?.data?.message || "Error logging in. Please try again.";
      set({ isLoading: false, error: errMsg });
      throw error;
    }
  },

  // ─── FETCH USER ───────────────────────────────────────────────
  fetchUser: async () => {
    set({ fetchingUser: true, error: null });

    try {
      const response = await axios.get(`${API_URL}/fetch-user`, {
        headers: authHeader(),
      });
      set({ user: response.data.user, fetchingUser: false });
    } catch {
      // Not logged in — silently clear
      localStorage.removeItem("cinewatch-token");
      set({ fetchingUser: false, error: null, user: null });
    }
  },

  // ─── LOGOUT ───────────────────────────────────────────────────
  logout: async () => {
    set({ isLoading: true, error: null, message: null });

    try {
      const response = await axios.post(`${API_URL}/logout`, null, {
        headers: authHeader(),
      });

      localStorage.removeItem("cinewatch-token");

      const { message } = response.data;
      set({ message, isLoading: false, user: null, error: null });
      return { message };
    } catch (error) {
      localStorage.removeItem("cinewatch-token");
      const errMsg =
        error.response?.data?.message || "Error logging out.";
      set({ isLoading: false, error: errMsg, user: null });
      throw error;
    }
  },
}));
