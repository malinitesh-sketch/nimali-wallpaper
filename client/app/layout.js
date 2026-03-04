import './globals.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'NIMALI - Premium Wallpapers | Where Screens Come Alive',
  description: 'Discover thousands of high-quality wallpapers. Free downloads in 4K, HD. Nature, Gaming, Anime, Cars & more.',
  keywords: 'wallpapers, 4K, HD, nature, gaming, anime, cars, minimal, AMOLED',
  openGraph: {
    title: 'NIMALI - Premium Wallpapers',
    description: 'Where Screens Come Alive',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NIMALI - Premium Wallpapers',
    description: 'Where Screens Come Alive',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
