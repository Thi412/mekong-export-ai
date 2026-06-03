'use client'
import { useState } from 'react'
import type { Country, Product } from '@/types'

interface Props { countries: Country[]; products: Product[] }

export default function QRClient({ countries, products }: Props) {
  const [form, setForm] = useState({
    farmer_name: '', farm_name: '', farm_address: '',
    harvest_date: '', packing_house: '',
    product_id: '', country_id: '',
  })
  const [qrUrl, setQrUrl] = useState('')
  const [batchCode, setBatchCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<any[]>([])

  function update(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function generate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      // Generate QR using canvas
      const QRCode = (await import('qrcode')).default
      const url = await QRCode.toDataURL(JSON.stringify(data.qr_data), {
        width: 300, margin: 2,
        color: { dark: '#14532d', light: '#ffffff' }
      })
      setQrUrl(url)
      setBatchCode(data.batch_code)
      setHistory(h => [data, ...h])
    } catch (e: any) {
      alert('Lỗi: ' + e.message)
    }
    setLoading(false)
  }

  function downloadQR() {
    const a = document.createElement('a')
    a.href = qrUrl
    a.download = `QR-${batchCode}.png`
    a.click()
  }

  const selProduct = products.find(p => p.id === form.product_id)
  const selCountry = countries.find(c => c.id === form.country_id)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-green-800">📱 QR Truy xuất nguồn gốc</h1>
        <p className="text-sm text-gray-500 mt-1">Tạo mã QR cho từng lô hàng với đầy đủ thông tin truy xuất</p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Form */}
        <form onSubmit={generate} className="card space-y-3">
          <h2 className="font-bold text-green-800">📝 Thông tin lô hàng</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">🌿 Sản phẩm</label>
              <select className="select text-sm" value={form.product_id}
                onChange={e => update('product_id', e.target.value)} required>
                <option value="">-- Chọn --</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name_vi}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">🌏 Thị trường</label>
              <select className="select text-sm" value={form.country_id}
                onChange={e => update('country_id', e.target.value)}>
                <option value="">-- Chọn --</option>
                {countries.map(c => <option key={c.id} value={c.id}>{c.flag} {c.name_vi}</option>)}
              </select>
            </div>
          </div>

          {[
            { key: 'farmer_name',  label: '👨‍🌾 Tên nông dân / HTX', placeholder: 'Nguyễn Văn An' },
            { key: 'farm_name',    label: '🌳 Tên vườn / trang trại', placeholder: 'Vườn sầu riêng Cái Mơn' },
            { key: 'farm_address', label: '📍 Địa chỉ vườn', placeholder: 'Xã Cái Mơn, Bến Tre' },
            { key: 'packing_house',label: '📦 Cơ sở đóng gói', placeholder: 'HTX Bến Tre Xanh' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
              <input className="input text-sm" placeholder={f.placeholder} required
                value={(form as any)[f.key]} onChange={e => update(f.key, e.target.value)} />
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">📅 Ngày thu hoạch</label>
            <input type="date" className="input text-sm" required
              value={form.harvest_date} onChange={e => update('harvest_date', e.target.value)} />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm">
            {loading ? '⏳ Đang tạo...' : '✨ Tạo mã QR'}
          </button>
        </form>

        {/* QR Preview */}
        <div className="card flex flex-col items-center justify-center min-h-64">
          {!qrUrl ? (
            <div className="text-center">
              <div className="text-6xl mb-3 opacity-30">📱</div>
              <div className="text-gray-400 text-sm">Điền thông tin và tạo mã QR</div>
            </div>
          ) : (
            <div className="text-center space-y-3">
              <div className="bg-green-50 border-4 border-green-200 rounded-2xl p-4 inline-block">
                <img src={qrUrl} alt="QR Code" className="w-52 h-52" />
              </div>
              <div className="font-mono text-sm font-bold text-green-700 bg-green-50 px-3 py-1 rounded-lg">
                {batchCode}
              </div>
              {selProduct && selCountry && (
                <div className="text-sm text-gray-500">
                  {selProduct.name_vi} → {selCountry.flag} {selCountry.name_vi}
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={downloadQR} className="btn-primary text-sm px-4 py-2">
                  📥 Tải xuống PNG
                </button>
                <button onClick={() => window.print()} className="btn-secondary text-sm px-4 py-2">
                  🖨️ In
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="card">
          <h2 className="font-bold text-green-800 mb-3">📜 Lịch sử tạo mã QR</h2>
          <div className="space-y-2">
            {history.map((h, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg border border-gray-100 hover:bg-gray-50">
                <span className="text-2xl">📦</span>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{h.farmer_name} — {h.farm_name}</div>
                  <div className="text-xs text-gray-400">{h.batch_code}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}