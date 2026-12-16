# To-Do Lists

A to-do list web app with user accounts. Sign up, create lists, add items, tick them off, and see the same data from any browser or device.

- **Live URL:** `https://YOUR-APP.vercel.app`  <!-- fill in before submitting -->
- **Test account:** `demo@todo-demo.app` / `DemoPass123!` (3 lists with a mix of open and done items)

## What is built

**Accounts:** sign up with email and password, log in, log out, session survives page refresh, signed-out visitors are sent to the login page, clear errors for wrong credentials, duplicate accounts and empty fields.

**Lists:** create, rename, delete (with a confirmation step). You only ever see your own lists.

**Items:** add, edit, mark done / not done, delete. Done items are struck through and moved to the bottom. Every list shows how many items are open.

**Data:** everything is stored in a Supabase Postgres database, so it follows you across browsers and devices.

**Stretch goals included:** filter by All / Open / Done, "Clear completed", dark mode (follows the system setting), keyboard use with screen-reader labels, automated tests and CI on every push.

## Stack and hosting

| Part | Tech | Hosted on |
|---|---|---|
| `frontend/` | React 18 + Vite + React Router | Vercel |
| `backend/` | Node + Express API | Render |
| Accounts + database | Supabase Auth + Postgres | Supabase |

## How security works

- Passwords are handled by Supabase Auth (hashed, never stored in plain text and never seen by our code).
- Every API request carries the user's login token. The API verifies it, then talks to the database **as that user**.
- The database has Row Level Security policies (`supabase/schema.sql`), so even a forged request or an edited URL cannot read or change another user's lists or items. The API also checks list ownership itself.
- Only the public Supabase "anon/publishable" key is used. No secret keys are needed. `.env` files are git-ignored.

## Run it locally

You need Node 20 or newer and a free Supabase project.

1. **Supabase setup**
   1. Create a project at supabase.com.
   2. Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it.
   3. Go to **Authentication > Providers > Email** and turn **Confirm email** off (so sign-up logs you straight in).
   4. Go to **Project Settings > API** and copy the Project URL and the anon / publishable key.
2. **Backend**
   ```bash
   cd backend
   cp .env.example .env        # then fill in SUPABASE_URL and SUPABASE_ANON_KEY
   npm install
   npm run dev                 # http://localhost:4000
   ```
3. **Frontend** (new terminal)
   ```bash
   cd frontend
   cp .env.example .env        # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
   npm install
   npm run dev                 # http://localhost:5173
   ```
   Leave `VITE_API_URL` empty locally. Vite forwards `/api` to the backend.
4. **Optional:** create the demo account with sample data: `cd backend && npm run seed`
5. **Tests:** `cd backend && npm test`

## Deploy

1. **Render** (backend): new Web Service, root directory `backend`, build command `npm install`, start command `npm start`. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `FRONTEND_URL` (your Vercel URL, no trailing slash).
2. **Vercel** (frontend): import the repo, root directory `frontend`. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_URL` (your Render URL, no trailing slash).
3. Run `npm run seed` once (with your production Supabase values in `backend/.env`) to create the test account.

## Known issues

- Render's free tier sleeps after inactivity, so the first request after a pause can take about 30 seconds.
- Email confirmation is turned off for easy sign-up. Turn it on in Supabase for a real production launch.
- Password reset by email is not built.
