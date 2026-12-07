import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  title: "ستوديو الطباعة الحرارية - سيدي بلعباس | Studio d'impression thermique",
  description: "طباعة حرارية مخصصة على الأكواب، التيشيرتات، الكاسكيطات والمزيد في سيدي بلعباس. الدفع عند الاستلام فقط. Impression thermique personnalisée à Sidi Bel Abbès. Paiement à la livraison.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"),
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${inter.variable} ${cairo.variable} antialiased min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
