// Changes a member hasn't published yet. Kept in their account (SQL 025), so
// they are there on any device; until that table exists, in this browser.
import { requireSupabase } from '../lib/supabase.js'

const noTable = (e) => e && /PGRST205|42P01/.test(e.code || '')
const spot = (member) => `paws-draft:${member.id}`
let here = false

export async function loadDraft(member) {
  const { data, error } = await requireSupabase().from('portfolio_drafts').select('pages').eq('member_id', member.id).maybeSingle()
  if (error && !noTable(error)) throw error
  here = !!error
  const local = JSON.parse(localStorage.getItem(spot(member)) || 'null')
  return data?.pages || local || {}
}

export async function saveDraft(member, pages) {
  const empty = !Object.keys(pages).length
  if (here) return empty ? localStorage.removeItem(spot(member)) : localStorage.setItem(spot(member), JSON.stringify(pages))
  const table = requireSupabase().from('portfolio_drafts')
  const { error } = empty ? await table.delete().eq('member_id', member.id)
    : await table.upsert({ member_id: member.id, pages, updated_at: new Date().toISOString() })
  if (error) throw error
  localStorage.removeItem(spot(member))
}
