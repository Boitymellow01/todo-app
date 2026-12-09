import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [signedOut] = useState(() => sessionStorage.getItem('signedOut'))

  useEffect(() => sessionStorage.removeItem('signedOut'), [])

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) return setError('Enter your email and password.')

    setBusy(true)
    const credentials = { email: email.trim(), password }
    const { error } = await supabase.auth.signInWithPassword(credentials)
    setBusy(false)

    if (error) {
      setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)
    }
  }

  return (
    <main className="auth">
      <h1>Log in</h1>
      {signedOut && !error && <p role="status" style={{ color: '#17693a' }}>You have signed out.</p>}
      <form onSubmit={submit} noValidate>
        <label>Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : 'Log in'}</button>
      </form>
      <p>
        New here?{' '}
        <Link to="/signup">Sign up</Link>
      </p>
    </main>
  )
}
