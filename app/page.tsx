import AppShell from '@/components/app-shell'
import { AuthForm } from '@/components/auth-form'
import { createClient } from '@/lib/supabase/server'

export default async function Page({ searchParams }: { searchParams: Promise<{ authError?: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { authError } = await searchParams
  return user ? <AppShell userId={user.id} email={user.email ?? ''} /> : <AuthForm confirmationError={authError === 'confirmation'} />
}
