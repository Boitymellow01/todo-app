import { supabase } from './supabase'

// Calls the backend with the signed-in user's token
export async function api(path, options = {}) {
  const { data } = await supabase.auth.getSession()
  const res = await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${data.session?.access_token}`,
      ...options.headers
    }
  })
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Request failed')
  return res.status === 204 ? null : res.json()
}
