import { createClient } from '@/lib/supabase/server'

const SEV_CONFIG = {
  critical: { label: 'Nguy cấp', color: 'bg-red-100 text-red-700 border-red-300',       left: 'border-l-red-500',    bg: 'bg-red-50' },
  high:     { label: 'Cao',      color: 'bg-orange-100 text-orange-700 border-orange-300', left: 'border-l-orange-500', bg: 'bg-orange-50/50' },
  medium:   { label: 'Trung bình', color: 'bg-yellow-100 text-yellow-700 border-yellow-300', left: 'border-l-yellow-500', bg: 'bg-yellow-50/50' },
  low:      { label: 'Thấp',     color: 'bg-gray-100 text-gray-600 border-gray-300',     left: 'border-l-gray-400',   bg: 'bg-gray-50/50' },
} as const

export default async function CanhBaoPage() {
  const supabase = await createClient()
  const { data: alerts } = await supabase
    .from('alerts')
    .select('*, countries(*), products(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  const grouped = (alerts ?? []).reduce((acc, a) => {
    if (!acc[a.severity]) acc[a.severity] = []
    acc[a.severity].push(a)
    return acc
  }, {} as Record<string, any[]>)

  const counts = {
    critical: grouped.critical?.length ?? 0,
    high:     grouped.high?.length ?? 0,
    medium:   grouped.medium?.length ?? 0,
    low:      grouped.low?.length ?? 0,
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-green-800">🚨 Trung tâm Cảnh báo</h1>
        <p className="text-sm text-gray-500 mt-1">Cập nhật mới nhất từ GACC, SFA, Cục BVTV và các cơ quan quản lý</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(SEV_CONFIG).map(([sev, cfg]) => (
          <div key={sev} className={`card border-l-4 ${cfg.left}`}>
            <div className={`text-2xl font-bold ${counts[sev as keyof typeof counts] > 0 ? cfg.color.split(' ')[1] : 'text-gray-400'}`}>
              {counts[sev as keyof typeof counts]}
            </div>
            <div className="text-xs text-gray-500">{cfg.label}</div>
          </div>
        ))}
      </div>

      {/* Alerts by severity */}
      {(['critical', 'high', 'medium', 'low'] as const).map(sev => {
        const items = grouped[sev] ?? []
        if (items.length === 0) return null
        const cfg = SEV_CONFIG[sev]
        return (
          <div key={sev}>
            <h2 className="font-bold text-gray-700 mb-2 flex items-center gap-2">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${cfg.color}`}>
                {cfg.label}
              </span>
              <span className="text-gray-400 text-sm">{items.length} cảnh báo</span>
            </h2>
            <div className="space-y-2">
              {items.map((a: any) => (
                <div key={a.id} className={`card border-l-4 ${cfg.left} ${cfg.bg}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-gray-800">{a.title_vi}</div>
                      {a.description_vi && (
                        <div className="text-xs text-gray-600 mt-1.5 leading-relaxed">{a.description_vi}</div>
                      )}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {a.countries?.name_vi && (
                          <span className="text-xs bg-white border rounded-full px-2 py-0.5 text-gray-600">
                            {a.countries.flag} {a.countries.name_vi}
                          </span>
                        )}
                        {a.products?.name_vi && (
                          <span className="text-xs bg-white border rounded-full px-2 py-0.5 text-gray-600">
                            🌿 {a.products.name_vi}
                          </span>
                        )}
                        {a.source && (
                          <span className="text-xs text-gray-400">📡 {a.source}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 whitespace-nowrap shrink-0">
                      {new Date(a.created_at).toLocaleDateString('vi-VN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {(alerts?.length ?? 0) === 0 && (
        <div className="card text-center py-12">
          <div className="text-4xl mb-3">✅</div>
          <div className="text-gray-500 font-medium">Không có cảnh báo nào</div>
        </div>
      )}
    </div>
  )
}