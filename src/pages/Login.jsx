import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Page } from '../components/Page.jsx'

export default function Login() {
  const [search] = useSearchParams()
  const inviteCode = search.get('invite') || ''

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [mode, setMode] = useState(inviteCode ? 'signup' : 'password')
  const [msg, setMsg] = useState(inviteCode ? `You've been invited! Create your account to join PAWS.` : '')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (inviteCode) {
      setMode('signup')
      // Pre-fill email from the invite record (so the invitee just sets a password)
      ;(async () => {
        if (!supabaseReady) return
        const db = requireSupabase()
        const { data: inv } = await db.from('invites').select('email, redeemed_at').eq('code', inviteCode).single()
        if (inv?.email) setEmail(inv.email)
        if (inv?.redeemed_at) { setMsg('This invite has already been used.'); setMode('password') }
      })()
    }
  }, [inviteCode])

  async function signInPassword(e) {
    e.preventDefault()
    if (!supabaseReady) { setMsg('Supabase not configured.'); return }
    setBusy(true); setMsg('Signing in…')
    const db = requireSupabase()
    const { error } = await db.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) { setMsg(error.message); return }
    window.location.href = '/portal'
  }

  async function sendMagicLink(e) {
    e.preventDefault()
    if (!supabaseReady) { setMsg('Supabase not configured.'); return }
    setBusy(true); setMsg('Sending…')
    const db = requireSupabase()
    const { error } = await db.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin + '/portal' }
    })
    setBusy(false)
    if (error) setMsg(error.message)
    else setMsg('Check your email for the magic link.')
  }

  async function signUp(e) {
    e.preventDefault()
    if (!supabaseReady) { setMsg('Supabase not configured.'); return }
    if (!inviteCode) { setMsg('Missing invite code.'); return }
    setBusy(true); setMsg('Creating your account…')
    const db = requireSupabase()

    // 1) Verify the invite exists, is unclaimed, and (if email-bound) matches.
    const { data: inv, error: invErr } = await db.from('invites')
      .select('id, redeemed_at, email').eq('code', inviteCode).single()
    if (invErr || !inv) { setBusy(false); setMsg('Invalid or revoked invite code.'); return }
    if (inv.redeemed_at) { setBusy(false); setMsg('This invite has already been used.'); return }
    if (inv.email && inv.email.toLowerCase() !== email.toLowerCase()) {
      setBusy(false); setMsg(`This invite is for ${inv.email}, not ${email}.`); return
    }

    // 2) Create the auth user.
    const { data: signUpData, error: signUpErr } = await db.auth.signUp({
      email, password,
      options: { emailRedirectTo: window.location.origin + '/portal' }
    })
    if (signUpErr || !signUpData?.user) {
      setBusy(false)
      setMsg(signUpErr?.message || 'Sign-up failed.')
      return
    }
    const newUserId = signUpData.user.id

    // 3) Create the members row.
    const slug = (name || email.split('@')[0]).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    const { error: memErr } = await db.from('members').insert({
      id: newUserId,
      slug,
      display_name: name || email.split('@')[0],
      member_visible: true,
      published: false,
      is_owner: false,
      display_order: 99,
    })
    if (memErr) {
      setBusy(false)
      setMsg(`Account created, but profile setup failed: ${memErr.message}. Email the owner.`)
      return
    }

    // 4) Mark the invite as redeemed.
    await db.from('invites').update({
      redeemed_at: new Date().toISOString(),
      member_id: newUserId,
    }).eq('id', inv.id)

    setBusy(false)
    // Go directly to portal — they're already signed in.
    window.location.href = '/portal'
  }

  const field = (label, type, value, set, autoComplete) => (
    <label>{label}<input required type={type} value={value} onChange={(e) => set(e.target.value)} autoComplete={autoComplete} /></label>
  )
  const choose = (m) => { setMode(m); setMsg('') }

  return (
    <Page title={mode === 'signup' ? 'Join PAWS' : 'Member sign in'}
      lead={mode === 'signup' && inviteCode ? 'You’ve been invited. Create your account to join.' : 'For PAWS members. Use the email on your invite.'}>
      <div className="p-login">
        {mode !== 'signup' && (
          <div className="p-tabs">
            <button type="button" aria-pressed={mode === 'password'} onClick={() => choose('password')}>Email and password</button>
            <button type="button" aria-pressed={mode === 'magic'} onClick={() => choose('magic')}>Magic link</button>
          </div>
        )}
        <form onSubmit={mode === 'password' ? signInPassword : mode === 'magic' ? sendMagicLink : signUp}>
          {mode === 'signup' && field('Your name', 'text', name, setName, 'name')}
          {field('Email', 'email', email, setEmail, 'email')}
          {mode === 'password' && field('Password', 'password', password, setPassword, 'current-password')}
          {mode === 'signup' && field('Choose a password', 'password', password, setPassword, 'new-password')}
          <button className="p-btn" type="submit" disabled={busy}>
            {mode === 'password' ? (busy ? 'Signing in…' : 'Sign in') : mode === 'magic' ? (busy ? 'Sending…' : 'Send magic link') : (busy ? 'Creating…' : 'Create account and join')}
          </button>
        </form>
        <p className="p-msg" role="status">{msg}</p>
      </div>
    </Page>
  )
}
