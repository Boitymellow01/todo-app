import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'

export default function AuthPage({ mode }) {
  const signup = mode === 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) return setError('Enter your email and password.')
    if (signup && password.length < 6) return setError('Use at least 6 characters for your password.')

    setBusy(true)
    const credentials = { email: email.trim(), password }
    const { data, error } = signup
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials)
    setBusy(false)

    const duplicate = signup && (error?.message.includes('already registered') || data?.user?.identities?.length === 0)
    if (duplicate) return setError('That email already has an account. Log in instead.')
    if (error) {
      return setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)
    }
    if (signup && !data.session) setError('Check your email to confirm your account, then log in.')
  }

  return (
    <main className="auth">
      <h1>{signup ? 'Create your account' : 'Log in'}</h1>
      <form onSubmit={submit} noValidate>
        <label>Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" autoComplete={signup ? 'new-password' : 'current-password'}
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
      </form>
      <p>
        {signup ? 'Already have an account? ' : 'New here? '}
        <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Sign up'}</Link>
      </p>
    </main>
  )
}
