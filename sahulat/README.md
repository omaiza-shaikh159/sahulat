# Sahulat – Home & Health Services Platform (MERN, no Firebase)

Two separate projects, deployed separately on Vercel:

- `backend/`  – Node + Express + MongoDB Atlas (own login system with bcrypt + JWT)
- `frontend/` – React (Vite) + Framer Motion

## How security works
1. Passwords are hashed with **bcrypt**. Login returns a signed **JWT** (`JWT_SECRET`), which the frontend sends as `Authorization: Bearer <token>`.
2. On every request the backend verifies the token and loads the user from MongoDB. **Role and status come from MongoDB, never from the client.** A suspended user is blocked immediately.
3. `requireRole(...)` guards each route group (customer / provider / admin).
4. Ownership is enforced inside the database query itself (e.g. `{ _id, customer: req.user._id }`), so nobody can touch someone else's booking.
5. Prices are copied from the Service on the server, input is validated with zod, providers need admin approval, job acceptance is atomic.
6. Admin accounts cannot be self-registered. Promote one with `npm run make-admin -- you@email.com`.
7. Helmet, CORS allow-list, request size limit, global rate limit and a stricter limit on login/register.

## Real-time updates
Vercel serverless does not support WebSockets, so the backend stores notifications in MongoDB and the frontend polls
`GET /api/notifications` every 5 seconds (providers also refresh their job list every 6 seconds). Users only ever receive their own notifications.

## Run locally
```bash
cd backend && cp .env.example .env   # fill MONGO_URI and JWT_SECRET
npm install && npm run seed && npm run dev

cd frontend && cp .env.example .env
npm install && npm run dev
```
Register an account in the app, then run `npm run make-admin -- that@email.com` in `backend/` to make it an admin.

## Deploy on Vercel (two projects)
**Backend:** New Project > Root Directory `backend` > env vars `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGINS` (your frontend URL).
**Frontend:** New Project > Root Directory `frontend` > Framework Vite > env var `VITE_API_URL=https://<your-backend>.vercel.app/api`.
Redeploy the backend once you know the frontend URL. In MongoDB Atlas > Network Access allow `0.0.0.0/0` (Vercel IPs change).
