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
        const { data: inv, error } = await db.rpc('invite_info', { invite_code: inviteCode })
        if (error || !inv) { setMsg('This invite isn’t valid any more. Ask for a new one.'); return }
        if (inv.email) setEmail(inv.email)
        if (inv.used) { setMsg('This invite has already been used. Sign in instead.'); setMode('password') }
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

    const stop = (text) => { setBusy(false); setMsg(text) }
    let { data, error } = await db.auth.signUp({
      email, password,
      options: { emailRedirectTo: `${window.location.origin}/login?invite=${encodeURIComponent(inviteCode)}` },
    })
    // They made the account before but didn't finish joining
    if (error && /already registered/i.test(error.message)) ({ data, error } = await db.auth.signInWithPassword({ email, password }))
    if (error) return stop(error.message)
    if (!data.session) return stop('Check your email to confirm the account, then open your invite link again.')
    // The database checks the invite, the email and that it's used once (join_with_invite)
    const { error: joinError } = await db.rpc('join_with_invite', { invite_code: inviteCode, full_name: name })
    if (joinError) return stop(joinError.message)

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
