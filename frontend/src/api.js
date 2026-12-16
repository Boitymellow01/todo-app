import { supabase } from './supabase'

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Calls the backend with the signed-in user's token
export async function api(path, options = {}) {
  const { data } = await supabase.auth.getSession()
  let res
  try {
    res = await fetch(`${BASE}/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${data.session?.access_token}`,
        ...options.headers
      }
    })
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.')
  }

  if (res.status === 401) {
    // Session expired or invalid: sign out so the app sends the user to the login page
    await supabase.auth.signOut()
    throw new Error('Your session has expired. Log in again.')
  }
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Request failed')
  return res.status === 204 ? null : res.json()
}
