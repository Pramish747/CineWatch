# CineWatch

An intelligent, full-stack movie and TV series platform powered by the MERN stack, TMDB API, and Gemini AI.

**Live Demo:** [https://cinewatch-1.onrender.com](https://cinewatch-1.onrender.com)

---

## Overview

CineWatch is a full-stack web application that delivers a personalized and intelligent movie browsing experience. It integrates real-time content from the TMDB API with AI-powered recommendations via Google Gemini, giving users a seamless way to discover, track, and organize movies and TV series.

From a database design perspective, CineWatch implements a normalized, well-structured MongoDB schema across multiple related collections — `Users`, `UserMovies`, and `Notes` — with relationships maintained via `ObjectId` references. This separation avoids redundancy and cleanly isolates user-specific data such as watchlists, favorites, and personal notes into distinct, independently queryable collections.

---

## Features

- **Movie Discovery** — Browse trending, top-rated, now playing, and upcoming titles via TMDB
- **AI Recommendations** — Personalized movie picks powered by Google Gemini AI
- **Watchlist / Favorites / Completed** — Full user-specific movie tracking stored in MongoDB
- **Personal Notes** — Create, edit, and delete private notes per movie
- **Star Ratings** — Rate any title from 1 to 5 stars
- **Dark / Light Theme** — One-click toggle, persisted to `localStorage`
- **JWT Authentication** — Secure signup, login, and session management via `httpOnly` cookies
- **Responsive Design** — Optimized for mobile, tablet, and desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Zustand, Axios |
| Styling | TailwindCSS v4, CSS Variables |
| Backend | Express 5, Node.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, httpOnly Cookies |
| AI | Google Gemini (`@google/genai`) |
| Movie Data | TMDB API |
| UI Components | Lucide React, React Hot Toast, Swiper |

---

## Project Structure

```
AIFlix-main/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── middleware/
│   │   └── auth.js                # JWT protection middleware
│   ├── models/
│   │   ├── user.model.js
│   │   ├── userMovie.model.js     # Watchlist / favorites / completed
│   │   └── note.model.js          # Per-movie personal notes
│   ├── routes/
│   │   ├── auth.js                # Signup, login, logout, fetch-user
│   │   ├── userMovies.js          # CRUD for user movie lists
│   │   └── notes.js               # CRUD for notes
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/            # Navbar, Hero, CardList, MovieCard, etc.
│       ├── pages/                 # Home, MoviePage, Watchlist, Profile, etc.
│       ├── store/                 # Zustand: authStore, movieStore, themeStore
│       └── lib/AIModel.js         # Gemini AI integration
```

---

## Prerequisites

- [Node.js](https://nodejs.org) v18+
- [npm](https://npmjs.com) v9+
- A MongoDB database — local or via [MongoDB Atlas](https://cloud.mongodb.com)
- A [TMDB API](https://developer.themoviedb.org) account (Bearer token)
- A [Google Gemini API](https://aistudio.google.com/app/apikey) key

---

## Local Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd AIFlix-main
```

### 2. Backend Setup

```bash
cd backend
```

Create a `.env` file:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_strong_jwt_secret_here
CLIENT_URL=https://cinewatch-1.onrender.com
```

Install dependencies and start the server:

```bash
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd frontend
```

Create a `.env.local` file:

```env
VITE_GOOGLE_GENAI_API_KEY=your_gemini_api_key
VITE_API_URL=http://localhost:5000/api
VITE_TMDB_TOKEN=your_tmdb_bearer_token
```

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/signup` | Register a new user |
| `POST` | `/api/login` | Login and set JWT cookie |
| `GET` | `/api/fetch-user` | Get current authenticated user |
| `POST` | `/api/logout` | Clear auth cookie |

### User Movies (protected)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/usermovies` | Get all user movies (`?status=watchlist`) |
| `POST` | `/api/usermovies` | Add a movie to the list |
| `PUT` | `/api/usermovies/:tmdbId` | Update status or rating |
| `DELETE` | `/api/usermovies/:tmdbId` | Remove a movie from the list |

### Notes (protected)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/notes/:tmdbId` | Retrieve all notes for a movie |
| `POST` | `/api/notes` | Create a new note |
| `PUT` | `/api/notes/:id` | Update an existing note |
| `DELETE` | `/api/notes/:id` | Delete a note |

---

## API Keys

| Variable | Source |
|---|---|
| `MONGO_URI` | [MongoDB Atlas](https://cloud.mongodb.com) |
| `JWT_SECRET` | Any cryptographically strong random string |
| `VITE_TMDB_TOKEN` | [TMDB API Settings](https://www.themoviedb.org/settings/api) — API Read Access Token |
| `VITE_GOOGLE_GENAI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) |

---

## Database Design

CineWatch applies core DBMS principles to its MongoDB schema:

- **Normalization** — User data, movie tracking, and notes are stored in separate collections to eliminate redundancy.
- **References via ObjectId** — Collections are linked relationally; `UserMovies` and `Notes` both reference the `User` collection by `_id`.
- **Full CRUD Support** — All collections support complete create, read, update, and delete operations through protected REST endpoints.
- **Data Isolation** — Each user's watchlist, ratings, and notes are scoped exclusively to their account.

---

## License

MIT — free to use for personal and educational projects.
