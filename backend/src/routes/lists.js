import express from 'express'
import { AppError, SupabaseListManager } from '../listsManager.js'

const router = express.Router()
const manager = new SupabaseListManager()

const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res)
  } catch (err) {
    const status = err instanceof AppError ? err.statusCode : 500
    res.status(status).json({ error: err.message || 'Server error' })
  }
}

// Lists
router.get(
  '/',
  handle(async (req, res) => {
    const lists = await manager.getUserLists(req.user.id)
    res.json(lists)
  })
)

router.post(
  '/',
  handle(async (req, res) => {
    const created = await manager.createList(req.user.id, req.body.name)
    res.status(201).json(created)
  })
)

router.patch(
  '/:listId',
  handle(async (req, res) => {
    await manager.renameList(req.user.id, req.params.listId, req.body.name)
    res.json({ ok: true })
  })
)

router.delete(
  '/:listId',
  handle(async (req, res) => {
    await manager.deleteList(req.user.id, req.params.listId)
    res.json({ ok: true })
  })
)

// Items
router.post(
  '/:listId/items',
  handle(async (req, res) => {
    const item = await manager.addItem(
      req.user.id,
      req.params.listId,
      req.body.text
    )
    res.status(201).json(item)
  })
)

router.patch(
  '/:listId/items/:itemId',
  handle(async (req, res) => {
    const item = await manager.editItem(
      req.user.id,
      req.params.listId,
      req.params.itemId,
      req.body.text
    )
    res.json(item)
  })
)

router.patch(
  '/:listId/items/:itemId/toggle',
  handle(async (req, res) => {
    const result = await manager.toggleDone(
      req.user.id,
      req.params.listId,
      req.params.itemId
    )
    res.json(result)
  })
)

router.delete(
  '/:listId/items/:itemId',
  handle(async (req, res) => {
    await manager.deleteItem(req.user.id, req.params.listId, req.params.itemId)
    res.json({ ok: true })
  })
)

export default router