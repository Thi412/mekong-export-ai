'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/tong-quan',    icon: '📊', label: 'Tổng quan' },
  { href: '/tieu-chuan',   icon: '📋', label: 'Tiêu chuẩn NK' },
  { href: '/tro-ly-ai',    icon: '🤖', label: 'Trợ lý AI' },
  { href: '/nhat-ky',      icon: '📔', label: 'Nhật ký' },
  { href: '/san-sang-xk',  icon: '🎯', label: 'Sẵn sàng XK' },
  { href: '/canh-bao',     icon: '🚨', label: 'Cảnh báo' },
  { href: '/qr-truy-xuat', icon: '📱', label: 'QR Truy xuất' },
]

export default function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      <button onClick={() => setOpen(true)} className="md:hidden p-2 rounded-lg hover:bg-green-50">
        <div className="space-y-1">
          <span className="block w-5 h-0.5 bg-gray-600" />
          <span className="block w-5 h-0.5 bg-gray-600" />
          <span className="block w-5 h-0.5 bg-gray-600" />
        </div>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl">
            <div className="p-4 border-b border-green-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🌾</span>
                <span className="font-bold text-green-800 text-sm">MEKONG EXPORT AI</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-gray-400 text-xl">✕</button>
            </div>
            <nav className="p-3 space-y-1">
              {NAV.map(item => (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium
                    ${pathname === item.href ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-green-50'}`}>
                  <span className="text-xl">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}