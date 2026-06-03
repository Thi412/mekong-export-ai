'use client'
import { useState, useRef, useEffect } from 'react'
import type { Country, Product } from '@/types'

const QUICK_QUESTIONS = [
  '🥭 Xuất xoài sang Trung Quốc cần gì?',
  '⚗️ Cadmium là gì? Giới hạn bao nhiêu?',
  '📄 Cần những giấy tờ gì để xuất khẩu?',
  '🧪 Chlorpyrifos có được dùng không?',
  '📅 Phun thuốc bao lâu thì được thu hoạch?',
  '🏷️ Mã vùng trồng là gì? Đăng ký ở đâu?',
]

interface Msg {
  role: 'user' | 'assistant'
  content: string
}

interface Props {
  countries: Country[]
  products: Product[]
}

export default function ChatClient({ countries, products }: Props) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content: '👋 Xin chào! Tôi là Trợ lý Xuất khẩu MEKONG AI.\n\nTôi có thể giúp bạn:\n• Tra cứu tiêu chuẩn nhập khẩu các nước\n• Kiểm tra dư lượng thuốc BVTV và kim loại nặng\n• Tư vấn giấy tờ và quy trình xuất khẩu\n• Giải thích các khái niệm kỹ thuật\n\nHãy hỏi tôi bất cứ điều gì! 🌾',
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string>()
  const [countryId, setCountryId] = useState('')
  const [productId, setProductId] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(msg: string) {
    if (!msg.trim() || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: msg }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          session_id: sessionId,
          country_id: countryId || undefined,
          product_id: productId || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSessionId(data.session_id)
      setMessages(m => [...m, { role: 'assistant', content: data.reply }])
    } catch (e: any) {
      setMessages(m => [...m, { role: 'assistant', content: `⚠️ Lỗi: ${e.message}. Vui lòng thử lại.` }])
    }
    setLoading(false)
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  function formatMsg(text: string) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n•/g, '<br/>•')
      .replace(/\n/g, '<br/>')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-green-800">🤖 Trợ lý Xuất khẩu AI</h1>
        <p className="text-sm text-gray-500 mt-1">Hỏi về tiêu chuẩn nhập khẩu, thuốc BVTV, giấy tờ xuất khẩu</p>
      </div>

      {/* Context filters */}
      <div className="card mb-3 flex flex-wrap gap-3 items-center py-3">
        <span className="text-xs font-semibold text-gray-500">🎯 Ngữ cảnh:</span>
        <select className="select flex-1 min-w-36 text-xs py-1.5" value={countryId} onChange={e => setCountryId(e.target.value)}>
          <option value="">🌏 Tất cả thị trường</option>
          {countries.map(c => <option key={c.id} value={c.id}>{c.flag} {c.name_vi}</option>)}
        </select>
        <select className="select flex-1 min-w-36 text-xs py-1.5" value={productId} onChange={e => setProductId(e.target.value)}>
          <option value="">🌿 Tất cả sản phẩm</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name_vi}</option>)}
        </select>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto card mb-3 space-y-4 py-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm
              ${m.role === 'user' ? 'bg-green-600 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
              {m.role === 'user' ? '👤' : '🌾'}
            </div>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                ${m.role === 'user'
                  ? 'bg-green-600 text-white rounded-tr-sm'
                  : 'bg-gray-50 border border-gray-100 text-gray-800 rounded-tl-sm'
                }`}
              dangerouslySetInnerHTML={{ __html: formatMsg(m.content) }}
            />
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-sm">🌾</div>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-green-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick questions */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-3">
        {QUICK_QUESTIONS.map(q => (
          <button key={q} onClick={() => send(q)}
            className="shrink-0 text-xs bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 px-3 py-1.5 rounded-full transition-colors">
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="card flex gap-2 py-2">
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(input)}
          placeholder="Hỏi về xuất khẩu nông sản..."
          disabled={loading}
          className="flex-1 border-0 outline-none text-sm bg-transparent text-gray-800 placeholder-gray-400"
        />
        <button onClick={() => send(input)} disabled={loading || !input.trim()}
          className="btn-primary px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed shrink-0">
          {loading ? '⏳' : '➤ Gửi'}
        </button>
      </div>

      <p className="text-xs text-center text-gray-400 mt-2">
        AI có thể mắc lỗi. Luôn xác minh với cơ quan chức năng trước khi xuất khẩu.
      </p>
    </div>
  )
}