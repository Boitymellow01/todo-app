# To-Do List Web App

## What is built
Sign up, log in, log out, persistent sessions, a protected dashboard, and an API with login checks.

## Stack and hosting
- `frontend/`: React + Vite (Vercel)
- `backend/`: Node + Express (Render)
- Accounts: Supabase Auth

## Run locally
1. Create a Supabase project. Under Authentication, turn off "Confirm email".
2. In both `frontend/` and `backend/`, copy `.env.example` to `.env` and add the project URL and anon key. Leave `VITE_API_URL` empty locally.
3. In one terminal: `cd backend && npm install && npm run dev`
4. In another: `cd frontend && npm install && npm run dev`

## Deploy
1. Render: new Web Service, root directory `backend`, build `npm install`, start `npm start`. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
2. Vercel: import the repo, root directory `frontend`. Add the three `VITE_` variables, with `VITE_API_URL` set to the Render URL (no trailing slash).
3. On Render, set `FRONTEND_URL` to the Vercel URL (no trailing slash).

## Known issues
Lists and items are not built yet (`frontend/src/features`, `backend/src/routes`).
