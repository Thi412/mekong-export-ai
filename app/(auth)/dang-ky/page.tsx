'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const ROLES = [
  { value: 'farmer',      label: '👨‍🌾 Nông dân' },
  { value: 'cooperative', label: '🏢 Hợp tác xã' },
  { value: 'exporter',    label: '🚢 Doanh nghiệp xuất khẩu' },
  { value: 'government',  label: '🏛️ Cán bộ nhà nước' },
  { value: 'consultant',  label: '💼 Chuyên gia tư vấn' },
]

const PROVINCES = [
  'An Giang','Bến Tre','Cà Mau','Cần Thơ','Đồng Tháp',
  'Hậu Giang','Kiên Giang','Long An','Sóc Trăng',
  'Tiền Giang','Trà Vinh','Vĩnh Long',
]

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    full_name: '', email: '', password: '',
    phone: '', role: 'farmer', province: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(k: string, v: string) {
    setForm(f => ({ ...f, [k]: v }))
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.full_name } }
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: form.full_name,
        phone: form.phone,
        role: form.role,
        province: form.province,
      })
    }

    router.push('/tong-quan')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🌾</div>
          <h1 className="text-xl font-bold text-green-800">Đăng ký tài khoản</h1>
          <p className="text-xs text-gray-500">MEKONG EXPORT AI</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên *</label>
            <input className="input" placeholder="Nguyễn Văn An"
              value={form.full_name} onChange={e => update('full_name', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input type="email" className="input" placeholder="email@example.com"
              value={form.email} onChange={e => update('email', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu *</label>
            <input type="password" className="input" placeholder="Ít nhất 8 ký tự"
              value={form.password} onChange={e => update('password', e.target.value)} required minLength={8} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
            <input className="input" placeholder="0909 xxx xxx"
              value={form.phone} onChange={e => update('phone', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò *</label>
            <select className="select" value={form.role} onChange={e => update('role', e.target.value)}>
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tỉnh/Thành phố</label>
            <select className="select" value={form.province} onChange={e => update('province', e.target.value)}>
              <option value="">-- Chọn tỉnh --</option>
              {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
              ⚠️ {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
            {loading ? '⏳ Đang đăng ký...' : '✅ Tạo tài khoản'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Đã có tài khoản?{' '}
          <Link href="/dang-nhap" className="text-green-600 font-semibold hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  )
}