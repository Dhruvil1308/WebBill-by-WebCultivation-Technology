import { AppProvider } from '@/context/AppContext'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata = {
  title: 'WebBill — Restaurant OS',
  description: 'Smart restaurant billing and management by WebCultivation Technology',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body>
        <AppProvider>
          {children}
          <Toaster position="top-right" toastOptions={{
            style: { border: '2px solid #0A0A0A', borderRadius: 0, fontFamily: 'Space Grotesk', boxShadow: '4px 4px 0 #0A0A0A' },
            success: { iconTheme: { primary: '#00FF88', secondary: '#0A0A0A' } },
          }} />
        </AppProvider>
      </body>
    </html>
  )
}
