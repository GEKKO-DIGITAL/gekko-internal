import './globals.css'
import { Providers } from './providers.jsx'

export const metadata = {
  title: 'Gekko Internal',
  description: 'Internal company portal for Gekko Digital',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
