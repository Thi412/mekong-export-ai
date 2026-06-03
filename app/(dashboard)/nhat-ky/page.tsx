import { createClient } from '@/lib/supabase/server'
import LogbookClient from './LogbookClient'

export default async function NhatKyPage() {
  const supabase = await createClient()
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('name_vi')
  return <LogbookClient products={products ?? []} />
}