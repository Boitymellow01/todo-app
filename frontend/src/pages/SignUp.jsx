import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'

export default function SignUp() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) return setError('Enter your email and password.')
    if (password.length < 6) return setError('Use at least 6 characters for your password.')

    setBusy(true)
    const credentials = { email: email.trim(), password }
    const { data, error } = await supabase.auth.signUp(credentials)
    setBusy(false)

    if (error?.message.includes('already registered') || data?.user?.identities?.length === 0) {
      return setError('That email already has an account. Log in instead.')
    }
    if (error) return setError(error.message)
    if (!data.session) setError('Check your email to confirm your account, then log in.')
  }

  return (
    <main className="auth">
      <h1>Create your account</h1>
      <form onSubmit={submit} noValidate>
        <label>Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" autoComplete="new-password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : 'Sign up'}</button>
      </form>
      <p>
        Already have an account?{' '}
        <Link to="/login">Log in</Link>
      </p>
    </main>
  )
}
