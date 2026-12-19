import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://ubsudhishna-ai.github.io/Interior-Design/'),
  title: 'RoomCraft AI — Interactive Interior Design Studio',
  description: 'Design your perfect space with AI-assisted room planning. Upload photos, configure dimensions, and generate ergonomic furniture layouts with an interactive 2D floor plan canvas.',
  keywords: ['interior design', 'room planner', 'floor plan', 'furniture layout', 'home design', 'AI design'],
  authors: [{ name: 'RoomCraft AI' }],
  creator: 'RoomCraft AI',
  publisher: 'RoomCraft AI',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://ubsudhishna-ai.github.io/Interior-Design/',
    siteName: 'RoomCraft AI',
    title: 'RoomCraft AI — Interactive Interior Design Studio',
    description: 'Design your perfect space with AI-assisted room planning.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'RoomCraft AI Studio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RoomCraft AI',
    description: 'Design your perfect space with AI-assisted room planning.',
    images: ['/og-image.png'],
  },
}

export const viewport: Viewport = {
  themeColor: '#FAF8F5',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  )
}