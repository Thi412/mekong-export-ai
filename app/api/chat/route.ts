import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
console.log('API KEY:', process.env.ANTHROPIC_API_KEY?.slice(0, 10))
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 })

  const { message, session_id, country_id, product_id } = await req.json()
  if (!message?.trim()) return NextResponse.json({ error: 'Tin nhắn trống' }, { status: 400 })

  // Lấy quy định liên quan từ DB
  let regQuery = supabase
    .from('regulations')
    .select('title_vi, description_vi, category, countries(name_vi), products(name_vi)')
    .eq('status', 'active')
  if (country_id) regQuery = regQuery.eq('country_id', country_id)
  if (product_id) regQuery = regQuery.eq('product_id', product_id)
  const { data: regs } = await regQuery.limit(8)

  // Lấy giới hạn thuốc BVTV
  let pestQuery = supabase
    .from('pesticide_limits')
    .select('pesticide_name_vi, maximum_residue_limit, unit, pre_harvest_interval_days, status')
  if (country_id) pestQuery = pestQuery.eq('country_id', country_id)
  if (product_id) pestQuery = pestQuery.eq('product_id', product_id)
  const { data: pests } = await pestQuery.limit(10)

  // Lấy kim loại nặng
  let metalQuery = supabase
    .from('heavy_metals')
    .select('metal_name_vi, limit_value, unit')
  if (country_id) metalQuery = metalQuery.eq('country_id', country_id)
  if (product_id) metalQuery = metalQuery.eq('product_id', product_id)
  const { data: metals } = await metalQuery.limit(6)

  // Cảnh báo mới nhất
  const { data: alertsData } = await supabase
    .from('alerts')
    .select('title_vi, severity')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(3)

  const context = `
CÁC QUY ĐỊNH HIỆN HÀNH:
${regs?.map(r => `- [${r.category}] ${(r as any).countries?.name_vi ?? ''} / ${(r as any).products?.name_vi ?? ''}: ${r.title_vi} — ${r.description_vi ?? ''}`).join('\n') || 'Không có dữ liệu'}

GIỚI HẠN DƯ LƯỢNG THUỐC BVTV:
${pests?.map(p => `- ${p.pesticide_name_vi}: MRL ${p.maximum_residue_limit} ${p.unit}, PHI: ${p.pre_harvest_interval_days ?? '?'} ngày [${p.status}]`).join('\n') || 'Không có dữ liệu'}

GIỚI HẠN KIM LOẠI NẶNG:
${metals?.map(m => `- ${m.metal_name_vi}: ≤ ${m.limit_value} ${m.unit}`).join('\n') || 'Không có dữ liệu'}

CẢNH BÁO MỚI:
${alertsData?.map(a => `- [${a.severity.toUpperCase()}] ${a.title_vi}`).join('\n') || 'Không có cảnh báo'}
`

  // Lịch sử hội thoại
  const sid = session_id ?? crypto.randomUUID()
  const { data: history } = await supabase
    .from('chat_history')
    .select('role, content')
    .eq('session_id', sid)
    .order('created_at', { ascending: true })
    .limit(16)

  const messages: { role: 'user' | 'assistant'; content: string }[] = [
    ...(history?.map(h => ({ role: h.role as 'user' | 'assistant', content: h.content })) ?? []),
    { role: 'user', content: message }
  ]

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5',   max_tokens: 1000,
    system: `Bạn là chuyên gia tư vấn xuất khẩu nông sản của hệ thống MEKONG EXPORT AI.

NHIỆM VỤ:
- Tư vấn tiêu chuẩn nhập khẩu, SPS, dư lượng thuốc BVTV, kim loại nặng
- Hướng dẫn truy xuất nguồn gốc và giấy tờ cần thiết
- Giải thích thuật ngữ kỹ thuật cho nông dân dễ hiểu

QUY TẮC:
1. Chỉ trả lời bằng TIẾNG VIỆT
2. Luôn trích dẫn nguồn (GACC, SFA, Cục BVTV...)
3. Không bịa đặt — nếu không chắc hãy nói rõ
4. Ngôn ngữ thân thiện, dễ hiểu với nông dân
5. Trả lời ngắn gọn, súc tích, dùng bullet points khi liệt kê

DỮ LIỆU HỆ THỐNG:
${context}`,
    messages,
  })

  const reply = response.content[0].type === 'text' ? response.content[0].text : ''

  // Lưu lịch sử
  await supabase.from('chat_history').insert([
    { user_id: user.id, session_id: sid, role: 'user', content: message },
    { user_id: user.id, session_id: sid, role: 'assistant', content: reply, sources: [] },
  ])

  return NextResponse.json({ reply, session_id: sid, sources: [] })
}