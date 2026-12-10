'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SearchCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export function AuthForm({ confirmationError = false }: { confirmationError?: boolean }) {
  const router = useRouter()
  const [signup, setSignup] = useState(false)
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  const [message, setMessage] = useState(confirmationError ? 'The confirmation link could not be verified. Open the latest link in the same browser you used to sign up, or try signing up again.' : '')
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    submitting.current = true
    setBusy(true); setMessage('')
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    try {
      const supabase = createClient()
      const result = signup
        ? await supabase.auth.signUp({ email, password, options: { data: { display_name: String(data.get('name')).trim() }, emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback` } })
        : await supabase.auth.signInWithPassword({ email, password })
      if (result.error) {
        const code = result.error.code ?? ''
        setMessage(
          code === 'email_not_confirmed' ? 'Please confirm your email before signing in.'
            : code.includes('rate_limit') || result.error.status === 429 ? (signup ? 'Too many signup or confirmation email requests. Please wait before trying again, or contact the app owner if this continues.' : 'Too many sign-in attempts. Please wait before trying again.')
            : code === 'weak_password' ? 'Please choose a stronger password.'
            : signup && code === 'email_address_invalid' ? 'Please use a real email address. Example and test domains are not supported.'
            : signup && code === 'email_address_not_authorized' ? 'Confirmation emails cannot be sent to this address. Please use a different address or contact the app owner.'
            : signup && code === 'validation_failed' ? 'Please check the details you entered.'
            : !signup && (code === 'invalid_credentials' || code === 'invalid_grant') ? 'Invalid email or password.'
            : 'Something went wrong. Please try again later.',
        )
        return
      }
      if (result.data.session && result.data.user) {
        const user = result.data.user
        const name = typeof user.user_metadata?.display_name === 'string' ? user.user_metadata.display_name.slice(0, 100) : ''
        await supabase.from('profiles').upsert({ id: user.id, display_name: name }, { onConflict: 'id', ignoreDuplicates: true })
        router.refresh(); return
      }
      setMessage('If this address can sign up, check your email for a confirmation link.')
    } catch {
      setMessage('Unable to connect. Please try again.')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }
  return <main className="auth-screen"><div className="auth-card"><div className="auth-brand"><div className="brand-mark"><SearchCheck size={25}/></div><div><strong>the lost &amp; found</strong><span>DETECTIVE</span></div></div><div className="subpage-heading"><div className="eyebrow">CAMPUS COMMUNITY</div><h1>{signup ? 'Create your account' : 'Welcome back'}</h1><p>{signup ? 'Join your community in helping lost things find their way home.' : 'Sign in to your lost and found workspace.'}</p></div><form onSubmit={submit} className="auth-form">{signup && <label className="field">Name<input name="name" required maxLength={100} autoComplete="name" /></label>}<label className="field">Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label><label className="field">Password<input name="password" type="password" required minLength={6} autoComplete={signup ? 'new-password' : 'current-password'} /></label>{message && <p className="auth-message" role="status">{message}</p>}<button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button></form><p className="auth-switch">{signup ? 'Already have an account?' : 'New to the community?'} <button type="button" disabled={busy} onClick={() => { setSignup(!signup); setMessage('') }}>{signup ? 'Sign in' : 'Create an account'}</button></p></div></main>
}
