import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cairo, Inter } from 'next/font/google'
import { LangProvider } from '@/components/providers/lang-provider'
import { CartProvider } from '@/components/providers/cart-provider'
import { getLang } from '@/lib/queries'
import './globals.css'

const cairo = Cairo({ subsets: ['arabic', 'latin'], variable: '--font-cairo', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: {
    default: 'ستوديو الطباعة الحرارية - سيدي بلعباس | Studio Impression Thermique',
    template: '%s | Studio Impression Thermique - Sidi Bel Abbès',
  },
  description:
    'طباعة حرارية على الأكواب، التيشيرتات، الكاسكيطات، المخدات والمزيد في سيدي بلعباس. أسعار واضحة، سعر جملة من 5 قطع، والدفع عند الاستلام في 58 ولاية.',
  keywords: ['طباعة', 'سيدي بلعباس', 'impression', 'mug personnalisé', 't-shirt', 'Algérie', 'paiement à la livraison'],
  generator: 'v0.app',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f9fc' },
    { media: '(prefers-color-scheme: dark)', color: '#121827' },
  ],
}

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}if(t==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})()`

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang()
  return (
    <html
      lang={lang}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={`${cairo.variable} ${inter.variable} bg-background`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <LangProvider lang={lang}>
          <CartProvider>{children}</CartProvider>
        </LangProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
