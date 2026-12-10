'use client'

import { useState } from 'react'
import { SearchCheck, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export function AuthPanel({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true); setMessage('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))
    const supabase = createClient()
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`, data: { display_name: String(form.get('name')).trim() } } })
        if (error) {
          setMessage(error.status === 429 ? 'Too many attempts. Please try again later.' : error.code === 'weak_password' ? 'Please choose a stronger password.' : 'Unable to create an account right now. Please try again.')
        } else if (data.session) onAuthenticated()
        else setMessage('If registration is available for this email, check your inbox for a confirmation link before signing in.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (!error) onAuthenticated()
        else setMessage(error.code === 'email_not_confirmed' ? 'Please confirm your email before signing in.' : error.status === 429 ? 'Too many attempts. Please try again later.' : error.code === 'invalid_credentials' ? 'Invalid email or password.' : 'Unable to sign in right now. Please try again.')
      }
    } catch { setMessage('Unable to connect right now. Please try again.') }
    setPending(false)
  }

  return <main className="auth-layout"><div className="auth-intro"><div className="auth-brand"><span className="brand-mark"><SearchCheck size={25}/></span><div><strong>the lost &amp; found</strong><span>DETECTIVE</span></div></div><div className="auth-copy"><span className="auth-kicker">A COMMUNITY THAT LOOKS OUT FOR YOU</span><h1>Let&apos;s get what&apos;s lost, <em>found.</em></h1><p>A simpler way for our campus community to report, discover, and reconnect with the things that matter.</p><div className="auth-features"><div><strong>01</strong><span>Report an item in minutes</span></div><div><strong>02</strong><span>Browse items found on campus</span></div><div><strong>03</strong><span>Help something find its way home</span></div></div></div><p className="auth-footer">Made for the moments that matter.</p></div><div className="auth-side"><div className="auth-card"><div className="eyebrow">WELCOME TO THE COMMUNITY</div><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p>{mode === 'login' ? 'Sign in to see what’s happening on campus.' : 'Join your campus lost and found community.'}</p><form onSubmit={submit} className="auth-form">{mode === 'signup' && <label className="field">Your name<input name="name" required maxLength={100} autoComplete="name" placeholder="Alex Morgan" /></label>}<label className="field">Email address<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@university.edu" /></label><label className="field">Password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="At least 8 characters" /></label>{message && <p className="auth-message" role="status">{message}</p>}<button className="button button-primary auth-submit" disabled={pending} type="submit">{pending ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16}/></button></form><div className="auth-switch">{mode === 'login' ? 'New around here?' : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage('') }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></div><p className="auth-privacy">Only signed-in members can view reports. Please don&apos;t include sensitive personal information in a report.</p></div></div></main>
}
