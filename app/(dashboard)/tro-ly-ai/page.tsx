import { createClient } from '@/lib/supabase/server'
import ChatClient from './ChatClient'

export default async function TroLyAIPage() {
  const supabase = await createClient()
  const [{ data: countries }, { data: products }] = await Promise.all([
    supabase.from('countries').select('*').order('name_vi'),
    supabase.from('products').select('*').order('name_vi'),
  ])
  return <ChatClient countries={countries ?? []} products={products ?? []} />
}