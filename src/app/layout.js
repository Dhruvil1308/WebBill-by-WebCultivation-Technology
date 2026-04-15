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
            style: { border: '1px solid rgba(28, 28, 28, 0.2)', borderRadius: 12, fontFamily: 'Montserrat, sans-serif', boxShadow: 'none' },
            success: { iconTheme: { primary: '#00E676', secondary: '#1C1C1C' } },
          }} />
        </AppProvider>
      </body>
    </html>
  )
}
