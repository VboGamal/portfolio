import type { Metadata, Viewport } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { GoogleAnalytics } from '@/components/analytics'
import { SceneLayer } from '@/components/three/scene-layer'
import { NeonCursor, NeonProgress, SmoothScroll } from '@/components/fx'

export const metadata: Metadata = {
  title: 'Ahmad Gamal Eldin — Digital Marketing Strategist',
  description: 'Digital marketing strategy, performance media, and cinematic 3D storytelling by Ahmad Gamal Eldin.',
}

export const viewport: Viewport = {
  themeColor: '#05060c',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          <SceneLayer />
          <SmoothScroll />
          <NeonProgress />
          <NeonCursor />
          <div className="relative z-10">{children}</div>
        </ThemeProvider>
        <GoogleAnalytics />
      </body>
    </html>
  )
}
