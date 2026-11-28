import './globals.css'

export const metadata = {
  title: 'Gekko Internal',
  description: 'Internal company portal for Gekko Digital',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
