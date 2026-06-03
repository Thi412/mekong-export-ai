'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/tong-quan',      icon: '📊', label: 'Tổng quan' },
  { href: '/tieu-chuan',     icon: '📋', label: 'Tiêu chuẩn NK' },
  { href: '/tro-ly-ai',      icon: '🤖', label: 'Trợ lý AI' },
  { href: '/nhat-ky',        icon: '📔', label: 'Nhật ký canh tác' },
  { href: '/san-sang-xk',    icon: '🎯', label: 'Sẵn sàng XK' },
  { href: '/canh-bao',       icon: '🚨', label: 'Cảnh báo' },
  { href: '/qr-truy-xuat',   icon: '📱', label: 'QR Truy xuất' },
]

export default function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-green-100 shadow-sm">
      {/* Logo */}
      <div className="p-5 border-b border-green-100">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🌾</span>
          <div>
            <div className="font-bold text-green-800 text-sm leading-tight">MEKONG EXPORT AI</div>
            <div className="text-xs text-gray-400">Xuất khẩu nông sản ĐBSCL</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(item => {
          const active = pathname === item.href
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                ${active
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
                }`}>
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-green-100">
        <div className="bg-green-50 rounded-lg p-3 text-xs text-green-700">
          <div className="font-semibold mb-1">📡 Nguồn dữ liệu</div>
          <div className="text-gray-500 space-y-0.5">
            <div>• GACC Trung Quốc</div>
            <div>• Singapore Food Agency</div>
            <div>• Cục BVTV Việt Nam</div>
            <div>• Malaysia DOA</div>
          </div>
        </div>
      </div>
    </aside>
  )
}