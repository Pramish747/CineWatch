# 🎬 CineWatch

A polished, full-stack cinematic web application built with the **MERN stack** (MongoDB, Express, React, Node.js). Discover trending movies, get AI-powered recommendations via Gemini, and manage your personal watchlist, favorites, and notes.

---
Live Deployed: https://cinewatch-1.onrender.com/
---

##  Features

- 🎥 **Movie Discovery** — Browse trending, top-rated, now playing, and upcoming movies (powered by TMDB)
- 🤖 **AI Movie Picks** — Personalized recommendations via Google Gemini AI
- 📋 **Watchlist / Favorites / Completed** — User-specific movie tracking stored in MongoDB
- 📝 **Personal Notes** — Add, edit, and delete your own notes per movie
- ⭐ **Star Ratings** — Rate movies 1–5 stars
- 🌗 **Dark / Light Theme** — Toggled with one click, persisted to localStorage
- 🔐 **JWT Authentication** — Secure signup, login, and session management
- 📱 **Responsive Design** — Works on mobile, tablet, and desktop

---

## 🗂️ Project Structure

```
AIFlix-main/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── middleware/auth.js         # JWT protection middleware
│   ├── models/
│   │   ├── user.model.js
│   │   ├── userMovie.model.js     # Watchlist/favorites/completed
│   │   └── note.model.js          # Personal notes
│   ├── routes/
│   │   ├── auth.js                # Signup, login, logout, fetch-user
│   │   ├── userMovies.js          # CRUD user movie list
│   │   └── notes.js               # CRUD notes per movie
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/            # Navbar, Hero, CardList, MovieCard, etc.
│   │   ├── pages/                 # Home, MoviePage, Watchlist, Profile, etc.
│   │   ├── store/                 # Zustand: authStore, movieStore, themeStore
│   │   └── lib/AIModel.js         # Gemini AI integration
│   ├── public/
│   ├── index.html
│   ├── .env.local
│   └── package.json
```

---

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org) v18+
- [npm](https://npmjs.com) v9+
- A MongoDB database (local or [MongoDB Atlas](https://cloud.mongodb.com))
- A [TMDB API](https://developer.themoviedb.org) account (for the Bearer token)
- A [Google Gemini API](https://aistudio.google.com/app/apikey) key

---

##  Local Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd AIFlix-main
```

### 2. Backend Setup

```bash
cd backend
```

Create/update `.env`:
```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_strong_jwt_secret_here
CLIENT_URL=http://localhost:5173
```

Install dependencies and start:
```bash
npm install
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd frontend
```

Create/update `.env.local`:
```env
VITE_GOOGLE_GENAI_API_KEY=your_gemini_api_key
VITE_API_URL=http://localhost:5000/api
VITE_TMDB_TOKEN=your_tmdb_bearer_token
```

Install dependencies and start:
```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/signup` | Register a new user |
| POST | `/api/login` | Login (sets JWT cookie) |
| GET | `/api/fetch-user` | Get current user (protected) |
| POST | `/api/logout` | Clear auth cookie |

### User Movies (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/usermovies` | Get all user movies (`?status=watchlist`) |
| POST | `/api/usermovies` | Add movie to list |
| PUT | `/api/usermovies/:tmdbId` | Update status or rating |
| DELETE | `/api/usermovies/:tmdbId` | Remove from list |

### Notes (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notes/:tmdbId` | Get notes for a movie |
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |

---

## 🔑 API Keys

| Key | Where to get it |
|-----|----------------|
| `MONGO_URI` | [MongoDB Atlas](https://cloud.mongodb.com) |
| `JWT_SECRET` | Any strong random string |
| `VITE_TMDB_TOKEN` | [TMDB API Settings](https://www.themoviedb.org/settings/api) → API Read Access Token |
| `VITE_GOOGLE_GENAI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Zustand, Axios |
| Styling | TailwindCSS v4, Vanilla CSS Variables |
| Backend | Express 5, Node.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs, httpOnly cookies |
| AI | Google Gemini (`@google/genai`) |
| Movies | TMDB API |
| UI Components | Lucide React, React Hot Toast, Swiper |

---

## 📜 License

MIT — feel free to use for personal and educational projects.
