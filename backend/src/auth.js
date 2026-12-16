import { getSupabaseClient } from './ListManager.js'

let authClient
const client = () => (authClient ??= getSupabaseClient())

// Rejects requests without a valid login token.
// On success it sets req.user and req.token (the user's own access token,
// which the list routes pass to Supabase so Row Level Security applies).
export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization ?? ''
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
    if (!token) return res.status(401).json({ error: 'Log in first.' })

    const { data, error } = await client().auth.getUser(token)
    if (error || !data?.user) {
      return res.status(401).json({ error: 'Your session has expired. Log in again.' })
    }
    req.user = data.user
    req.token = token
    next()
  } catch (err) {
    console.error('Auth check failed:', err)
    res.status(500).json({ error: 'Could not verify your login. Try again.' })
  }
}
