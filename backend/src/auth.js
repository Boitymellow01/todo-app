import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY)

// Rejects requests without a valid login token
export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Log in first.' })
  const { data, error } = await supabase.auth.getUser(token)
  if (error) return res.status(401).json({ error: 'Your session has expired. Log in again.' })
  req.user = data.user
  next()
}
