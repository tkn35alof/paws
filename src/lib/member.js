import { requireSupabase } from './supabase.js'

const ADMIN = ['can_manage_members', 'can_invite', 'can_edit_testimonials', 'can_edit_projects', 'can_edit_site_content', 'can_edit_logos', 'can_edit_features']

export async function isAdmin(id) {
  const { data: me } = await requireSupabase().from('members').select('is_owner, permissions').eq('id', id).single()
  return !!me && (!!me.is_owner || ADMIN.some((p) => me.permissions?.[p]))
}

// Team members open their own JobOps with this portfolio sign-in: the session goes over in the address
// fragment (never sent to any server log), and JobOps then asks for its own passcode.
export const hqUrl = (import.meta.env.VITE_JOBOPS_URL || '').replace(/\/$/, '')
export const hqName = import.meta.env.VITE_JOBOPS_NAME || 'PAWS HQ'
export async function openHq() {
  const { data: { session } } = await requireSupabase().auth.getSession()
  window.location.href = session ? `${hqUrl}/login#at=${encodeURIComponent(session.access_token)}` : `${hqUrl}/login`
}
