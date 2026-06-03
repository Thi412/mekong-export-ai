import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 })

  const body = await req.json()
  const batch_code = `MEK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`

  const qr_data = {
    ...body,
    batch_code,
    system: 'MEKONG EXPORT AI',
    verify_url: `${process.env.NEXT_PUBLIC_APP_URL}/truy-xuat/${batch_code}`,
    generated_at: new Date().toISOString(),
  }

  const { data, error } = await supabase
    .from('qr_codes')
    .insert({
      ...body,
      user_id: user.id,
      batch_code,
      qr_data,
    })
    .select('*, products(*), countries(*)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 })

  const { data, error } = await supabase
    .from('qr_codes')
    .select('*, products(*), countries(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}