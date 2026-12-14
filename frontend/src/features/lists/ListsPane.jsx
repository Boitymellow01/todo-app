import { useState } from 'react'

function getOpenCount(list) {
  if (typeof list.open_count === 'number') return list.open_count
  if (typeof list.openCount === 'number') return list.openCount
  const items = list.items ?? list.todo_items ?? []
  return items.filter((item) => !(item.is_done ?? item.done)).length
}

export default function ListsPane({
  lists,
  selectedId,
  onSelect,
  onCreate,
  onRename,
  onDelete
}) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')

  async function handleCreate(e) {
    e.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    await onCreate(trimmed)
    setNewName('')
  }

  function startRename(e, list) {
    e.stopPropagation()
    setEditingId(list.id)
    setEditingName(list.name)
  }

  async function submitRename(e, listId) {
    e.preventDefault()
    const trimmed = editingName.trim()
    if (!trimmed) return
    await onRename(listId, trimmed)
    setEditingId(null)
  }

  async function handleDelete(e, list) {
    e.stopPropagation()
    if (!window.confirm(`Delete "${list.name}" and all its items?`)) return
    await onDelete(list.id)
  }

  return (
    <div className="pane-content">
      <h2>My Lists</h2>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="New list name..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {lists.length === 0 ? (
        <p className="muted">No lists yet. Create one above.</p>
      ) : (
        <ul className="list-nav">
          {lists.map((list) => {
            const isSelected = list.id === selectedId
            const openCount = getOpenCount(list)

            return (
              <li
                key={list.id}
                className={`list-row ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelect(list.id)}
              >
                {editingId === list.id ? (
                  <form
                    className="inline-form"
                    onSubmit={(e) => submitRename(e, list.id)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      autoFocus
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="list-name">
                      {list.name}
                      <span className="badge" title="Open items">
                        {openCount}
                      </span>
                    </span>
                    <div className="row-actions">
                      <button type="button" onClick={(e) => startRename(e, list)}>
                        Rename
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={(e) => handleDelete(e, list)}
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