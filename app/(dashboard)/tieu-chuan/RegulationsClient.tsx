'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Country, Product } from '@/types'

interface Props {
  countries: Country[]
  products: Product[]
}

export default function RegulationsClient({ countries, products }: Props) {
  const [countryId, setCountryId] = useState(countries[0]?.id ?? '')
  const [productId, setProductId] = useState(products[0]?.id ?? '')
  const [tab, setTab] = useState<'regulations' | 'pesticides' | 'metals'>('regulations')
  const [regs, setRegs] = useState<any[]>([])
  const [pests, setPests] = useState<any[]>([])
  const [metals, setMetals] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!countryId || !productId) return
    setLoading(true)
    const supabase = createClient()
    Promise.all([
      supabase.from('regulations').select('*').eq('country_id', countryId).eq('product_id', productId).eq('status', 'active'),
      supabase.from('pesticide_limits').select('*').eq('country_id', countryId).eq('product_id', productId),
      supabase.from('heavy_metals').select('*').eq('country_id', countryId).eq('product_id', productId),
    ]).then(([r, p, m]) => {
      setRegs(r.data ?? [])
      setPests(p.data ?? [])
      setMetals(m.data ?? [])
      setLoading(false)
    })
  }, [countryId, productId])

  const selCountry = countries.find(c => c.id === countryId)
  const selProduct = products.find(p => p.id === productId)

  const grouped = regs.reduce((acc, r) => {
    if (!acc[r.category]) acc[r.category] = []
    acc[r.category].push(r)
    return acc
  }, {} as Record<string, any[]>)

  const CAT_ICON: Record<string, string> = {
    SPS: '🔬', Pesticide: '🧪', HeavyMetal: '⚗️',
    Traceability: '🗂️', Certificate: '📄',
    ImportPermit: '📋', Packaging: '📦', Labeling: '🏷️',
  }
  const CAT_LABEL: Record<string, string> = {
    SPS: 'Kiểm dịch thực vật', Pesticide: 'Thuốc BVTV',
    HeavyMetal: 'Kim loại nặng', Traceability: 'Truy xuất nguồn gốc',
    Certificate: 'Chứng nhận', ImportPermit: 'Giấy phép NK',
    Packaging: 'Đóng gói', Labeling: 'Nhãn mác',
  }
  const STATUS_COLOR: Record<string, string> = {
    allowed: 'bg-green-100 text-green-700',
    restricted: 'bg-yellow-100 text-yellow-700',
    banned: 'bg-red-100 text-red-700',
  }
  const STATUS_LABEL: Record<string, string> = {
    allowed: '✅ Cho phép', restricted: '⚠️ Hạn chế', banned: '❌ Cấm'
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-green-800">📋 Tiêu chuẩn nhập khẩu</h1>
        <p className="text-sm text-gray-500 mt-1">Tra cứu quy định SPS, dư lượng thuốc BVTV, kim loại nặng theo thị trường</p>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap gap-4">
        <div className="flex-1 min-w-48">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">🌏 Thị trường</label>
          <select className="select" value={countryId} onChange={e => setCountryId(e.target.value)}>
            {countries.map(c => <option key={c.id} value={c.id}>{c.flag} {c.name_vi}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-48">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">🌿 Sản phẩm</label>
          <select className="select" value={productId} onChange={e => setProductId(e.target.value)}>
            {products.map(p => <option key={p.id} value={p.id}>{p.name_vi}</option>)}
          </select>
        </div>
      </div>

      {/* Context banner */}
      <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center gap-3">
        <span className="text-2xl">{selCountry?.flag}</span>
        <span className="font-semibold text-green-800">{selProduct?.name_vi}</span>
        <span className="text-gray-400">→</span>
        <span className="font-semibold text-green-800">{selCountry?.name_vi}</span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { key: 'regulations', label: '📋 Quy định', count: regs.length },
          { key: 'pesticides', label: '🧪 Thuốc BVTV', count: pests.length },
          { key: 'metals', label: '⚗️ Kim loại nặng', count: metals.length },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all
              ${tab === t.key ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.label}
            {t.count > 0 && (
              <span className="ml-1 bg-green-100 text-green-700 text-xs px-1.5 py-0.5 rounded-full">{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {loading && (
        <div className="card text-center py-8 text-gray-400">⏳ Đang tải dữ liệu...</div>
      )}

      {/* REGULATIONS */}
      {!loading && tab === 'regulations' && (
        Object.keys(grouped).length === 0
          ? <div className="card text-center py-12"><div className="text-4xl mb-3">🔍</div><div className="text-gray-500">Chưa có dữ liệu</div></div>
          : <div className="space-y-4">
              {Object.entries(grouped).map(([cat, items]) => (
                <div key={cat} className="card">
                  <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                    <span className="text-xl">{CAT_ICON[cat] ?? '📌'}</span>
                    {CAT_LABEL[cat] ?? cat}
                  </h3>
                  <div className="space-y-2">
                    {(items as any[]).map((r: any) => (
                      <div key={r.id} className="border border-green-100 rounded-lg p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-medium text-sm text-gray-800">{r.title_vi}</div>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${r.mandatory ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'}`}>
                            {r.mandatory ? 'Bắt buộc' : 'Khuyến nghị'}
                          </span>
                        </div>
                        {r.description_vi && <p className="text-xs text-gray-500 mt-1.5">{r.description_vi}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
      )}

      {/* PESTICIDES */}
      {!loading && tab === 'pesticides' && (
        pests.length === 0
          ? <div className="card text-center py-12"><div className="text-4xl mb-3">🔍</div><div className="text-gray-500">Chưa có dữ liệu</div></div>
          : <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-green-50 text-green-800">
                    <th className="text-left px-3 py-2">Tên thuốc</th>
                    <th className="text-center px-3 py-2">MRL (mg/kg)</th>
                    <th className="text-center px-3 py-2">PHI (ngày)</th>
                    <th className="text-center px-3 py-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {pests.map((p: any, i: number) => (
                    <tr key={p.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-3 py-2.5 font-medium">{p.pesticide_name_vi ?? p.pesticide_name}</td>
                      <td className="px-3 py-2.5 text-center font-mono text-green-700">{p.maximum_residue_limit ?? '—'}</td>
                      <td className="px-3 py-2.5 text-center">{p.pre_harvest_interval_days ? `${p.pre_harvest_interval_days} ngày` : '—'}</td>
                      <td className="px-3 py-2.5 text-center">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[p.status]}`}>
                          {STATUS_LABEL[p.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
      )}

      {/* METALS */}
      {!loading && tab === 'metals' && (
        metals.length === 0
          ? <div className="card text-center py-12"><div className="text-4xl mb-3">🔍</div><div className="text-gray-500">Chưa có dữ liệu</div></div>
          : <div className="card">
              <div className="grid gap-3 sm:grid-cols-2">
                {metals.map((m: any) => (
                  <div key={m.id} className="border border-orange-100 bg-orange-50/30 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-800">{m.metal_name_vi ?? m.metal_name}</span>
                      {m.mandatory_testing && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Bắt buộc xét nghiệm</span>
                      )}
                    </div>
                    <div className="text-2xl font-bold text-orange-600 mt-1">
                      ≤ {m.limit_value} <span className="text-sm font-normal text-gray-500">{m.unit}</span>
                    </div>
                    {m.source && <div className="text-xs text-gray-400 mt-1">Nguồn: {m.source}</div>}
                  </div>
                ))}
              </div>
            </div>
      )}
    </div>
  )
}