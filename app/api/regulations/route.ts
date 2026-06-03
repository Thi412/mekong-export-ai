import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { searchParams } = new URL(req.url)
  const country_id = searchParams.get('country_id')
  const product_id = searchParams.get('product_id')
  const category   = searchParams.get('category')

  let q = supabase
    .from('regulations')
    .select('*, countries(*), products(*)')
    .eq('status', 'active')

  if (country_id) q = q.eq('country_id', country_id)
  if (product_id) q = q.eq('product_id', product_id)
  if (category)   q = q.eq('category', category)

  const { data, error } = await q.order('category')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}