'use client'
import { useState, useRef } from 'react'
import { useFarmLogs } from '@/hooks/useFarmLogs'
import type { Product, FarmLog } from '@/types'

interface Props { products: Product[] }

export default function LogbookClient({ products }: Props) {
  const { data: logs, loading, addLog, deleteLog } = useFarmLogs()
  const [text, setText] = useState('')
  const [productId, setProductId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [showManual, setShowManual] = useState(false)
  const [manual, setManual] = useState({
    log_date: new Date().toISOString().split('T')[0],
    activity: '', chemical: '', quantity: '', area_hectares: '', notes: ''
  })
  const recognitionRef = useRef<any>(null)

  function startRecording() {
    const SpeechRecognition = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Trình duyệt không hỗ trợ nhận giọng nói. Vui lòng nhập văn bản.')
      return
    }
    const rec = new SpeechRecognition()
    rec.lang = 'vi-VN'
    rec.continuous = false
    rec.interimResults = false
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript
      setText(prev => prev + (prev ? ' ' : '') + transcript)
    }
    rec.onend = () => setIsRecording(false)
    rec.onerror = () => setIsRecording(false)
    recognitionRef.current = rec
    rec.start()
    setIsRecording(true)
  }

  function stopRecording() {
    recognitionRef.current?.stop()
    setIsRecording(false)
  }

  async function handleAISubmit() {
    if (!text.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/voice-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, product_id: productId || undefined }),
      })
      if (res.ok) {
        setText('')
        await addLog({} as any)
      }
    } catch {}
    setSubmitting(false)
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!manual.activity.trim()) return
    setSubmitting(true)
    await addLog({
      log_date: manual.log_date,
      activity: manual.activity,
      chemical: manual.chemical || null,
      quantity: manual.quantity || null,
      area_hectares: manual.area_hectares ? parseFloat(manual.area_hectares) : null,
      notes: manual.notes || null,
      product_id: productId || null,
    } as any)
    setManual({
      log_date: new Date().toISOString().split('T')[0],
      activity: '', chemical: '', quantity: '', area_hectares: '', notes: ''
    })
    setShowManual(false)
    setSubmitting(false)
  }

  const grouped = logs.reduce((acc, log) => {
    const month = log.log_date.slice(0, 7)
    if (!acc[month]) acc[month] = []
    acc[month].push(log)
    return acc
  }, {} as Record<string, FarmLog[]>)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-green-800">📔 Nhật ký Canh tác</h1>
        <p className="text-sm text-gray-500 mt-1">Ghi lại hoạt động canh tác bằng giọng nói hoặc văn bản</p>
      </div>

      {/* Input section */}
      <div className="card space-y-4">
        <div className="flex gap-3 flex-wrap">
          <select className="select flex-1 min-w-40" value={productId} onChange={e => setProductId(e.target.value)}>
            <option value="">🌿 Chọn sản phẩm (tuỳ chọn)</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name_vi}</option>)}
          </select>
          <button onClick={() => setShowManual(!showManual)} className="btn-secondary text-sm px-3">
            ✏️ {showManual ? 'Ẩn nhập thủ công' : 'Nhập thủ công'}
          </button>
        </div>

        {!showManual && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              🎙️ Mô tả hoạt động canh tác hôm nay
            </label>
            <textarea value={text} onChange={e => setText(e.target.value)} rows={3}
              placeholder='Ví dụ: "Hôm nay tôi phun thuốc Ridomil trên 3 công sầu riêng, liều 500ml mỗi hecta"'
              className="input resize-none" />
            <div className="flex gap-2 mt-2">
              <button onClick={isRecording ? stopRecording : startRecording}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all
                  ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>
                {isRecording ? '⏹ Dừng ghi âm' : '🎙️ Ghi âm'}
              </button>
              <button onClick={handleAISubmit} disabled={submitting || !text.trim()}
                className="btn-primary text-sm flex items-center gap-2 disabled:opacity-50">
                {submitting ? '⏳ AI đang xử lý...' : '✨ AI Trích xuất & Lưu'}
              </button>
            </div>
            <div className="mt-2 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">
              💡 AI sẽ tự động nhận diện: ngày tháng, hoạt động, tên thuốc, liều lượng, diện tích
            </div>
          </div>
        )}

        {showManual && (
          <form onSubmit={handleManualSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">📅 Ngày</label>
                <input type="date" className="input" value={manual.log_date}
                  onChange={e => setManual(m => ({ ...m, log_date: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">📐 Diện tích (ha)</label>
                <input type="number" step="0.1" className="input" placeholder="1.5"
                  value={manual.area_hectares}
                  onChange={e => setManual(m => ({ ...m, area_hectares: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">⚙️ Hoạt động *</label>
              <input className="input" placeholder="Phun thuốc, bón phân, thu hoạch..." required
                value={manual.activity} onChange={e => setManual(m => ({ ...m, activity: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">🧪 Tên thuốc/phân</label>
                <input className="input" placeholder="Ridomil, NPK..."
                  value={manual.chemical} onChange={e => setManual(m => ({ ...m, chemical: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">⚖️ Liều lượng</label>
                <input className="input" placeholder="500ml/ha..."
                  value={manual.quantity} onChange={e => setManual(m => ({ ...m, quantity: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">📝 Ghi chú</label>
              <input className="input" placeholder="Thời tiết, tình trạng cây..."
                value={manual.notes} onChange={e => setManual(m => ({ ...m, notes: e.target.value }))} />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary text-sm">
              {submitting ? '⏳ Đang lưu...' : '💾 Lưu nhật ký'}
            </button>
          </form>
        )}
      </div>

      {/* Log list */}
      <div>
        <h2 className="font-bold text-green-800 mb-3 flex items-center gap-2">
          📅 Lịch sử canh tác
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{logs.length} ghi chú</span>
        </h2>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => <div key={i} className="card h-16 animate-pulse bg-gray-100" />)}
          </div>
        ) : logs.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-4xl mb-3">📔</div>
            <div className="text-gray-500 font-medium">Chưa có nhật ký nào</div>
            <div className="text-sm text-gray-400 mt-1">Bắt đầu ghi lại hoạt động canh tác hôm nay</div>
          </div>
        ) : (
          Object.entries(grouped).map(([month, monthLogs]) => (
            <div key={month} className="mb-5">
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">
                📅 Tháng {month.slice(5)}/{month.slice(0, 4)}
              </div>
              <div className="space-y-2">
                {monthLogs.map(log => (
                  <div key={log.id} className="card flex gap-3 hover:shadow-md transition-shadow">
                    <div className="bg-green-50 rounded-lg px-3 py-2 text-center min-w-14 shrink-0">
                      <div className="text-xs text-gray-400">{log.log_date.slice(5, 7)}/{log.log_date.slice(0, 4)}</div>
                      <div className="text-2xl font-bold text-green-600">{log.log_date.slice(8, 10)}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-gray-800">{log.activity}</div>
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1">
                        {log.chemical && <span className="text-xs text-gray-500">🧪 {log.chemical}</span>}
                        {log.quantity && <span className="text-xs text-gray-500">⚖️ {log.quantity}</span>}
                        {log.area_hectares && <span className="text-xs text-gray-500">📐 {log.area_hectares} ha</span>}
                        {(log as any).products?.name_vi && <span className="text-xs text-green-600">🌿 {(log as any).products.name_vi}</span>}
                      </div>
                      {log.notes && <div className="text-xs text-gray-400 mt-1">📝 {log.notes}</div>}
                    </div>
                    <button onClick={() => deleteLog(log.id)}
                      className="text-gray-300 hover:text-red-400 transition-colors text-lg shrink-0 self-start">
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}