'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { Bell, BookOpen, CircleHelp, ClipboardList, LayoutDashboard, LogOut, Menu, Plus, Search, SearchCheck, Sparkles, X } from 'lucide-react'
import { Dashboard } from '@/components/dashboard'
import { Browse, ItemDialog, ReportForm } from '@/components/workflows'
import { Matches } from '@/components/matches'
import { Notifications } from '@/components/notifications'
import { createClient } from '@/lib/supabase/client'
import type { Item } from '@/lib/demo-data'

type Data = { items: Item[]; stats: { lost: number; found: number; matches: number; recoveries: number } }
const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }, { id: 'lost', label: 'Report Lost Item', icon: Search }, { id: 'found', label: 'Report Found Item', icon: Plus }, { id: 'browse', label: 'Browse Items', icon: BookOpen }, { id: 'matches', label: 'AI Matches', icon: Sparkles }, { id: 'reports', label: 'My Reports', icon: ClipboardList },
]
const titles: Record<string,string> = { dashboard: 'Dashboard', lost: 'Report Lost Item', found: 'Report Found Item', browse: 'Browse Items', matches: 'AI Matches', reports: 'My Reports', notifications: 'Notifications' }
const fetcher = async (url: string): Promise<Data> => { const response = await fetch(url); if (!response.ok) throw new Error('Unable to load reports. Please refresh and try again.'); return response.json() }

export default function AppShell({ userId, email }: { userId: string; email: string }) {
  const router = useRouter(); const [view, setView] = useState('dashboard'); const [selected, setSelected] = useState<Item | null>(null); const [menu, setMenu] = useState(false); const [notice, setNotice] = useState('')
  const { data, error, isLoading, mutate } = useSWR(`/api/reports?user=${encodeURIComponent(userId)}`, fetcher, { refreshInterval: 30 * 60 * 1000 })
  const { data: ownData, error: ownError, isLoading: ownLoading } = useSWR(view === 'reports' ? `/api/reports?scope=mine&user=${encodeURIComponent(userId)}` : null, fetcher)
  const items = data?.items ?? []
  function navigate(next: string) { setView(next); setMenu(false); setNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  async function logout() { const { error } = await createClient().auth.signOut(); if (error) { setNotice('Unable to sign out. Please try again.'); return } router.refresh() }
  function saved() { void mutate(); setView('reports'); setNotice('Your report has been saved.'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const initials = (email[0] || 'U').toUpperCase()
  return <div className="app-shell"><aside className={`sidebar ${menu ? 'sidebar-open' : ''}`}><div className="brand"><div className="brand-mark"><SearchCheck size={25}/></div><div><strong>the lost &amp; found</strong><span>DETECTIVE</span></div><button className="mobile-close" aria-label="Close navigation" onClick={() => setMenu(false)}><X size={20}/></button></div><div className="nav-label">WORKSPACE</div><nav aria-label="Main navigation" className="main-nav">{navigation.map(({id,label,icon: Icon}) => <button key={id} className={view === id ? 'nav-item selected' : 'nav-item'} onClick={() => navigate(id)}><Icon size={19}/><span>{label}</span></button>)}</nav><div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={19}/></div><strong>Here to help</strong><p>Every item has a story. Let&apos;s get it home.</p><button onClick={() => navigate('found')}>Get started <span aria-hidden="true">→</span></button></div><div className="sidebar-profile"><div className="avatar">{initials}</div><div><strong>{email}</strong><span>Campus member</span></div><button className="icon-button" aria-label="Sign out" onClick={logout}><LogOut size={17}/></button></div></div></aside>{menu && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMenu(false)}/>}<div className="app-main"><header className="topbar"><div className="topbar-left"><button className="menu-button" aria-label="Open navigation" onClick={() => setMenu(true)}><Menu size={22}/></button><span>Workspace</span><span className="crumb-divider">/</span><strong>{titles[view]}</strong></div><div className="topbar-right"><span className="demo-pill"><span/> CAMPUS WORKSPACE</span><button className="icon-button" aria-label="Notifications" onClick={() => navigate('notifications')}><Bell size={19}/></button><div className="top-avatar">{initials}</div></div></header><main className="content">{notice && <div className="notice" role="status">{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={16}/></button></div>}{isLoading && <div className="notice" role="status">Loading reports…</div>}{error && <div className="notice" role="alert">{error.message}</div>}{view === 'dashboard' && <Dashboard items={items} stats={data?.stats} navigate={navigate} onSelect={setSelected}/>} {(view === 'lost' || view === 'found') && <ReportForm key={view} type={view === 'lost' ? 'Lost' : 'Found'} onSaved={saved} onBack={() => navigate('dashboard')}/>} {view === 'browse' && <Browse items={items} title="Browse items" onSelect={setSelected}/>} {view === 'reports' && (ownLoading ? <div className="notice" role="status">Loading your reports…</div> : ownError ? <div className="notice" role="alert">Unable to load your reports.</div> : <Browse items={ownData?.items ?? []} title="My reports" onSelect={setSelected}/>)} {view === 'matches' && <Matches items={items} userId={userId} onUpdated={() => void mutate()}/>} {view === 'notifications' && <Notifications userId={userId}/>}<footer className="footer"><span>Made for a more connected campus.</span><span>THE LOST &amp; FOUND DETECTIVE</span></footer></main></div>{selected && <ItemDialog item={selected} onClose={() => setSelected(null)}/>}</div>
}
