import { supabase } from '../supabase'

export default function Dashboard({ user }) {
  async function logOut() {
    sessionStorage.setItem('signedOut', '1') // read by the login page
    const { error } = await supabase.auth.signOut()
    if (error) sessionStorage.removeItem('signedOut')
  }

  return (
    <div className="dashboard">
      <header>
        <strong>To-Do Lists</strong>
        <span>{user.email}</span>
        <button onClick={logOut}>Log out</button>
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
