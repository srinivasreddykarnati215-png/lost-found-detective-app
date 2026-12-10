export type Report = {
  id: string
  user_id: string
  report_type: 'lost' | 'found'
  title: string
  category: string
  description: string
  location: string
  incident_date: string
  image_path: string | null
  status: 'open' | 'resolved' | 'closed'
  created_at: string
  photo?: string
}

export function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
