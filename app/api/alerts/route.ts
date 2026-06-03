import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { searchParams } = new URL(req.url)
  const severity = searchParams.get('severity')

  let q = supabase
    .from('alerts')
    .select('*, countries(*), products(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (severity) q = q.eq('severity', severity)

  const { data, error } = await q.limit(50)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}