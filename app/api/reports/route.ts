import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const schema = z.object({ type: z.enum(['Lost', 'Found']), title: z.string().trim().min(1).max(100), category: z.enum(['Electronics', 'Bags', 'Accessories', 'Personal items', 'Other']), description: z.string().trim().min(1).max(500), location: z.string().trim().min(1).max(100), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => { const d = new Date(`${value}T00:00:00Z`); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === value }) })
const columns = 'id,user_id,title,category,description,location,incident_date,image_path,status,created_at'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  const mine = new URL(request.url).searchParams.get('scope') === 'mine'
  let lostQuery = supabase.from('lost_items').select(columns, { count: 'exact' }).order('created_at', { ascending: false }).limit(200)
  let foundQuery = supabase.from('found_items').select(columns, { count: 'exact' }).order('created_at', { ascending: false }).limit(200)
  if (mine) { lostQuery = lostQuery.eq('user_id', user.id); foundQuery = foundQuery.eq('user_id', user.id) }
  const [lost, found, matches, recoveries] = await Promise.all([
    lostQuery,
    foundQuery,
    supabase.from('potential_matches').select('id', { count: 'exact', head: true }),
    supabase.from('recovery_records').select('id', { count: 'exact', head: true }),
  ])
  if (lost.error || found.error || matches.error || recoveries.error) return NextResponse.json({ error: 'Unable to load reports. Please try again.' }, { status: 500 })
  const rows = [...(lost.data ?? []).map(row => ({ ...row, type: 'Lost' as const })), ...(found.data ?? []).map(row => ({ ...row, type: 'Found' as const }))].sort((a, b) => b.created_at.localeCompare(a.created_at))
  const items = await Promise.all(rows.map(async row => {
    const photo = row.image_path ? (await supabase.storage.from('item-images').createSignedUrl(row.image_path, 3600)).data?.signedUrl : undefined
    return { id: row.id, title: row.title, description: row.description, date: row.incident_date, location: row.location, category: row.category, type: row.type, image: 0, photo, mine: row.user_id === user.id }
  }))
  return NextResponse.json({ items, stats: { lost: lost.count ?? 0, found: found.count ?? 0, matches: matches.count ?? 0, recoveries: recoveries.count ?? 0 } }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  let form: FormData
  try { form = await request.formData() } catch { return NextResponse.json({ error: 'Invalid report.' }, { status: 400 }) }
  const parsed = schema.safeParse(Object.fromEntries(['type', 'title', 'category', 'description', 'location', 'date'].map(key => [key, form.get(key)])))
  if (!parsed.success) return NextResponse.json({ error: 'Please check all report fields and try again.' }, { status: 400 })
  const file = form.get('photo')
  let imagePath: string | null = null
  if (file instanceof File && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Photos must be under 5 MB.' }, { status: 400 })
    const bytes = new Uint8Array(await file.arrayBuffer())
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    const png = [137,80,78,71,13,10,26,10].every((value, index) => bytes[index] === value)
    const webp = String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
    if (!jpeg && !png && !webp) return NextResponse.json({ error: 'Choose a valid JPG, PNG, or WEBP image.' }, { status: 400 })
    const ext = jpeg ? 'jpg' : png ? 'png' : 'webp'
    imagePath = `${user.id}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('item-images').upload(imagePath, bytes, { contentType: jpeg ? 'image/jpeg' : `image/${ext}`, upsert: false })
    if (error) return NextResponse.json({ error: 'Unable to upload your photo. Please try again.' }, { status: 500 })
  }
  const { type, date, ...details } = parsed.data
  const { error } = await supabase.from(type === 'Lost' ? 'lost_items' : 'found_items').insert({ ...details, user_id: user.id, incident_date: date, image_path: imagePath })
  if (error) {
    if (imagePath) await supabase.storage.from('item-images').remove([imagePath])
    return NextResponse.json({ error: 'Unable to save the report. Please try again.' }, { status: 500 })
  }
  return NextResponse.json({ success: true }, { status: 201 })
}
