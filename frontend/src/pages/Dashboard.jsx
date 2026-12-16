import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { api } from '../api'
import ListsPane from '../features/lists/ListsPane'
import ItemsPane from '../features/items/ItemsPane'

export default function Dashboard({ user }) {
  const [lists, setLists] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadLists(preferredId) {
    try {
      setError('')
      const data = await api('/lists')
      const nextLists = Array.isArray(data) ? data : (data?.lists ?? [])
      setLists(nextLists)

      setSelectedId((prev) => {
        const target = preferredId ?? prev
        if (target && nextLists.some((l) => l.id === target)) return target
        return nextLists[0]?.id ?? null
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLists()
  }, [])

  // Runs an API call, then reloads. Returns true on success so forms only clear when it worked.
  async function runAction(fn, preferredId) {
    try {
      setError('')
      const result = await fn()
      await loadLists(preferredId ?? result?.id)
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function logOut() {
    sessionStorage.setItem('signedOut', '1') // read by the login page
    const { error } = await supabase.auth.signOut()
    if (error) sessionStorage.removeItem('signedOut')
  }

  const selectedList = lists.find((l) => l.id === selectedId) ?? null

  return (
    <div className="dashboard">
      <header>
        <strong>To-Do Lists</strong>
        <span title="Signed in as">{user.email}</span>
        <button type="button" onClick={logOut}>Log out</button>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button type="button" aria-label="Dismiss error" onClick={() => setError('')}>✕</button>
        </div>
      )}

      <div className="panes">
        <aside aria-label="Lists">
          {loading ? (
            <p className="muted">Loading lists…</p>
          ) : (
            <ListsPane
              lists={lists}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onCreate={(name) =>
                runAction(() => api('/lists', { method: 'POST', body: JSON.stringify({ name }) }))
              }
              onRename={(listId, name) =>
                runAction(
                  () => api(`/lists/${listId}`, { method: 'PATCH', body: JSON.stringify({ name }) }),
                  listId
                )
              }
              onDelete={(listId) =>
                runAction(() => api(`/lists/${listId}`, { method: 'DELETE' }))
              }
            />
          )}
        </aside>

        <main aria-label="Items">
          <ItemsPane
            list={selectedList}
            onAdd={(listId, text) =>
              runAction(
                () =>
                  api(`/lists/${listId}/items`, {
                    method: 'POST',
                    body: JSON.stringify({ text })
                  }),
                listId
              )
            }
            onEdit={(listId, itemId, text) =>
              runAction(
                () =>
                  api(`/lists/${listId}/items/${itemId}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ text })
                  }),
                listId
              )
            }
            onToggle={(listId, itemId) =>
              runAction(
                () => api(`/lists/${listId}/items/${itemId}/toggle`, { method: 'PATCH' }),
                listId
              )
            }
            onDelete={(listId, itemId) =>
              runAction(
                () => api(`/lists/${listId}/items/${itemId}`, { method: 'DELETE' }),
                listId
              )
            }
            onClearCompleted={(listId) =>
              runAction(() => api(`/lists/${listId}/completed`, { method: 'DELETE' }), listId)
            }
          />
        </main>
      </div>
    </div>
  )
}