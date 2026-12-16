import express from 'express'
import { AppError, SupabaseListManager, getSupabaseClient } from '../../ListManager.js'

const router = express.Router()

// Wraps a handler: builds a manager that talks to Supabase AS THE LOGGED-IN USER
// (so database Row Level Security applies on top of our own owner checks)
// and turns errors into JSON responses.
const handle = (fn) => async (req, res) => {
  try {
    const manager = new SupabaseListManager(getSupabaseClient(req.token))
    await fn(manager, req, res)
   } catch (err) {
    console.error('LIST ERROR:', req.method, req.originalUrl, '| user:', req.user?.id, '| has token:', Boolean(req.token), '|', err.message)
    const known = err instanceof AppError
    res.status(known ? err.statusCode : 500).json({ error: known ? err.message : 'Server error' })
  }
}

// Lists
router.get('/', handle(async (m, req, res) => {
  res.json(await m.getUserLists(req.user.id))
}))

router.post('/', handle(async (m, req, res) => {
  res.status(201).json(await m.createList(req.user.id, req.body?.name))
}))

router.patch('/:listId', handle(async (m, req, res) => {
  await m.renameList(req.user.id, req.params.listId, req.body?.name)
  res.json({ ok: true })
}))

router.delete('/:listId', handle(async (m, req, res) => {
  await m.deleteList(req.user.id, req.params.listId)
  res.json({ ok: true })
}))

// Items
router.post('/:listId/items', handle(async (m, req, res) => {
  res.status(201).json(await m.addItem(req.user.id, req.params.listId, req.body?.text))
}))

router.delete('/:listId/completed', handle(async (m, req, res) => {
  res.json(await m.clearCompleted(req.user.id, req.params.listId))
}))

router.patch('/:listId/items/:itemId', handle(async (m, req, res) => {
  res.json(await m.editItem(req.user.id, req.params.listId, req.params.itemId, req.body?.text))
}))

router.patch('/:listId/items/:itemId/toggle', handle(async (m, req, res) => {
  res.json(await m.toggleDone(req.user.id, req.params.listId, req.params.itemId))
}))

router.delete('/:listId/items/:itemId', handle(async (m, req, res) => {
  await m.deleteItem(req.user.id, req.params.listId, req.params.itemId)
  res.json({ ok: true })
}))

export default router
