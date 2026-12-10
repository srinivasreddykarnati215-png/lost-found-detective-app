import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'The Lost & Found Detective',
  description: 'A little help finding your way back to what matters. A campus lost and found community.',
}
export const viewport: Viewport = { themeColor: '#f7f8fc', colorScheme: 'light' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className={`${geist.className} font-sans antialiased`}>{children}</body></html>
}
