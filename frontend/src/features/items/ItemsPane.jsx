import { useEffect, useState } from 'react'

const isItemDone = (item) => Boolean(item.is_done ?? item.done)

export default function ItemsPane({ list, onAdd, onEdit, onToggle, onDelete }) {
  const [newText, setNewText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')

  useEffect(() => {
    setEditingId(null)
    setNewText('')
  }, [list?.id])

  if (!list) {
    return (
      <div className="pane-content">
        <p className="muted">Select a list on the left—or create a new one—to view its items.</p>
      </div>
    )
  }

  const rawItems = list.items ?? list.todo_items ?? []
  const sortedItems = [...rawItems].sort((a, b) => Number(isItemDone(a)) - Number(isItemDone(b)))
  const openCount = sortedItems.filter((item) => !isItemDone(item)).length

  async function handleAdd(e) {
    e.preventDefault()
    const trimmed = newText.trim()
    if (!trimmed) return
    await onAdd(list.id, trimmed)
    setNewText('')
  }

  function startEdit(item) {
    setEditingId(item.id)
    setEditingText(item.text ?? '')
  }

  async function submitEdit(e, itemId) {
    e.preventDefault()
    const trimmed = editingText.trim()
    if (!trimmed) return
    await onEdit(list.id, itemId, trimmed)
    setEditingId(null)
  }

  return (
    <div className="pane-content">
      <div className="pane-header">
        <h2>{list.name}</h2>
        <span className="muted">
          {openCount} open / {sortedItems.length} total
        </span>
      </div>

      <form className="inline-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Add a to-do item..."
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
        />
        <button type="submit">Add Item</button>
      </form>

      {sortedItems.length === 0 ? (
        <p className="muted">No items in this list yet.</p>
      ) : (
        <ul className="item-list">
          {sortedItems.map((item) => {
            const done = isItemDone(item)

            return (
              <li key={item.id} className={`item-row ${done ? 'done' : ''}`}>
                {editingId === item.id ? (
                  <form className="inline-form" onSubmit={(e) => submitEdit(e, item.id)}>
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      autoFocus
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <label className="item-label">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => onToggle(list.id, item.id)}
                      />
                      <span className="item-text">{item.text}</span>
                    </label>
                    <div className="row-actions">
                      <button type="button" onClick={() => startEdit(item)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => onDelete(list.id, item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}