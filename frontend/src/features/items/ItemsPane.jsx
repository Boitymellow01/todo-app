import { useEffect, useState } from 'react'

const isItemDone = (item) => Boolean(item.is_done ?? item.done)
const FILTERS = [['all', 'All'], ['open', 'Open'], ['done', 'Done']]

export default function ItemsPane({ list, onAdd, onEdit, onToggle, onDelete, onClearCompleted }) {
  const [newText, setNewText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    setEditingId(null)
    setNewText('')
    setFilter('all')
  }, [list?.id])

  if (!list) {
    return (
      <div className="pane-content">
        <p className="muted">Select a list on the left, or create a new one, to see its items.</p>
      </div>
    )
  }

  const rawItems = list.items ?? list.todo_items ?? []
  // Open items first, done items at the bottom
  const sorted = [...rawItems].sort((a, b) => Number(isItemDone(a)) - Number(isItemDone(b)))
  const openCount = sorted.filter((i) => !isItemDone(i)).length
  const doneCount = sorted.length - openCount
  const visible = sorted.filter((i) =>
    filter === 'all' ? true : filter === 'open' ? !isItemDone(i) : isItemDone(i)
  )

  async function handleAdd(e) {
    e.preventDefault()
    const trimmed = newText.trim()
    if (!trimmed) return
    if (await onAdd(list.id, trimmed)) setNewText('')
  }

  function startEdit(item) {
    setEditingId(item.id)
    setEditingText(item.text ?? '')
  }

  async function submitEdit(e, itemId) {
    e.preventDefault()
    const trimmed = editingText.trim()
    if (!trimmed) return
    if (await onEdit(list.id, itemId, trimmed)) setEditingId(null)
  }

  function handleClear() {
    if (window.confirm(`Remove ${doneCount} completed ${doneCount === 1 ? 'item' : 'items'} from "${list.name}"?`)) {
      onClearCompleted(list.id)
    }
  }

  return (
    <div className="pane-content">
      <div className="pane-header">
        <h2>{list.name}</h2>
        <span className="muted" aria-live="polite">
          {openCount} open · {sorted.length} total
        </span>
      </div>

      <form className="inline-form" onSubmit={handleAdd}>
        <input
          type="text"
          aria-label="New item"
          placeholder="Add a to-do item…"
          maxLength={500}
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
        />
        <button type="submit">Add item</button>
      </form>

      {sorted.length > 0 && (
        <div className="toolbar">
          <div className="filters" role="group" aria-label="Filter items">
            {FILTERS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`chip ${filter === value ? 'active' : ''}`}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
          {doneCount > 0 && (
            <button type="button" className="chip" onClick={handleClear}>
              Clear completed ({doneCount})
            </button>
          )}
        </div>
      )}

      {sorted.length === 0 ? (
        <p className="muted">No items in this list yet. Add your first one above.</p>
      ) : visible.length === 0 ? (
        <p className="muted">No {filter} items.</p>
      ) : (
        <ul className="item-list">
          {visible.map((item) => {
            const done = isItemDone(item)
            return (
              <li key={item.id} className={`item-row ${done ? 'done' : ''}`}>
                {editingId === item.id ? (
                  <form className="inline-form" onSubmit={(e) => submitEdit(e, item.id)}>
                    <input
                      type="text"
                      aria-label="Edit item text"
                      maxLength={500}
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      autoFocus
                    />
                    <button type="submit">Save</button>
                    <button type="button" className="secondary" onClick={() => setEditingId(null)}>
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
                      {done && <span className="visually-hidden"> (done)</span>}
                    </label>
                    <div className="row-actions">
                      <button type="button" className="secondary" aria-label={`Edit "${item.text}"`} onClick={() => startEdit(item)}>
                        Edit
                      </button>
                      <button type="button" className="danger" aria-label={`Delete "${item.text}"`} onClick={() => onDelete(list.id, item.id)}>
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
