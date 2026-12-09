import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './supabase'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import './styles.css'

function App() {
  const [session, setSession] = useState(undefined) // undefined = still checking

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <p className="loading">Loading…</p>

  const guest = (el) => (session ? <Navigate to="/" replace /> : el)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={guest(<AuthPage key="login" mode="login" />)} />
        <Route path="/signup" element={guest(<AuthPage key="signup" mode="signup" />)} />
        <Route path="/" element={session ? <Dashboard user={session.user} /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(<App />)
