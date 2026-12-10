'use client'

import { useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
import { ItemCard } from '@/components/dashboard'
import type { Report } from '@/lib/reports'

type Match = { id: string; reason: string }

export function Matches({ items, userId, onSelect }: { items: Report[]; userId: string; onSelect: (item: Report) => void }) {
  const ownReports = items.filter(item => item.user_id === userId && item.status === 'open')
  const [reportId, setReportId] = useState('')
  const [matches, setMatches] = useState<Match[] | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function findMatches() {
    if (!reportId) return
    setPending(true); setMatches(null); setError('')
    try {
      const response = await fetch('/api/matches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reportId }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to find matches.')
      setMatches(result.matches)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to find matches.')
    } finally { setPending(false) }
  }

  return <div className="subpage"><div className="subpage-heading"><div className="eyebrow">SMARTER CONNECTIONS</div><h1>Potential matches <Sparkles className="inline-icon" size={25}/></h1><p>Compare one of your open reports with recent reports from the campus community.</p></div>
    {ownReports.length ? <div className="form-card"><label className="field">Your open report<select disabled={pending} value={reportId} onChange={event => { setReportId(event.target.value); setMatches(null); setError('') }}><option value="">Select a report</option>{ownReports.map(item => <option key={item.id} value={item.id}>{item.report_type === 'lost' ? 'Lost' : 'Found'}: {item.title}</option>)}</select></label><div className="form-actions"><button className="button button-primary" disabled={!reportId || pending} onClick={findMatches}>{pending ? 'Searching…' : 'Find potential matches'}</button></div></div> : <div className="empty-state"><Search size={27}/><h2>No open reports yet</h2><p>Submit a lost or found report to search for potential matches.</p></div>}
    {error && <p className="notice" role="alert">{error}</p>}
    {matches && <section className="recent-section" aria-live="polite"><div className="section-heading"><div><h2>Suggestions for your report</h2><p>AI suggestions are not proof of ownership. Check the details carefully.</p></div></div>{matches.length ? <div className="items-grid">{matches.map(match => { const item = items.find(candidate => candidate.id === match.id); return item ? <div key={match.id}><ItemCard item={item} onSelect={onSelect}/><p className="match-reason">{match.reason}</p></div> : null })}</div> : <div className="empty-state"><Sparkles size={27}/><h2>No potential matches found</h2><p>Try again as new reports are added.</p></div>}</section>}
  </div>
}
