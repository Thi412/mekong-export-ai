import { createClient } from '@/lib/supabase/server'
import RegulationsClient from './RegulationsClient'

export default async function TieuChuanPage() {
  const supabase = await createClient()
  const [{ data: countries }, { data: products }] = await Promise.all([
    supabase.from('countries').select('*').order('name_vi'),
    supabase.from('products').select('*').order('name_vi'),
  ])
  return <RegulationsClient countries={countries ?? []} products={products ?? []} />
}