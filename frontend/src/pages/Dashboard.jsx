import { supabase } from '../supabase'

export default function Dashboard({ user }) {
  return (
    <div className="dashboard">
      <header>
        <strong>To-Do Lists</strong>
        <span>{user.email}</span>
        <button onClick={() => supabase.auth.signOut()}>Log out</button>
      </header>
      <div className="panes">
        {/* Lists go here: src/features/lists */}
        <aside aria-label="Lists" />
        {/* Items go here: src/features/items */}
        <main aria-label="Items" />
      </div>
    </div>
  )
}
