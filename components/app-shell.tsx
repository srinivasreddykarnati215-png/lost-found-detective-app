'use client'

import { useState } from 'react'
import { Bell, BookOpen, ChevronDown, CircleHelp, ClipboardList, LayoutDashboard, Menu, Plus, Search, SearchCheck, Sparkles, X } from 'lucide-react'
import { Dashboard } from '@/components/dashboard'
import { Browse, ItemDialog, Matches, ReportForm, Verify } from '@/components/workflows'
import { sampleItems, type Item } from '@/lib/demo-data'

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'lost', label: 'Report Lost Item', icon: Search },
  { id: 'found', label: 'Report Found Item', icon: Plus },
  { id: 'browse', label: 'Browse Items', icon: BookOpen },
  { id: 'matches', label: 'AI Matches', icon: Sparkles },
  { id: 'reports', label: 'My Reports', icon: ClipboardList },
]
const titles: Record<string,string> = { dashboard: 'Dashboard', lost: 'Report Lost Item', found: 'Report Found Item', browse: 'Browse Items', matches: 'AI Matches', reports: 'My Reports', verify: 'Verify Ownership' }

export default function AppShell() {
  const [view, setView] = useState('dashboard'); const [items, setItems] = useState(sampleItems); const [selected, setSelected] = useState<Item | null>(null); const [verifyName, setVerifyName] = useState(''); const [menu, setMenu] = useState(false); const [notice, setNotice] = useState('')
  function navigate(next: string) { setView(next); setMenu(false); setNotice(''); window.scrollTo({top: 0, behavior: 'smooth'}) }
  function verify(name: string) { setSelected(null); setVerifyName(name); navigate('verify') }
  function addItem(item: Item) { setItems(current => [item, ...current]); setView('reports'); setNotice('Your demo report was added for this session.'); window.scrollTo({top: 0, behavior: 'smooth'}) }
  return <div className="app-shell"><aside className={`sidebar ${menu ? 'sidebar-open' : ''}`}><div className="brand"><div className="brand-mark"><SearchCheck size={25}/></div><div><strong>the lost & found</strong><span>DETECTIVE</span></div><button className="mobile-close" aria-label="Close navigation" onClick={() => setMenu(false)}><X size={20}/></button></div><div className="nav-label">WORKSPACE</div><nav aria-label="Main navigation" className="main-nav">{navigation.map(({id,label,icon: Icon}) => <button key={id} className={view === id ? 'nav-item selected' : 'nav-item'} onClick={() => navigate(id)}><Icon size={19}/><span>{label}</span>{id === 'matches' && <span className="nav-count">3</span>}</button>)}</nav><div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={19}/></div><strong>Here to help</strong><p>Every item has a story. Let&apos;s get it home.</p><button onClick={() => navigate('found')}>Get started <ArrowRightIcon/></button></div><div className="sidebar-profile"><div className="avatar">AM</div><div><strong>Alex Morgan</strong><span>Campus member</span></div><ChevronDown size={15}/></div></div></aside>{menu && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMenu(false)}/>}<div className="app-main"><header className="topbar"><div className="topbar-left"><button className="menu-button" aria-label="Open navigation" onClick={() => setMenu(true)}><Menu size={22}/></button><span>Workspace</span><span className="crumb-divider">/</span><strong>{titles[view]}</strong></div><div className="topbar-right"><span className="demo-pill"><span/> DEMO WORKSPACE</span><button className="icon-button" aria-label="Notifications" onClick={() => setNotice('You’re all caught up. This demo has no new notifications.')}><Bell size={19}/><span/></button><div className="top-avatar">AM</div></div></header><main className="content">{notice && <div className="notice" role="status">{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={16}/></button></div>}{view === 'dashboard' && <Dashboard items={items} navigate={navigate} onSelect={setSelected}/>} {(view === 'lost' || view === 'found') && <ReportForm key={view} type={view === 'lost' ? 'Lost' : 'Found'} onSubmit={addItem} onBack={() => navigate('dashboard')}/>} {view === 'browse' && <Browse items={items} title="Browse items" onSelect={setSelected}/>} {view === 'reports' && <Browse items={items.filter(item => item.mine)} title="My reports" onSelect={setSelected}/>} {view === 'matches' && <Matches onVerify={verify}/>} {view === 'verify' && <Verify name={verifyName} onBack={() => navigate('matches')}/>}<footer className="footer"><span>Made for a more connected campus.</span><span>THE LOST & FOUND DETECTIVE <span>✦</span></span></footer></main></div>{selected && <ItemDialog item={selected} onClose={() => setSelected(null)} onVerify={verify}/>}</div>
}
function ArrowRightIcon() { return <span aria-hidden="true">→</span> }
