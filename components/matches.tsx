'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { Sparkles } from 'lucide-react'
import type { Item } from '@/lib/demo-data'

type Match = { id: string; score: number; explanation: string; lost_items: { title: string } | null; found_items: { title: string } | null }
const fetcher = async (url: string): Promise<{ matches: Match[] }> => { const response = await fetch(url); if (!response.ok) throw new Error('Unable to load matches.'); return response.json() }

export function Matches({ items, userId, onUpdated }: { items: Item[]; userId: string; onUpdated: () => void }) {
  const { data, error, isLoading, mutate } = useSWR(`/api/matches?user=${encodeURIComponent(userId)}`, fetcher)
  const [lostId, setLostId] = useState(''); const [foundId, setFoundId] = useState(''); const [busy, setBusy] = useState(false); const [message, setMessage] = useState('')
  const lost = items.filter(item => item.type === 'Lost'); const found = items.filter(item => item.type === 'Found')
  async function compare(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      const response = await fetch('/api/matches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lostId, foundId }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to compare reports.')
      await mutate(); onUpdated(); setMessage('Comparison saved. Existing comparisons are kept unchanged.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to compare reports.') } finally { setBusy(false) }
  }
  return <div className="subpage"><div className="subpage-heading"><div className="eyebrow">SMARTER CONNECTIONS</div><h1>Potential AI matches <Sparkles className="inline-icon" size={25}/></h1><p>Compare two reports, including one of your own. Similarity is not proof of ownership.</p></div><form className="form-card" onSubmit={compare}><div className="form-title"><h2>Compare reports</h2><p>Choose a lost report and a found report from different people. Up to 200 recent reports per type are available.</p></div><div className="form-grid"><label className="field">Lost report<select required value={lostId} onChange={event => setLostId(event.target.value)}><option value="">Select a lost report</option>{lost.map(item => <option value={item.id} key={item.id}>{item.title}{item.mine ? ' (yours)' : ''}</option>)}</select></label><label className="field">Found report<select required value={foundId} onChange={event => setFoundId(event.target.value)}><option value="">Select a found report</option>{found.map(item => <option value={item.id} key={item.id}>{item.title}{item.mine ? ' (yours)' : ''}</option>)}</select></label></div><button className="button button-primary" type="submit" disabled={busy || !lostId || !foundId}>{busy ? 'Comparing reports…' : 'Compare reports'}</button>{message && <p role="status">{message}</p>}</form><section className="recent-section"><div className="section-heading"><div><h2>Your comparisons</h2><p>Visible only to the report participants and campus administrators.</p></div></div>{isLoading ? <p role="status">Loading matches…</p> : error ? <p role="alert">Unable to load matches.</p> : data?.matches.length ? <div className="items-grid browse-grid">{data.matches.map(match => <article className="item-card" key={match.id}><div className="item-content"><span className="category">{match.score}% similarity estimate</span><h3>{match.lost_items?.title ?? 'Lost report'} / {match.found_items?.title ?? 'Found report'}</h3><p className="item-description">{match.explanation}</p></div></article>)}</div> : <div className="empty-state"><p>No comparisons yet.</p></div>}</section></div>
}
