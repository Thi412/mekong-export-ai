import { createClient } from '@/lib/supabase/server'
import ReadinessClient from './ReadinessClient'

export default async function SanSangXKPage() {
  const supabase = await createClient()
  const [{ data: countries }, { data: products }] = await Promise.all([
    supabase.from('countries').select('*').order('name_vi'),
    supabase.from('products').select('*').order('name_vi'),
  ])
  return <ReadinessClient countries={countries ?? []} products={products ?? []} />
}