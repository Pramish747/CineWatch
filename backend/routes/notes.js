import express from "express";
import Note from "../models/note.model.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/notes/:tmdbId — get all notes for a specific movie
router.get("/:tmdbId", async (req, res) => {
  try {
    const notes = await Note.find({
      userId: req.user._id,
      tmdbId: req.params.tmdbId,
    }).sort({ createdAt: -1 });
    res.status(200).json({ notes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/notes — create a new note
router.post("/", async (req, res) => {
  const { tmdbId, content } = req.body;

  try {
    if (!tmdbId || !content) {
      return res.status(400).json({ message: "tmdbId and content are required." });
    }
    if (content.length > 2000) {
      return res.status(400).json({ message: "Note must be under 2000 characters." });
    }

    const note = await Note.create({ userId: req.user._id, tmdbId, content });
    res.status(201).json({ note, message: "Note added." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/notes/:id — update a note
router.put("/:id", async (req, res) => {
  const { content } = req.body;

  try {
    if (!content) {
      return res.status(400).json({ message: "Content is required." });
    }

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { content },
      { new: true }
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }

    res.status(200).json({ note, message: "Note updated." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/notes/:id — delete a note
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }

    res.status(200).json({ message: "Note deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
