import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: "Isa's Lees- & Rekenavontuur",
  description: 'Een speelse leer-app voor Isa om lezen en rekenen te oefenen',
  viewport: 'width=device-width, initial-scale=1, user-scalable=no',
  themeColor: '#ff69b4',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="nl">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Isa's Avontuur" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
      </head>
      <body suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  )
}