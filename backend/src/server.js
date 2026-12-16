import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { requireAuth } from './auth.js'
import listsRoutes from './routes/lists/lists.js'

const missing = ['SUPABASE_URL', 'SUPABASE_ANON_KEY'].filter((k) => !process.env[k])
if (missing.length) {
  console.error(`Missing ${missing.join(', ')}. Copy backend/.env.example to backend/.env and fill it in.`)
  process.exit(1)
}

const app = express()
const origins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((s) => s.trim())

app.disable('x-powered-by')
app.use(cors({ origin: origins }))
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.get('/api/me', requireAuth, (req, res) => res.json({ id: req.user.id, email: req.user.email }))
app.use('/api/lists', requireAuth, listsRoutes)

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }))

// Bad JSON and any other uncaught error come back as JSON, never an HTML page
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.status ?? err.statusCode ?? 500
  if (status >= 500) console.error(err)
  res.status(status).json({ error: status === 400 ? 'Invalid request.' : 'Server error.' })
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`API running on port ${port}`))
