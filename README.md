# UNVEIL — Let Your Talent Be Seen
*"Every Talent Has a Story. It's Time to Unveil Yours."*

A full-stack MERN talent-discovery platform built by four engineering students:
- **Chaturthi H V** (Team Leader): Competitions, scoring, judge rubrics, winners, achievements, reports, moderation, admin panel & audit logs.
- **Drishti Hegde**: React + Tailwind setup, layouts & routing, User model, JWT/bcrypt auth, Home, Creator profiles & portfolio, Dashboard, follow/unfollow, dark mode & curtain-spotlight animation.
- **Disha G**: Entry model, categories & tags, Cloudinary/Multer uploads, search/filtering, New Talent & Hidden Gems discovery, Explore, Upload & Entry detail pages.
- **Anagha Bhat**: Vote model & anti-abuse/unique constraints, comments & feedback chips, Trending & Top rankings, `node-cron` snapshots, Socket.io live updates & Leaderboard UI.

## Folder Structure
- `server/`: Express REST API, Socket.io server, Mongoose models, auth/role/upload/rate-limit middleware, `node-cron` ranking jobs, seed script, and Jest/Supertest API tests.
- `client/`: React + Vite + Tailwind CSS + Framer Motion frontend with curtain-and-spotlight landing experience, creator dashboard, explore, competitions, leaderboards, and admin moderation panel.
- `docs/`: API and ranking documentation.

## Setup & Run Commands
```bash
# 1. Install dependencies
cd server && npm install
cd ../client && npm install

# 2. Configure environment variables
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Seed sample users, entries, and competitions
cd server && npm run seed

# 4. Run backend & frontend
cd server && npm run dev
cd client && npm run dev

# 5. Run tests
cd server && npm test
```

## Required Environment Variables
### Backend (`server/.env`)
- `PORT` (default `5000`)
- `MONGO_URI` (MongoDB Atlas connection string)
- `JWT_SECRET` (strong secret key)
- `JWT_EXPIRES_IN` (e.g. `7d`)
- `CLIENT_URL` (e.g. `http://localhost:5173`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### Frontend (`client/.env`)
- `VITE_API_URL` (e.g. `http://localhost:5000/api`)
- `VITE_SOCKET_URL` (e.g. `http://localhost:5000`)

## Creating the First Admin Account Securely
1. Register a standard user via `POST /api/auth/register` or set `role: "admin"` directly in MongoDB Atlas / via `server/utils/seed.js` (never expose public admin signup in frontend forms).
2. Promote existing users only through authenticated admin endpoints (`PATCH /api/admin/users/:id/role`) recorded in `AuditLog`.
