'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SearchCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export function AuthForm() {
  const router = useRouter()
  const [signup, setSignup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true); setMessage('')
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const supabase = createClient()
    let result
    try {
      result = signup
        ? await supabase.auth.signUp({ email, password, options: { data: { display_name: String(data.get('name')).trim() }, emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback` } })
        : await supabase.auth.signInWithPassword({ email, password })
    } catch {
      setBusy(false); setMessage('Unable to connect. Please try again.'); return
    }
    setBusy(false)
    if (result.error) {
      const code = result.error.code ?? ''
      setMessage(code === 'email_not_confirmed' ? 'Please confirm your email before signing in.' : code.includes('rate_limit') || result.error.status === 429 ? 'Too many attempts. Please wait and try again.' : code === 'weak_password' ? 'Please choose a stronger password.' : signup ? 'Unable to create an account. Check your details or try again later.' : 'Unable to sign in. Check your email and password and try again.')
      return
    }
    if (result.data.session && result.data.user) {
      const user = result.data.user
      const name = typeof user.user_metadata?.display_name === 'string' ? user.user_metadata.display_name.slice(0, 100) : ''
      await supabase.from('profiles').upsert({ id: user.id, display_name: name }, { onConflict: 'id', ignoreDuplicates: true })
      router.refresh(); return
    }
    setMessage('If this address can sign up, check your email for a confirmation link.')
  }
  return <main className="auth-screen"><div className="auth-card"><div className="auth-brand"><div className="brand-mark"><SearchCheck size={25}/></div><div><strong>the lost &amp; found</strong><span>DETECTIVE</span></div></div><div className="subpage-heading"><div className="eyebrow">CAMPUS COMMUNITY</div><h1>{signup ? 'Create your account' : 'Welcome back'}</h1><p>{signup ? 'Join your community in helping lost things find their way home.' : 'Sign in to your lost and found workspace.'}</p></div><form onSubmit={submit} className="auth-form">{signup && <label className="field">Name<input name="name" required maxLength={100} autoComplete="name" /></label>}<label className="field">Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label><label className="field">Password<input name="password" type="password" required minLength={6} autoComplete={signup ? 'new-password' : 'current-password'} /></label>{message && <p className="auth-message" role="status">{message}</p>}<button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button></form><p className="auth-switch">{signup ? 'Already have an account?' : 'New to the community?'} <button type="button" onClick={() => { setSignup(!signup); setMessage('') }}>{signup ? 'Sign in' : 'Create an account'}</button></p></div></main>
}
