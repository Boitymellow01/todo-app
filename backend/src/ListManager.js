import { createClient } from '@supabase/supabase-js'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value)
}

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message)
    this.statusCode = statusCode
  }
}

const NAME_MAX = 100
const TEXT_MAX = 500

function clean(value, label, max) {
  const cleaned = (typeof value === 'string' ? value : '').trim()
  if (!cleaned) throw new AppError(`${label} cannot be empty.`, 400)
  if (cleaned.length > max) throw new AppError(`${label} must be ${max} characters or fewer.`, 400)
  return cleaned
}

// With an access token, every query runs as that user, so the database's
// Row Level Security policies apply. Without one it is the anonymous role.
export function getSupabaseClient(accessToken) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env')
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {}
  })
}

export class SupabaseListManager {
  constructor(client = getSupabaseClient()) {
    this.client = client
  }

  async _verifyListOwner(ownerId, listId) {
    if (!isValidUuid(ownerId) || !isValidUuid(listId)) {
      throw new AppError('List not found or access denied.', 403)
    }

    const { data, error } = await this.client
      .from('todo_lists')
      .select('id')
      .eq('id', listId)
      .eq('owner_id', ownerId)
      .limit(1)

    if (error) throw new AppError(error.message, 500)
    if (!data || data.length === 0) {
      throw new AppError('List not found or access denied.', 403)
    }
  }

  // Lists

  async getUserLists(ownerId) {
    if (!isValidUuid(ownerId)) return []

    const { data, error } = await this.client
      .from('todo_lists')
      .select('id, name, todo_items(id, text, done, created_at)')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: true })

    if (error) throw new AppError(error.message, 500)

    return (data || []).map((row) => {
      // Sort by created_at first, then open items before completed items
      const items = [...(row.todo_items || [])]
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        .sort((a, b) => Number(a.done) - Number(b.done))
        .map((i) => ({
          id: i.id,
          text: i.text,
          done: i.done,
        }))

      const openCount = items.filter((i) => !i.done).length

      return {
        id: row.id,
        list_id: row.id,
        owner_id: ownerId,
        name: row.name,
        open_count: openCount,
        total_count: items.length,
        items,
      }
    })
  }

  async createList(ownerId, name) {
    const cleaned = clean(name, 'List name', NAME_MAX)

    if (!isValidUuid(ownerId)) throw new AppError('Not allowed.', 403)

    const { data, error } = await this.client
      .from('todo_lists')
      .insert({ owner_id: ownerId, name: cleaned })
      .select('id, name')
      .single()

    if (error) throw new AppError(error.message, 500)
    return {
      id: data.id,
      list_id: data.id,
      owner_id: ownerId,
      name: data.name,
      open_count: 0,
      total_count: 0,
      items: [],
    }
  }

  async renameList(ownerId, listId, newName) {
    const cleaned = clean(newName, 'List name', NAME_MAX)

    await this._verifyListOwner(ownerId, listId)

    const { error } = await this.client
      .from('todo_lists')
      .update({ name: cleaned })
      .eq('id', listId)
      .eq('owner_id', ownerId)

    if (error) throw new AppError(error.message, 500)
  }

  async deleteList(ownerId, listId) {
    await this._verifyListOwner(ownerId, listId)

    const { error } = await this.client
      .from('todo_lists')
      .delete()
      .eq('id', listId)
      .eq('owner_id', ownerId)

    if (error) throw new AppError(error.message, 500)
  }

  //  Items 

  async addItem(ownerId, listId, text) {
    const cleaned = clean(text, 'Item text', TEXT_MAX)

    await this._verifyListOwner(ownerId, listId)

    const { data, error } = await this.client
      .from('todo_items')
      .insert({ list_id: listId, text: cleaned })
      .select('id, text, done')
      .single()

    if (error) throw new AppError(error.message, 500)
    return { id: data.id, item_id: data.id, text: data.text, done: data.done }
  }

  async editItem(ownerId, listId, itemId, newText) {
    const cleaned = clean(newText, 'Item text', TEXT_MAX)

    await this._verifyListOwner(ownerId, listId)
    if (!isValidUuid(itemId)) {
      throw new AppError('Item not found.', 404)
    }

    const { data, error } = await this.client
      .from('todo_items')
      .update({ text: cleaned })
      .eq('id', itemId)
      .eq('list_id', listId)
      .select('id, text, done')

    if (error) throw new AppError(error.message, 500)
    if (!data || data.length === 0) {
      throw new AppError('Item not found.', 404)
    }
    return { id: data[0].id, item_id: data[0].id, text: data[0].text, done: data[0].done }
  }

  async toggleDone(ownerId, listId, itemId) {
    await this._verifyListOwner(ownerId, listId)
    if (!isValidUuid(itemId)) {
      throw new AppError('Item not found.', 404)
    }

    const { data: existing, error: fetchError } = await this.client
      .from('todo_items')
      .select('done')
      .eq('id', itemId)
      .eq('list_id', listId)
      .limit(1)

    if (fetchError) throw new AppError(fetchError.message, 500)
    if (!existing || existing.length === 0) {
      throw new AppError('Item not found.', 404)
    }

    const newState = !existing[0].done
    const { error: updateError } = await this.client
      .from('todo_items')
      .update({ done: newState })
      .eq('id', itemId)
      .eq('list_id', listId)

    if (updateError) throw new AppError(updateError.message, 500)
    return { id: itemId, item_id: itemId, done: newState }
  }

  async clearCompleted(ownerId, listId) {
    await this._verifyListOwner(ownerId, listId)

    const { data, error } = await this.client
      .from('todo_items')
      .delete()
      .eq('list_id', listId)
      .eq('done', true)
      .select('id')

    if (error) throw new AppError(error.message, 500)
    return { removed: data?.length ?? 0 }
  }

  async deleteItem(ownerId, listId, itemId) {
    await this._verifyListOwner(ownerId, listId)
    if (!isValidUuid(itemId)) {
      throw new AppError('Item not found.', 404)
    }

    const { data, error } = await this.client
      .from('todo_items')
      .delete()
      .eq('id', itemId)
      .eq('list_id', listId)
      .select('id')

    if (error) throw new AppError(error.message, 500)
    if (!data || data.length === 0) {
      throw new AppError('Item not found.', 404)
    }
  }
}