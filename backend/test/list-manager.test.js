import test from 'node:test'
import assert from 'node:assert/strict'
import { AppError, SupabaseListManager } from '../src/ListManager.js'

// A client that fails the test if it is ever used: validation must stop bad input first.
const forbidden = new Proxy({}, { get: () => { throw new Error('database must not be reached') } })
const manager = new SupabaseListManager(forbidden)
const UUID = '123e4567-e89b-42d3-a456-426614174000'

const rejects = (promise, status) =>
  assert.rejects(promise, (err) => err instanceof AppError && err.statusCode === status)

test('empty or whitespace list names are rejected', async () => {
  await rejects(manager.createList(UUID, ''), 400)
  await rejects(manager.createList(UUID, '   '), 400)
  await rejects(manager.renameList(UUID, UUID, ' '), 400)
})

test('over-long names and item text are rejected', async () => {
  await rejects(manager.createList(UUID, 'x'.repeat(101)), 400)
  await rejects(manager.addItem(UUID, UUID, 'x'.repeat(501)), 400)
})

test('empty item text is rejected', async () => {
  await rejects(manager.addItem(UUID, UUID, ''), 400)
  await rejects(manager.editItem(UUID, UUID, UUID, '  '), 400)
})

test('malformed ids are refused before touching the database', async () => {
  await rejects(manager.deleteList(UUID, 'not-a-uuid'), 403)
  await rejects(manager.renameList('bad-owner', UUID, 'ok'), 403)
  await rejects(manager.clearCompleted(UUID, "1' or '1'='1"), 403)
  assert.deepEqual(await manager.getUserLists('nope'), [])
})
