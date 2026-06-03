import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

async function getStats() {
  const supabase = await createClient()
  const [profiles, alerts, regs] = await Promise.all([
    supabase.from('profiles').select('role'),
    supabase.from('alerts').select('severity').eq('is_active', true),
    supabase.from('regulations').select('id', { count: 'exact' }),
  ])
  return {
    farmers:      profiles.data?.filter(p => p.role === 'farmer').length ?? 0,
    cooperatives: profiles.data?.filter(p => p.role === 'cooperative').length ?? 0,
    exporters:    profiles.data?.filter(p => p.role === 'exporter').length ?? 0,
    alerts:       alerts.data?.length ?? 0,
    critical:     alerts.data?.filter(a => a.severity === 'critical').length ?? 0,
    regulations:  regs.count ?? 0,
  }
}

async function getRecentAlerts() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('alerts')
    .select('*, countries(*), products(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(4)
  return data ?? []
}

const SEV_COLOR: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  high:     'bg-orange-100 text-orange-700 border-orange-200',
  medium:   'bg-yellow-100 text-yellow-700 border-yellow-200',
  low:      'bg-gray-100 text-gray-600 border-gray-200',
}
const SEV_LABEL: Record<string, string> = {
  critical: 'Nguy cấp', high: 'Cao', medium: 'Trung bình', low: 'Thấp'
}

export default async function DashboardPage() {
  const [stats, recentAlerts] = await Promise.all([getStats(), getRecentAlerts()])

  const cards = [
    { label: 'Nông dân',        value: stats.farmers,      icon: '👨‍🌾', color: 'border-blue-400',   bg: 'bg-blue-50',   text: 'text-blue-700' },
    { label: 'Hợp tác xã',      value: stats.cooperatives, icon: '🏢', color: 'border-purple-400', bg: 'bg-purple-50', text: 'text-purple-700' },
    { label: 'Doanh nghiệp XK', value: stats.exporters,    icon: '🚢', color: 'border-cyan-400',   bg: 'bg-cyan-50',   text: 'text-cyan-700' },
    { label: 'Cảnh báo',        value: stats.alerts,       icon: '🚨', color: 'border-red-400',    bg: 'bg-red-50',    text: 'text-red-700' },
    { label: 'Quy định trong DB',value: stats.regulations, icon: '📋', color: 'border-green-400',  bg: 'bg-green-50',  text: 'text-green-700' },
  ]

  const markets = [
    { name: '🇨🇳 Trung Quốc', pct: 85 },
    { name: '🇸🇬 Singapore',  pct: 62 },
    { name: '🇲🇾 Malaysia',   pct: 48 },
    { name: '🇹🇭 Thái Lan',   pct: 31 },
    { name: '🇮🇩 Indonesia',  pct: 22 },
  ]

  const quickLinks = [
    { href: '/tieu-chuan',  icon: '📋', label: 'Tra cứu tiêu chuẩn', desc: 'SPS, MRL, giấy tờ' },
    { href: '/tro-ly-ai',   icon: '🤖', label: 'Hỏi trợ lý AI',      desc: 'Tư vấn xuất khẩu' },
    { href: '/nhat-ky',     icon: '📔', label: 'Ghi nhật ký',         desc: 'Canh tác hôm nay' },
    { href: '/san-sang-xk', icon: '🎯', label: 'Kiểm tra sẵn sàng',  desc: 'Đánh giá điều kiện' },
    { href: '/qr-truy-xuat',icon: '📱', label: 'Tạo mã QR',          desc: 'Truy xuất nguồn gốc' },
    { href: '/canh-bao',    icon: '🚨', label: 'Xem cảnh báo',       desc: `${stats.alerts} cảnh báo mới` },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">🌾</span>
          <div>
            <h1 className="text-xl font-bold">MEKONG EXPORT AI</h1>
            <p className="text-green-100 text-sm">Hệ thống tư vấn xuất khẩu nông sản Đồng bằng sông Cửu Long</p>
          </div>
        </div>
        {stats.critical > 0 && (
          <div className="mt-3 bg-white/20 rounded-lg px-4 py-2 text-sm flex items-center gap-2">
            <span>⚠️</span>
            <span>Có <strong>{stats.critical}</strong> cảnh báo nguy cấp —{' '}
              <Link href="/canh-bao" className="underline font-semibold">Xem ngay</Link>
            </span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {cards.map(c => (
          <div key={c.label} className={`card border-t-4 ${c.color}`}>
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${c.bg} text-xl mb-2`}>
              {c.icon}
            </div>
            <div className={`text-2xl font-bold ${c.text}`}>{c.value.toLocaleString('vi-VN')}</div>
            <div className="text-xs text-gray-500 mt-0.5">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Quick links */}
        <div className="card">
          <h2 className="font-bold text-green-800 mb-4 flex items-center gap-2">
            <span>⚡</span> Truy cập nhanh
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {quickLinks.map(l => (
              <Link key={l.href} href={l.href}
                className="flex items-start gap-2 p-3 rounded-lg hover:bg-green-50 border border-green-100 transition-colors group">
                <span className="text-xl mt-0.5">{l.icon}</span>
                <div>
                  <div className="text-sm font-semibold text-green-800 group-hover:text-green-600">{l.label}</div>
                  <div className="text-xs text-gray-400">{l.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Top markets */}
        <div className="card">
          <h2 className="font-bold text-green-800 mb-4 flex items-center gap-2">
            <span>🌏</span> Top thị trường xuất khẩu
          </h2>
          <div className="space-y-3">
            {markets.map(m => (
              <div key={m.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">{m.name}</span>
                  <span className="font-semibold text-green-700">{m.pct}%</span>
                </div>
                <div className="bg-gray-100 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${m.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent alerts */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-green-800 flex items-center gap-2">
            <span>🚨</span> Cảnh báo mới nhất
          </h2>
          <Link href="/canh-bao" className="text-xs text-green-600 hover:underline font-medium">
            Xem tất cả →
          </Link>
        </div>
        {recentAlerts.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">Không có cảnh báo</p>
        ) : (
          <div className="space-y-2">
            {recentAlerts.map((a: any) => (
              <div key={a.id} className={`flex items-start gap-3 p-3 rounded-lg border ${SEV_COLOR[a.severity]}`}>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${SEV_COLOR[a.severity]}`}>
                  {SEV_LABEL[a.severity]}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{a.title_vi}</div>
                  {(a.countries || a.products) && (
                    <div className="text-xs text-gray-500 mt-0.5">
                      {a.countries?.name_vi} {a.products ? `• ${a.products.name_vi}` : ''}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}