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
  title: "SIDESA - Sistem Informasi Desa/Kelurahan Sukamaju",
  description:
    "Sistem Informasi Pelayanan Administrasi dan Profil Desa/Kelurahan Sukamaju. Layanan administrasi digital untuk masyarakat.",
  keywords: [
    "SIDESA",
    "Sistem Informasi Desa",
    "Kelurahan Sukamaju",
    "Pelayanan Administrasi",
    "E-Government",
  ],
  authors: [{ name: "Kelurahan Sukamaju" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "SIDESA - Sistem Informasi Desa/Kelurahan Sukamaju",
    description:
      "Sistem Informasi Pelayanan Administrasi dan Profil Desa/Kelurahan Sukamaju",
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
