import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

const APP_URL = 'https://signal.erfanansari.com'

export const metadata: Metadata = {
  title: 'Signal Spectrum',
  description:
    'Visualize convolution, filtering, custom equations, and time-domain operations. An interactive educational tool for signals & systems.',
  metadataBase: new URL(APP_URL),
  openGraph: {
    title: 'Signal Spectrum – Interactive Signal Processing',
    description:
      'Visualize convolution, filtering, custom equations, and time-domain operations. An interactive educational tool for signals & systems.',
    url: APP_URL,
    siteName: 'Signal Spectrum',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Signal Spectrum – Interactive Signal Processing',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Signal Spectrum – Interactive Signal Processing',
    description:
      'Visualize convolution, filtering, custom equations, and time-domain operations. An interactive educational tool for signals & systems.',
    images: ['/opengraph-image'],
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Signal Spectrum',
  },
  icons: {
    apple: '/apple-touch-icon.png',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/fav.png" />
        <link rel="manifest" href="/manifest.json" />

        {/* Apple Touch Icons for iOS */}
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=4" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=4" />
        <link rel="apple-touch-icon" sizes="120x120" href="/icon-120.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icon-152.png" />
        <link rel="apple-touch-icon" sizes="167x167" href="/icon-167.png" />

        {/* PWA Meta Tags */}
        <meta name="theme-color" content="#475569" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Signal Spectrum" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="Signal Spectrum" />

        {/* iOS Splash Screen */}
        <meta name="apple-mobile-web-app-title" content="Signal Spectrum" />
        <meta name="format-detection" content="telephone=no" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('SW registered: ', registration);
                    })
                    .catch(function(registrationError) {
                      console.log('SW registration failed: ', registrationError);
                    });
                });
              }
            `,
          }}
        />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
