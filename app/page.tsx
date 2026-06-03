import Link from 'next/link'

const FEATURES = [
  { icon: '📋', title: 'Tiêu chuẩn nhập khẩu', desc: 'Tra cứu đầy đủ quy định SPS, MRL, giấy tờ cho 6 thị trường và 6 loại nông sản ĐBSCL' },
  { icon: '🤖', title: 'Trợ lý AI thông minh', desc: 'Chat với AI chuyên gia 24/7, tư vấn xuất khẩu dựa trên dữ liệu quy định chính thức' },
  { icon: '📔', title: 'Nhật ký giọng nói', desc: 'Ghi nhật ký canh tác bằng giọng nói tiếng Việt — AI tự động trích xuất và lưu trữ' },
  { icon: '🎯', title: 'Điểm sẵn sàng XK', desc: 'AI đánh giá điều kiện xuất khẩu và đưa ra khuyến nghị cụ thể để cải thiện' },
  { icon: '🚨', title: 'Cảnh báo xuất khẩu', desc: 'Nhận ngay cảnh báo về quy định mới, tạm dừng nhập khẩu từ GACC, SFA, Cục BVTV' },
  { icon: '📱', title: 'QR Truy xuất nguồn gốc', desc: 'Tạo mã QR cho từng lô hàng với đầy đủ thông tin nông dân, vườn, thu hoạch' },
]

const MARKETS = [
  { flag: '🇨🇳', name: 'Trung Quốc', note: 'GACC, GB 2763, GB 2762' },
  { flag: '🇸🇬', name: 'Singapore',  note: 'SFA, Sale of Food Act' },
  { flag: '🇲🇾', name: 'Malaysia',   note: 'DOA, Pesticides Act' },
  { flag: '🇹🇭', name: 'Thái Lan',   note: 'FDA Thailand' },
  { flag: '🇮🇩', name: 'Indonesia',  note: 'BPOM, Kementan' },
  { flag: '🇻🇳', name: 'Việt Nam',   note: 'Cục BVTV, Bộ NN&PTNT' },
]

const PRODUCTS = ['🌾 Sầu riêng', '🥭 Xoài', '🍈 Mít', '🐉 Thanh long', '🥥 Dừa', '🍊 Bưởi']

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur border-b border-green-100 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌾</span>
            <span className="font-bold text-green-800">MEKONG EXPORT AI</span>
          </div>
          <div className="flex gap-2">
            <Link href="/dang-nhap" className="text-sm text-green-700 hover:text-green-800 font-medium px-3 py-1.5">
              Đăng nhập
            </Link>
            <Link href="/dang-ky" className="btn-primary text-sm px-4 py-1.5">
              Dùng miễn phí
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-16 bg-gradient-to-br from-green-50 via-emerald-50 to-white px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-5">
            🆕 Cập nhật quy định GACC Trung Quốc 2024
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-green-900 leading-tight mb-4">
            Xuất khẩu nông sản<br />
            <span className="text-green-500">thông minh hơn</span>
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            Hệ thống AI giúp nông dân, HTX và doanh nghiệp ĐBSCL tra cứu tiêu chuẩn nhập khẩu,
            kiểm tra dư lượng thuốc BVTV, truy xuất nguồn gốc và nhận cảnh báo xuất khẩu.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/dang-ky" className="btn-primary text-base px-8 py-3">
              🚀 Bắt đầu miễn phí
            </Link>
            <Link href="/dang-nhap" className="btn-secondary text-base px-8 py-3">
              📱 Đăng nhập
            </Link>
          </div>
          <p className="text-xs text-gray-400 mt-4">✅ Miễn phí • 🔒 Bảo mật • 🌐 Tiếng Việt</p>
        </div>
      </section>

      {/* Products & Markets */}
      <section className="py-12 bg-white px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="font-bold text-green-800 mb-4 text-lg">🌿 Nông sản ĐBSCL được hỗ trợ</h2>
              <div className="flex flex-wrap gap-2">
                {PRODUCTS.map(p => (
                  <span key={p} className="bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-1.5 rounded-full font-medium">
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-bold text-green-800 mb-4 text-lg">🌏 Thị trường nhập khẩu</h2>
              <div className="grid grid-cols-2 gap-2">
                {MARKETS.map(m => (
                  <div key={m.name} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
                    <span className="text-xl">{m.flag}</span>
                    <div>
                      <div className="text-sm font-semibold text-gray-800">{m.name}</div>
                      <div className="text-xs text-gray-400">{m.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-green-50 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-green-900 mb-8">Tính năng hệ thống</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(f => (
              <div key={f.title} className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-3xl mb-3">{f.icon}</div>
                <div className="font-bold text-green-800 mb-1">{f.title}</div>
                <div className="text-sm text-gray-500 leading-relaxed">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-green-600 to-emerald-500 px-4 text-center text-white">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-black mb-4">Bắt đầu xuất khẩu đúng chuẩn ngay hôm nay</h2>
          <p className="text-green-100 mb-8">Miễn phí cho nông dân và hợp tác xã. Không cần thẻ tín dụng.</p>
          <Link href="/dang-ky"
            className="bg-white text-green-700 font-bold px-8 py-3 rounded-xl text-base hover:bg-green-50 transition-colors inline-block">
            🌾 Đăng ký ngay — Miễn phí
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-green-900 text-green-200 py-8 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-2xl">🌾</span>
            <span className="font-bold text-white">MEKONG EXPORT AI</span>
          </div>
          <p className="text-sm opacity-70">Hệ thống tư vấn xuất khẩu nông sản Đồng bằng sông Cửu Long</p>
          <div className="flex justify-center gap-4 mt-3 text-xs opacity-60">
            <span>📡 Nguồn: GACC · SFA · Cục BVTV · DOA Malaysia</span>
          </div>
        </div>
      </footer>
    </div>
  )
}