import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { SessionProvider } from "@/components/providers/session-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SIDESA - Sistem Informasi Desa/Kelurahan Kampung 6 Kota Tarakan",
  description:
    "Sistem Informasi Pelayanan Administrasi dan Profil Desa/Kelurahan Kampung 6 Kota Tarakan. Layanan administrasi digital untuk masyarakat.",
  keywords: [
    "SIDESA",
    "Sistem Informasi Desa",
    "Kelurahan Kampung 6",
    "Kota Tarakan",
    "Pelayanan Administrasi",
    "E-Government",
  ],
  authors: [{ name: "Kelurahan Kampung 6 Kota Tarakan" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "SIDESA - Sistem Informasi Desa/Kelurahan Kampung 6 Kota Tarakan",
    description:
      "Sistem Informasi Pelayanan Administrasi dan Profil Desa/Kelurahan Kampung 6 Kota Tarakan",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${inter.variable} antialiased bg-background text-foreground font-sans`}>
        <SessionProvider>
          {children}
        </SessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
