'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, ImagePlus, MapPin, Search, Sparkles, X } from 'lucide-react'
import { ItemCard, ItemPhoto } from '@/components/dashboard'
import { createClient } from '@/lib/supabase/client'
import { formatDate, type Report } from '@/lib/reports'

export function ReportForm({ type, userId, onComplete, onBack }: { type: 'lost' | 'found'; userId: string; onComplete: () => void; onBack: () => void }) {
  const [pending, setPending] = useState(false); const [message, setMessage] = useState(''); const [fileName, setFileName] = useState('')
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setMessage('')
    const data = new FormData(event.currentTarget); const file = data.get('photo') as File | null
    const supabase = createClient(); let imagePath: string | null = null
    try {
      if (file && file.size) {
        if (file.size > 5 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Choose a JPG, PNG, or WEBP image under 5 MB.')
        imagePath = `${userId}/${crypto.randomUUID()}`
        const { error } = await supabase.storage.from('item-images').upload(imagePath, file, { contentType: file.type, upsert: false })
        if (error) throw new Error('Your photo could not be uploaded. Please try again.')
      }
      const { error } = await supabase.from('item_reports').insert({ user_id: userId, report_type: type, title: String(data.get('title')).trim(), category: String(data.get('category')), incident_date: String(data.get('date')), location: String(data.get('location')).trim(), description: String(data.get('description')).trim(), image_path: imagePath })
      if (error) { if (imagePath) await supabase.storage.from('item-images').remove([imagePath]); throw new Error('Your report could not be saved. Check the details and try again.') }
      onComplete()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.') }
    setPending(false)
  }
  return <div className="subpage"><button className="back-link" onClick={onBack}><ArrowLeft size={16}/> Back to dashboard</button><div className="subpage-heading"><div className="eyebrow">MAKE A REPORT</div><h1>Report a {type} item</h1><p>{type === 'lost' ? 'Tell us what you’re looking for. Every detail helps.' : 'Help something find its way back to its owner.'}</p></div><div className="demo-note">Reports and photos are visible to signed-in members. Please leave out sensitive personal information.</div><form className="form-card" onSubmit={submit}><div className="form-title"><h2>Item details</h2><p>Share a few details so we can help make a connection.</p></div><div className="form-grid"><label className="field full">Item name<input required name="title" maxLength={100} placeholder="e.g. Black wireless headphones" /></label><label className="field">Category<select name="category" required defaultValue=""><option value="" disabled>Select a category</option><option>Electronics</option><option>Bags</option><option>Accessories</option><option>Personal items</option><option>Other</option></select></label><label className="field">Date {type}<input type="date" name="date" required max={new Date().toLocaleDateString('en-CA')} /></label><label className="field full">Location<input required name="location" maxLength={100} placeholder="e.g. University Library" /></label><label className="field full">Description<textarea required name="description" maxLength={500} rows={4} placeholder="Include color, brand, or other identifying details." /></label><label className="field full">Item photo <span className="upload-box"><ImagePlus size={24}/><strong>{fileName || 'Choose a photo to upload'}</strong><small>Optional · JPG, PNG or WEBP, up to 5 MB</small><input className="file-input" name="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFileName(e.target.files?.[0]?.name ?? '')}/></span></label></div>{message && <p className="auth-message" role="alert">{message}</p>}<div className="form-actions"><button className="button button-outline" type="button" onClick={onBack}>Cancel</button><button className="button button-primary" disabled={pending} type="submit">{pending ? 'Saving…' : 'Submit report'} <ArrowRight size={16}/></button></div></form></div>
}

export function Browse({ items, title, onSelect }: { items: Report[]; title: string; onSelect: (item: Report) => void }) {
  const [query, setQuery] = useState(''); const [filter, setFilter] = useState('All')
  const filtered = items.filter(item => (filter === 'All' || item.report_type === filter.toLowerCase()) && `${item.title} ${item.description} ${item.location}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="subpage"><div className="subpage-heading"><div className="eyebrow">CAMPUS COMMUNITY</div><h1>{title}</h1><p>{title === 'My reports' ? 'Keep track of the reports you have submitted.' : 'Explore items reported by your campus community.'}</p></div><div className="browse-toolbar"><label className="search-field"><Search size={18}/><span className="sr-only">Search items</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search items or locations..." /></label><div className="filter-group" aria-label="Filter items">{['All','Lost','Found'].map(x => <button key={x} className={filter === x ? 'active' : ''} onClick={() => setFilter(x)} aria-pressed={filter === x}>{x}</button>)}</div></div>{filtered.length ? <div className="items-grid browse-grid">{filtered.map(item => <ItemCard key={item.id} item={item} onSelect={onSelect}/>)}</div> : <div className="empty-state"><Search size={27}/><h2>No items found</h2><p>Try a different search or report an item to get started.</p></div>}</div>
}

export function Matches() { return <div className="subpage"><div className="subpage-heading"><div className="eyebrow">SMARTER CONNECTIONS</div><h1>Potential matches <Sparkles className="inline-icon" size={25}/></h1><p>AI matching is not connected yet. Browse reports while we build this feature.</p></div><div className="empty-state"><Sparkles size={27}/><h2>Coming soon</h2><p>There are no generated matches to show yet.</p></div></div> }

export function ItemDialog({ item, onClose }: { item: Report; onClose: () => void }) {
  return <div className="dialog-backdrop" onClick={onClose}><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="item-dialog-title" onClick={e => e.stopPropagation()}><button className="dialog-close" aria-label="Close item details" onClick={onClose}><X size={19}/></button><ItemPhoto item={item} className="dialog-photo"/><div className="dialog-body"><span className={`item-badge static ${item.report_type}`}><span/>{item.report_type}</span><h2 id="item-dialog-title">{item.title}</h2><p>{item.description}</p><div className="dialog-meta"><span><MapPin size={16}/> {item.location}</span><span>{formatDate(item.incident_date)}</span><span>Status: {item.status}</span></div></div></section></div>
}

export function Admin({ items, onUpdated }: { items: Report[]; onUpdated: () => void }) {
  const [message, setMessage] = useState(''); const [pending, setPending] = useState('')
  async function update(id: string, status: Report['status']) {
    setPending(id); setMessage('')
    const { data, error } = await createClient().from('item_reports').update({ status }).eq('id', id).select('id')
    setPending('')
    if (error || !data?.length) setMessage('Unable to update this report. Check your administrator access and try again.')
    else { setMessage('Report status updated.'); onUpdated() }
  }
  return <div className="subpage"><div className="subpage-heading"><div className="eyebrow">ADMINISTRATION</div><h1>Manage reports</h1><p>Review reports and update their status.</p></div>{message && <div className="notice" role="status">{message}</div>}{items.length ? <div className="admin-list">{items.map(item => <div className="admin-row" key={item.id}><div><strong>{item.title}</strong><p>{item.report_type} · {item.location} · {formatDate(item.incident_date)}</p></div><label className="field">Status<select aria-label={`Status for ${item.title}`} value={item.status} disabled={pending === item.id} onChange={e => update(item.id, e.target.value as Report['status'])}><option value="open">Open</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label></div>)}</div> : <div className="empty-state"><h2>No reports to manage</h2></div>}</div>
}
