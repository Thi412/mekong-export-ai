import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 })

  const { text, product_id } = await req.json()
  if (!text?.trim()) return NextResponse.json({ error: 'Văn bản trống' }, { status: 400 })

  const today = new Date().toISOString().split('T')[0]

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 400,
    system: `Bạn là hệ thống trích xuất dữ liệu nhật ký canh tác nông nghiệp.
Trích xuất thông tin từ văn bản và trả về JSON THUẦN TÚY (không markdown, không backtick):
{
  "log_date": "YYYY-MM-DD hoặc null (mặc định hôm nay: ${today})",
  "activity": "mô tả hoạt động chính",
  "chemical": "tên hóa chất/thuốc BVTV hoặc null",
  "quantity": "số lượng kèm đơn vị hoặc null",
  "area_hectares": số thực hoặc null,
  "notes": "ghi chú thêm hoặc null"
}`,
    messages: [{ role: 'user', content: text }],
  })

  const raw = response.content[0].type === 'text' ? response.content[0].text : '{}'
  let parsed: any = {}
  try {
    parsed = JSON.parse(raw.replace(/```[a-z]*\n?/g, '').trim())
  } catch {}

  const { data, error } = await supabase
    .from('farm_logs')
    .insert({
      user_id: user.id,
      log_date: parsed.log_date ?? today,
      activity: parsed.activity ?? text,
      chemical: parsed.chemical ?? null,
      quantity: parsed.quantity ?? null,
      area_hectares: parsed.area_hectares ?? null,
      notes: parsed.notes ?? null,
      raw_voice_text: text,
      product_id: product_id ?? null,
    })
    .select('*, products(*)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ log: data, parsed })
}