import mongoose from "mongoose";

const userMovieSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tmdbId: {
      type: Number,
      required: true,
    },
    title: { type: String, required: true },
    poster_path: { type: String },
    backdrop_path: { type: String },
    release_date: { type: String },
    vote_average: { type: Number },
    status: {
      type: String,
      enum: ["watchlist", "favorite", "completed"],
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
  },
  { timestamps: true }
);

// Ensure a user can only have one entry per movie
userMovieSchema.index({ userId: 1, tmdbId: 1 }, { unique: true });

const UserMovie =
  mongoose.models.UserMovie || mongoose.model("UserMovie", userMovieSchema);

export default UserMovie;
