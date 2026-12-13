import { useEffect, useState } from "react";
import { api } from "./api";
import ListCard from "./ListCard";
import ConfirmDialog from "./ConfirmDialog";
import "./dashboard.css";

export default function Dashboard() {
  const [lists, setLists] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [createError, setCreateError] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    api.getLists()
      .then((data) => { setLists(data); setStatus("ready"); })
      .catch((e) => { setError(e.message); setStatus("error"); });
  }, []);

  const patchList = (id, fn) =>
    setLists((prev) => prev.map((l) => (l.id === id ? fn(l) : l)));

  // Each action calls the server first, then updates the screen with what
  // the server confirmed. If the request fails, the error shows and nothing changes.
  const actions = {
    async renameList(id, name) {
      const updated = await api.renameList(id, name);
      patchList(id, (l) => ({ ...l, name: updated.name }));
    },
    async addItem(listId, text) {
      const item = await api.addItem(listId, text);
      patchList(listId, (l) => ({ ...l, items: [...l.items, item] }));
    },
    async editItem(listId, id, text) {
      const item = await api.editItem(id, text);
      patchList(listId, (l) => ({ ...l, items: l.items.map((i) => (i.id === id ? item : i)) }));
    },
    async setDone(listId, id, done) {
      const item = await api.setDone(id, done);
      patchList(listId, (l) => ({ ...l, items: l.items.map((i) => (i.id === id ? item : i)) }));
    },
    async deleteItem(listId, id) {
      await api.deleteItem(id);
      patchList(listId, (l) => ({ ...l, items: l.items.filter((i) => i.id !== id) }));
    },
  };

  async function createList(e) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return setCreateError("List name cannot be empty.");
    try {
      const list = await api.createList(name);
      setLists((prev) => [...prev, { ...list, items: list.items ?? [] }]);
      setNewName("");
      setCreateError("");
    } catch (err) {
      setCreateError(err.message);
    }
  }

  async function confirmDelete() {
    const list = pendingDelete;
    try {
      await api.deleteList(list.id);
      setLists((prev) => prev.filter((l) => l.id !== list.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingDelete(null);
    }
  }

  return (
    <main className="dashboard">
      <h1>Your lists</h1>

      <form onSubmit={createList} className="new-list">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Name a new list, e.g. Groceries"
          aria-label="New list name"
        />
        <button className="btn btn-primary" type="submit">Create list</button>
        {createError && <p className="field-error" role="alert">{createError}</p>}
      </form>

      {status === "loading" && <p className="empty">Loading your lists…</p>}
      {status === "error" && <p className="field-error" role="alert">{error}</p>}
      {status === "ready" && error && <p className="field-error" role="alert">{error}</p>}
      {status === "ready" && lists.length === 0 && (
        <p className="empty">You have no lists yet. Create your first one above.</p>
      )}

      <div className="lists">
        {lists.map((list) => (
          <ListCard key={list.id} list={list} actions={actions} onAskDelete={setPendingDelete} />
        ))}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title={`Delete "${pendingDelete.name}"?`}
          message={`This also deletes its ${pendingDelete.items.length} item(s). You can't undo this.`}
          confirmLabel="Delete list"
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </main>
  );
}