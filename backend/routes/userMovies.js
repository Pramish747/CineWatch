import express from "express";
import UserMovie from "../models/userMovie.model.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/usermovies — get all user's movies (optional ?status=watchlist/favorite/completed)
router.get("/", async (req, res) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.status) {
      filter.status = req.query.status;
    }
    const movies = await UserMovie.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ movies });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/usermovies — add a movie to user's list
router.post("/", async (req, res) => {
  const { tmdbId, title, poster_path, backdrop_path, release_date, vote_average, status } = req.body;

  try {
    if (!tmdbId || !title || !status) {
      return res.status(400).json({ message: "tmdbId, title, and status are required." });
    }

    // Upsert: if entry exists, update status; otherwise create
    const movie = await UserMovie.findOneAndUpdate(
      { userId: req.user._id, tmdbId },
      { userId: req.user._id, tmdbId, title, poster_path, backdrop_path, release_date, vote_average, status },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ movie, message: `Added to ${status}.` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/usermovies/:tmdbId — update status or rating
router.put("/:tmdbId", async (req, res) => {
  try {
    const { status, rating } = req.body;
    const update = {};
    if (status) update.status = status;
    if (rating !== undefined) update.rating = rating;

    const movie = await UserMovie.findOneAndUpdate(
      { userId: req.user._id, tmdbId: req.params.tmdbId },
      update,
      { new: true }
    );

    if (!movie) {
      return res.status(404).json({ message: "Movie not found in your list." });
    }

    res.status(200).json({ movie, message: "Updated successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/usermovies/:tmdbId — remove from user's list
router.delete("/:tmdbId", async (req, res) => {
  try {
    const movie = await UserMovie.findOneAndDelete({
      userId: req.user._id,
      tmdbId: req.params.tmdbId,
    });

    if (!movie) {
      return res.status(404).json({ message: "Movie not found in your list." });
    }

    res.status(200).json({ message: "Removed from your list." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
