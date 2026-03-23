import express from "express";
import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Helper: create JWT and set cookie
const sendTokenResponse = (res, user, statusCode, message) => {
  const token = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return res.status(statusCode).json({ user, token, message });
};

// ─── POST /api/signup ───────────────────────────────────────────
router.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }
    if (username.trim().length < 3) {
      return res
        .status(400)
        .json({ message: "Name must be at least 3 characters." });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email." });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters." });
    }

    // Check duplicates
    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists." });
    }

    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
      return res
        .status(400)
        .json({ message: "Username is taken, try another." });
    }

    // Hash & create
    const hashedPassword = await bcryptjs.hash(password, 10);
    const userDoc = await User.create({
      username,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    sendTokenResponse(res, userDoc, 201, "Account created successfully!");
  } catch (error) {
    console.error("Signup error:", error.message);
    res.status(500).json({ message: error.message || "Signup failed." });
  }
});

// ─── POST /api/login ────────────────────────────────────────────
router.post("/login", async (req, res) => {
  const { email, username, password } = req.body;

  try {
    if ((!email && !username) || !password) {
      return res
        .status(400)
        .json({ message: "Email/username and password are required." });
    }

    // Find by email or username (supports both flows)
    const query = email
      ? { email: email.toLowerCase() }
      : { username };
    const userDoc = await User.findOne(query).select("+password");

    if (!userDoc) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    const isPasswordValid = await bcryptjs.compare(password, userDoc.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    sendTokenResponse(res, userDoc, 200, "Logged in successfully!");
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: error.message || "Login failed." });
  }
});

// ─── GET /api/fetch-user ────────────────────────────────────────
router.get("/fetch-user", protect, async (req, res) => {
  res.status(200).json({ user: req.user });
});

// ─── POST /api/logout ───────────────────────────────────────────
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.status(200).json({ message: "Logged out successfully." });
});

export default router;
