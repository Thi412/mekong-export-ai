import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 })

  const { country_id, product_id, answers } = await req.json()

  const { data: regs } = await supabase
    .from('regulations')
    .select('category, title_vi, mandatory')
    .eq('country_id', country_id)
    .eq('product_id', product_id)

  const { data: country } = await supabase
    .from('countries')
    .select('name_vi')
    .eq('id', country_id)
    .single()

  const { data: product } = await supabase
    .from('products')
    .select('name_vi')
    .eq('id', product_id)
    .single()

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 600,
    system: `Tính điểm sẵn sàng xuất khẩu dựa trên câu trả lời. Trả về JSON THUẦN TÚY:
{
  "traceability_score": 0-100,
  "sps_score": 0-100,
  "documentation_score": 0-100,
  "compliance_score": 0-100,
  "total_score": 0-100,
  "grade": "green|yellow|red",
  "recommendations": ["khuyến nghị 1 bằng tiếng Việt", "khuyến nghị 2", "khuyến nghị 3"]
}
Quy tắc grade: tổng ≥75 = green, 50-74 = yellow, <50 = red`,
    messages: [{
      role: 'user',
      content: `Sản phẩm: ${product?.name_vi}, Thị trường: ${country?.name_vi}
Quy định áp dụng: ${JSON.stringify(regs)}
Câu trả lời của nông dân: ${JSON.stringify(answers)}`
    }],
  })

  const raw = response.content[0].type === 'text' ? response.content[0].text : '{}'
  let scores: any = {}
  try {
    scores = JSON.parse(raw.replace(/```[a-z]*\n?/g, '').trim())
  } catch {}

  const { data, error } = await supabase
    .from('readiness_scores')
    .insert({
      user_id: user.id,
      country_id,
      product_id,
      traceability_score: scores.traceability_score ?? 0,
      sps_score: scores.sps_score ?? 0,
      documentation_score: scores.documentation_score ?? 0,
      compliance_score: scores.compliance_score ?? 0,
      total_score: scores.total_score ?? 0,
      grade: scores.grade ?? 'red',
      recommendations: scores.recommendations ?? [],
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}