import { requireSupabase } from './supabase.js'

// Team members open their own JobOps with this portfolio sign-in: the session goes over in the address
// fragment (never sent to any server log), and JobOps then asks for its own passcode.
export const hqUrl = (import.meta.env.VITE_JOBOPS_URL || '').replace(/\/$/, '')
export const hqName = import.meta.env.VITE_JOBOPS_NAME || 'PAWS HQ'
export async function openHq() {
  const { data: { session } } = await requireSupabase().auth.getSession()
  window.location.href = session ? `${hqUrl}/login#at=${encodeURIComponent(session.access_token)}` : `${hqUrl}/login`
}
