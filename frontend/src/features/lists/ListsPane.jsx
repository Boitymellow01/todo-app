import { useState } from 'react'

function getOpenCount(list) {
  if (typeof list.open_count === 'number') return list.open_count
  if (typeof list.openCount === 'number') return list.openCount
  const items = list.items ?? list.todo_items ?? []
  return items.filter((item) => !(item.is_done ?? item.done)).length
}

export default function ListsPane({ lists, selectedId, onSelect, onCreate, onRename, onDelete }) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')

  async function handleCreate(e) {
    e.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    if (await onCreate(trimmed)) setNewName('')
  }

  function startRename(list) {
    setEditingId(list.id)
    setEditingName(list.name)
  }

  async function submitRename(e, listId) {
    e.preventDefault()
    const trimmed = editingName.trim()
    if (!trimmed) return
    if (await onRename(listId, trimmed)) setEditingId(null)
  }

  async function handleDelete(list) {
    if (!window.confirm(`Delete "${list.name}" and all its items? This cannot be undone.`)) return
    await onDelete(list.id)
  }

  return (
    <div className="pane-content">
      <h2>My lists</h2>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          type="text"
          aria-label="New list name"
          placeholder="New list name…"
          maxLength={100}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {lists.length === 0 ? (
        <p className="muted">No lists yet. Name your first list above to get started.</p>
      ) : (
        <ul className="list-nav">
          {lists.map((list) => {
            const isSelected = list.id === selectedId
            return (
              <li key={list.id} className={`list-row ${isSelected ? 'selected' : ''}`}>
                {editingId === list.id ? (
                  <form className="inline-form" onSubmit={(e) => submitRename(e, list.id)}>
                    <input
                      type="text"
                      aria-label="List name"
                      maxLength={100}
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      autoFocus
                    />
                    <button type="submit">Save</button>
                    <button type="button" className="secondary" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      className="list-select"
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => onSelect(list.id)}
                    >
                      <span className="list-name">{list.name}</span>
                      <span className="badge" title="Open items" aria-label={`${getOpenCount(list)} open items`}>
                        {getOpenCount(list)}
                      </span>
                    </button>
                    <div className="row-actions">
                      <button type="button" className="secondary" aria-label={`Rename ${list.name}`} onClick={() => startRename(list)}>
                        Rename
                      </button>
                      <button type="button" className="danger" aria-label={`Delete ${list.name}`} onClick={() => handleDelete(list)}>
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
