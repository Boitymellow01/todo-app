// Creates the judges' test account with sample lists:  npm run seed
// Uses only the anon key. Needs "Confirm email" turned off in Supabase.
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { SupabaseListManager, getSupabaseClient } from '../src/ListManager.js'

const email = process.env.DEMO_EMAIL || 'demo@todo-demo.app'
const password = process.env.DEMO_PASSWORD || 'DemoPass123!'

const auth = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
  auth: { persistSession: false }
})

const signUp = await auth.auth.signUp({ email, password })
if (signUp.error && !/already registered/i.test(signUp.error.message)) {
  throw new Error(`Sign-up failed: ${signUp.error.message}`)
}

const { data, error } = await auth.auth.signInWithPassword({ email, password })
if (error) {
  throw new Error(
    `Could not log in as ${email}: ${error.message}\n` +
    'If you just signed up, turn off "Confirm email" in Supabase (Authentication > Providers > Email) and run again.'
  )
}

const userId = data.user.id
const manager = new SupabaseListManager(getSupabaseClient(data.session.access_token))

if ((await manager.getUserLists(userId)).length) {
  console.log(`${email} already has lists. Nothing to do.`)
  process.exit(0)
}

const samples = {
  'Groceries': [['Milk', true], ['Bread', true], ['Tomatoes', false], ['Coffee', false]],
  'Work': [['Send weekly report', true], ['Book team meeting', false], ['Review pull request', false]],
  'Weekend': [['Wash the car', false], ['Call grandma', true]]
}

for (const [name, items] of Object.entries(samples)) {
  const list = await manager.createList(userId, name)
  for (const [text, done] of items) {
    const item = await manager.addItem(userId, list.id, text)
    if (done) await manager.toggleDone(userId, list.id, item.id)
  }
}

console.log(`Done. Log in with  ${email}  /  ${password}`)
