import { ArrowDownLeft, ArrowRight, ArrowUpRight, Check, CircleHelp, Clock3, MapPin, Search, Sparkles } from 'lucide-react'
import type { Item } from '@/lib/demo-data'

export function ItemPhoto({ item, className = '' }: { item: Pick<Item, 'title' | 'image' | 'photo'>; className?: string }) {
  return <div role="img" aria-label={item.title} className={`item-photo photo-${item.image} ${className}`} style={item.photo ? { backgroundImage: `url(${item.photo})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined} />
}

export function ItemCard({ item, onSelect }: { item: Item; onSelect: (item: Item) => void }) {
  return <article className="item-card">
    <div className="photo-wrap"><ItemPhoto item={item} /><span className={`item-badge ${item.type.toLowerCase()}`}><span />{item.type}</span></div>
    <div className="item-content"><div className="item-heading"><span className="category">{item.category}</span><span className="item-id">{item.id}</span></div><h3>{item.title}</h3><p className="item-description">{item.description}</p><div className="item-meta"><span><MapPin size={14} />{item.location}</span><span><Clock3 size={14} />{item.date}</span></div><button className="card-link" onClick={() => onSelect(item)}>View details <ArrowRight size={15} /></button></div>
  </article>
}

export function Dashboard({ items, navigate, onSelect }: { items: Item[]; navigate: (view: string) => void; onSelect: (item: Item) => void }) {
  const stats = [
    { label: 'Total lost items', value: '128', change: '+12 this week', icon: Search, kind: 'lavender' },
    { label: 'Total found items', value: '96', change: '+8 this week', icon: ArrowDownLeft, kind: 'blue' },
    { label: 'Successful recoveries', value: '74', change: '+6 this week', icon: Check, kind: 'green' },
    { label: 'Potential AI matches', value: '12', change: '3 new matches', icon: Sparkles, kind: 'purple' },
  ]
  return <>
    <div className="page-heading"><div><div className="eyebrow">CAMPUS OVERVIEW <span> / </span> DASHBOARD</div><h1>Welcome back, Alex <span className="wave">✦</span></h1><p>Here&apos;s what&apos;s happening with lost and found on campus.</p></div><div className="heading-actions"><button className="button button-outline" onClick={() => navigate('found')}><span>+</span> Report found item</button><button className="button button-primary" onClick={() => navigate('lost')}><span>+</span> Report lost item</button></div></div>
    <div className="stats-grid">{stats.map(({label,value,change,icon: Icon,kind}) => <div className="stat-card" key={label}><div className={`stat-icon ${kind}`}><Icon size={20}/></div><div className="stat-body"><p>{label}</p><strong>{value}</strong><span><ArrowUpRight size={13}/>{change}</span></div></div>)}</div>
    <section className="match-banner"><div className="banner-icon"><Sparkles size={25}/></div><div className="banner-copy"><div className="banner-label">A LITTLE HELP FROM AI <span>✦</span></div><h2>Lost something? Let&apos;s find it together.</h2><p>Our smart matching helps connect lost items with their owners, faster.</p><button className="text-button" onClick={() => navigate('matches')}>Explore potential matches <ArrowRight size={16}/></button></div><div className="banner-art" aria-hidden="true"><div className="art-card art-card-one"><Search size={24}/></div><div className="art-card art-card-two"><Check size={23}/></div><div className="art-sparkle">✦</div></div></section>
    <section className="recent-section"><div className="section-heading"><div><h2>Recently reported items</h2><p>A little closer to finding their way home.</p></div><button className="view-all" onClick={() => navigate('browse')}>View all items <ArrowRight size={16}/></button></div><div className="items-grid">{items.slice(0,4).map(item => <ItemCard key={item.id} item={item} onSelect={onSelect}/>)}</div></section>
    <div className="dashboard-foot"><div><span className="foot-icon"><CircleHelp size={17}/></span><div><strong>Found something that isn&apos;t yours?</strong><p>A small act of kindness can make someone&apos;s day.</p></div></div><button onClick={() => navigate('found')}>Report a found item <ArrowRight size={15}/></button></div>
  </>
}
