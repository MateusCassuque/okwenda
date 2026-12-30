import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { ToastProvider } from "@/components/providers/toast-provider";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Okwenda — Agência de Turismo em Lubango, Angola | Viagens nacionais",
    template: "%s | Okwenda",
  },
  description:
    "A Okwenda é a sua agência de turismo em Lubango, Huíla. Roteiros e pacotes nacionais, hotéis, transporte, guias e passagens aéreas com acompanhamento personalizado.",
  applicationName: "Okwenda",
  authors: [{ name: "Okwenda — Agência de Turismo" }],
  creator: "Okwenda — Agência de Turismo",
  formatDetection: { telephone: true, address: true, email: false },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#071C33",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen bg-ivory-50 font-sans text-ink-900 antialiased">
        <a
          href="#conteudo"
          className="sr-only z-[200] rounded-full bg-brand-amber px-5 py-3 text-sm font-bold text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Saltar para o conteúdo principal
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
