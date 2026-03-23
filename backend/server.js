import express from "express";
import { connectToDB } from "./config/db.js";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

// Routes
import authRouter from "./routes/auth.js";
import userMoviesRouter from "./routes/userMovies.js";
import notesRouter from "./routes/notes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

// Health check
app.get("/", (req, res) => {
  res.json({ message: "CineWatch API is running 🎬" });
});

// API Routes
app.use("/api", authRouter);
app.use("/api/usermovies", userMoviesRouter);
app.use("/api/notes", notesRouter);

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(500).json({ message: "Internal server error." });
});

app.listen(PORT, () => {
  connectToDB();
  console.log(`CineWatch server running on http://localhost:${PORT}`);
});
