import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const name = typeof user.user_metadata?.display_name === 'string' ? user.user_metadata.display_name.slice(0, 100) : ''
        await supabase.from('profiles').upsert({ id: user.id, display_name: name }, { onConflict: 'id', ignoreDuplicates: true })
      }
      return NextResponse.redirect(new URL('/', request.url))
    }
  }
  return NextResponse.redirect(new URL('/?authError=confirmation', request.url))
}
