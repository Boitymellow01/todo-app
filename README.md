# To-Do List Web App

## What is built
Sign up, log in, log out, persistent sessions, a protected dashboard.

## Stack and hosting
React + Vite, Supabase Auth, Vercel.

## Run locally
1. Create a Supabase project. Under Authentication, turn off "Confirm email".
2. Copy `.env.example` to `.env` and add the project URL and anon key.
3. `npm install` then `npm run dev`.

## Deploy
Import the repo into Vercel, add the two environment variables, deploy.

## Known issues
Lists and items are not built yet (`src/features/lists`, `src/features/items` are empty).
