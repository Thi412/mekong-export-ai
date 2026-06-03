'use client'
import { useState } from 'react'
import { useReadiness } from '@/hooks/useReadiness'
import type { Country, Product } from '@/types'

const CHECKLIST = [
  { id: 'has_growing_code', label: '🗂️ Đã có mã vùng trồng được GACC/cơ quan phê duyệt', cat: 'traceability' },
  { id: 'has_packing_code', label: '📦 Đã có mã cơ sở đóng gói được cấp phép', cat: 'traceability' },
  { id: 'has_farm_records', label: '📔 Có nhật ký canh tác đầy đủ 90 ngày gần nhất', cat: 'traceability' },
  { id: 'no_quarantine',    label: '🔬 Không có sâu bệnh kiểm dịch trên vườn', cat: 'sps' },
  { id: 'pesticide_ok',     label: '🧪 Chỉ dùng thuốc BVTV trong danh mục cho phép', cat: 'sps' },
  { id: 'phi_observed',     label: '📅 Tuân thủ thời gian cách ly (PHI) trước thu hoạch', cat: 'sps' },
  { id: 'has_phyto',        label: '📄 Có Giấy chứng nhận kiểm dịch thực vật', cat: 'docs' },
  { id: 'has_co',           label: '📄 Có Giấy chứng nhận xuất xứ C/O', cat: 'docs' },
  { id: 'has_contract',     label: '📑 Có hợp đồng xuất khẩu hợp lệ', cat: 'docs' },
  { id: 'heavy_metal_test', label: '⚗️ Đã xét nghiệm kim loại nặng trong 6 tháng gần nhất', cat: 'compliance' },
  { id: 'pesticide_test',   label: '🧪 Đã xét nghiệm dư lượng thuốc BVTV', cat: 'compliance' },
  { id: 'labeling_ok',      label: '🏷️ Nhãn mác đúng theo quy định thị trường đích', cat: 'compliance' },
]

const GRADE = {
  green:  { color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200',  label: '✅ Sẵn sàng xuất khẩu' },
  yellow: { color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', label: '⚠️ Cần cải thiện thêm' },
  red:    { color: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200',    label: '❌ Chưa đủ điều kiện' },
}

interface Props { countries: Country[]; products: Product[] }

export default function ReadinessClient({ countries, products }: Props) {
  const [countryId, setCountryId] = useState(countries[0]?.id ?? '')
  const [productId, setProductId] = useState(products[0]?.id ?? '')
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const { score, loading, calculate } = useReadiness()

  const toggle = (id: string) => setAnswers(a => ({ ...a, [id]: !a[id] }))
  const checkedCount = Object.values(answers).filter(Boolean).length

  async function handleCalculate() {
    await calculate(countryId, productId, answers)
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
  }

  const scoreData = score ? [
    { label: 'Truy xuất nguồn gốc', val: score.traceability_score,   icon: '🗂️' },
    { label: 'Tiêu chuẩn SPS',      val: score.sps_score,            icon: '🔬' },
    { label: 'Hồ sơ chứng từ',      val: score.documentation_score,  icon: '📄' },
    { label: 'Tuân thủ quy định',   val: score.compliance_score,     icon: '✅' },
  ] : []

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-green-800">🎯 Sẵn sàng Xuất khẩu</h1>
        <p className="text-sm text-gray-500 mt-1">Đánh giá điều kiện xuất khẩu dựa trên tiêu chuẩn thị trường</p>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap gap-3">
        <select className="select flex-1 min-w-40" value={countryId} onChange={e => setCountryId(e.target.value)}>
          {countries.map(c => <option key={c.id} value={c.id}>{c.flag} {c.name_vi}</option>)}
        </select>
        <select className="select flex-1 min-w-40" value={productId} onChange={e => setProductId(e.target.value)}>
          {products.map(p => <option key={p.id} value={p.id}>{p.name_vi}</option>)}
        </select>
      </div>

      {/* Checklist */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-green-800">📋 Danh sách kiểm tra</h2>
          <span className="text-sm text-gray-500">{checkedCount}/{CHECKLIST.length} hoàn thành</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
          <div className="bg-green-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${(checkedCount / CHECKLIST.length) * 100}%` }} />
        </div>
        <div className="space-y-2">
          {CHECKLIST.map(item => (
            <label key={item.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input type="checkbox" checked={!!answers[item.id]} onChange={() => toggle(item.id)}
                className="w-5 h-5 rounded accent-green-600 cursor-pointer" />
              <span className={`text-sm flex-1 ${answers[item.id] ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <button onClick={handleCalculate} disabled={loading} className="btn-primary w-full py-3 text-base disabled:opacity-50">
        {loading ? '⏳ AI đang tính toán...' : '🤖 Tính điểm sẵn sàng xuất khẩu'}
      </button>

      {/* Score result */}
      {score && (() => {
        const g = GRADE[score.grade]
        return (
          <div className="space-y-4">
            <div className={`card text-center border-2 ${g.border} ${g.bg}`}>
              <div className={`text-7xl font-black ${g.color}`}>{score.total_score}</div>
              <div className="text-gray-400 text-sm mb-1">/ 100 điểm</div>
              <div className={`text-lg font-bold ${g.color}`}>{g.label}</div>
            </div>

            <div className="card space-y-3">
              <h3 className="font-bold text-green-800">📊 Chi tiết điểm số</h3>
              {scoreData.map(s => (
                <div key={s.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{s.icon} {s.label}</span>
                    <span className={`font-bold ${s.val >= 75 ? 'text-green-600' : s.val >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {s.val}/100
                    </span>
                  </div>
                  <div className="bg-gray-100 rounded-full h-2.5">
                    <div className={`h-2.5 rounded-full transition-all duration-700
                      ${s.val >= 75 ? 'bg-green-500' : s.val >= 50 ? 'bg-yellow-400' : 'bg-red-400'}`}
                      style={{ width: `${s.val}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {score.recommendations?.length > 0 && (
              <div className="card border border-yellow-200 bg-yellow-50">
                <h3 className="font-bold text-yellow-800 mb-3">💡 Khuyến nghị cải thiện</h3>
                <ul className="space-y-2">
                  {score.recommendations.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-yellow-800">
                      <span className="text-yellow-500 mt-0.5 shrink-0">→</span> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      })()}
    </div>
  )
}