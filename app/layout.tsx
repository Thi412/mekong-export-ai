import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin', 'vietnamese'] })

export const metadata: Metadata = {
  title: 'MEKONG EXPORT AI — Tư vấn xuất khẩu nông sản',
  description: 'Hệ thống tư vấn xuất khẩu nông sản Đồng bằng sông Cửu Long. Tra cứu tiêu chuẩn SPS, dư lượng thuốc BVTV, truy xuất nguồn gốc.',
  keywords: 'xuất khẩu nông sản, SPS, tiêu chuẩn nhập khẩu, ĐBSCL, sầu riêng, GACC',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}