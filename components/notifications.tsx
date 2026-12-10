'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { createClient } from '@/lib/supabase/client'

type Notice = { id: string; message: string; read_at: string | null; created_at: string }
const load = async (): Promise<Notice[]> => { const { data, error } = await createClient().from('notifications').select('id,message,read_at,created_at').order('created_at', { ascending: false }).limit(100); if (error) throw error; return data ?? [] }
export function Notifications({ userId }: { userId: string }) {
  const [updateError, setUpdateError] = useState('')
  const { data, error, isLoading, mutate } = useSWR(`/notifications?user=${encodeURIComponent(userId)}`, load)
  async function markRead(id: string) { setUpdateError(''); const { error } = await createClient().from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id); if (error) setUpdateError('Unable to update notification. Please try again.'); else await mutate() }
  return <div className="subpage"><div className="subpage-heading"><div className="eyebrow">KEEPING YOU UPDATED</div><h1>Notifications</h1><p>Updates about your reports and potential matches.</p></div>{updateError && <p role="alert">{updateError}</p>}{isLoading ? <p role="status">Loading notifications…</p> : error ? <p role="alert">Unable to load notifications.</p> : data?.length ? <div className="form-card">{data.map(notice => <article key={notice.id} className="form-title"><p>{notice.message}</p><p>{new Date(notice.created_at).toLocaleString()}</p>{!notice.read_at && <button className="button button-outline" onClick={() => void markRead(notice.id)}>Mark as read</button>}</article>)}</div> : <div className="empty-state"><p>No notifications yet.</p></div>}</div>
}
