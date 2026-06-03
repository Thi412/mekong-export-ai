'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import type { Profile } from '@/types'
import MobileNav from './MobileNav'

interface Props { user: User; profile: Profile | null }

const ROLE_LABELS: Record<string, string> = {
  farmer:      '👨‍🌾 Nông dân',
  cooperative: '🏢 HTX',
  exporter:    '🚢 Xuất khẩu',
  government:  '🏛️ Cán bộ',
  consultant:  '💼 Tư vấn',
}

export default function Header({ user, profile }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/dang-nhap')
    router.refresh()
  }

  return (
    <header className="bg-white border-b border-green-100 px-4 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <MobileNav />
        <div className="hidden md:block">
          <div className="text-xs text-gray-400">Xin chào,</div>
          <div className="text-sm font-semibold text-green-800">
            {profile?.full_name ?? user.email}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Alerts bell */}
        <button className="relative p-2 rounded-lg hover:bg-green-50 transition-colors">
          <span className="text-xl">🔔</span>
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
            3
          </span>
        </button>

        {/* Profile dropdown */}
        <div className="relative">
          <button onClick={() => setOpen(!open)}
            className="flex items-center gap-2 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors">
            <div className="w-7 h-7 bg-green-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
              {(profile?.full_name ?? user.email ?? 'U')[0].toUpperCase()}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-gray-700 truncate max-w-24">
                {profile?.full_name ?? 'Người dùng'}
              </div>
              <div className="text-xs text-gray-400">
                {ROLE_LABELS[profile?.role ?? 'farmer']}
              </div>
            </div>
            <span className="text-gray-400 text-xs">▾</span>
          </button>

          {open && (
            <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
              <div className="px-3 py-2 border-b border-gray-100">
                <div className="text-xs font-semibold text-gray-700">{profile?.full_name}</div>
                <div className="text-xs text-gray-400">{user.email}</div>
              </div>
              <button onClick={() => { setOpen(false); router.push('/ho-so') }}
                className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-2">
                <span>👤</span> Hồ sơ
              </button>
              <button onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                <span>🚪</span> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}