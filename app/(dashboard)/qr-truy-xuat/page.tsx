import { createClient } from '@/lib/supabase/server'
import QRClient from './QRClient'

export default async function QRPage() {
  const supabase = await createClient()
  const [{ data: countries }, { data: products }] = await Promise.all([
    supabase.from('countries').select('*').order('name_vi'),
    supabase.from('products').select('*').order('name_vi'),
  ])
  return <QRClient countries={countries ?? []} products={products ?? []} />
}