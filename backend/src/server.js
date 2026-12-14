import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const { requireAuth } = await import('./auth.js') 
const { default: listsRoutes } = await import('./routes/lists.js')

const app = express()
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.get('/api/me', requireAuth, (req, res) => res.json({ id: req.user.id, email: req.user.email }))
 app.use('/api/lists', requireAuth, listsRoutes)

app.listen(process.env.PORT || 4000, () => console.log('API running'))