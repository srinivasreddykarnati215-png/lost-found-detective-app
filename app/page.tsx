import AppShell from '@/components/app-shell'
import { AuthForm } from '@/components/auth-form'
import { createClient } from '@/lib/supabase/server'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user ? <AppShell userId={user.id} email={user.email ?? ''} /> : <AuthForm />
}
