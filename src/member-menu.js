// The home page is ready-made HTML; it loads this only when someone is signed in, to give them the same menu as elsewhere
import { supabaseReady, requireSupabase } from './lib/supabase.js'
import { hqName, hqUrl, isAdmin, openHq } from './lib/member.js'

export async function fill() {
  if (!supabaseReady) return
  const db = requireSupabase()
  const { data: { session } } = await db.auth.getSession()
  if (!session) return
  const signin = document.querySelector('.menu .signin-item')
  const add = (label, go) => {
    const el = document.createElement(typeof go === 'string' ? 'a' : 'button')
    if (typeof go === 'string') el.href = go
    else { el.type = 'button'; el.onclick = go }
    el.textContent = label
    signin.before(el)
    return el
  }
  document.documentElement.classList.add('member')
  add('My portfolio', '/portal')
  if (hqUrl) add(hqName, openHq)
  const out = add('Sign out', async () => { await db.auth.signOut(); location.reload() })
  signin.hidden = true
  signin.style.display = 'none'
  if (await isAdmin(session.user.id)) out.before(add('Admin', '/admin'))
}
