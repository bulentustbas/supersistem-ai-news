import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Supersistem - AI Haberleri ve Teknoloji Takibi",
  description: "Yapay zeka dünyasındaki en güncel haberler, gelişmeler ve analizler. AI teknolojilerini takip edin.",
  keywords: ["yapay zeka", "AI", "haberler", "teknoloji", "makine öğrenmesi", "üretken AI"],
  authors: [{ name: "Supersistem" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Supersistem - AI Haberleri ve Teknoloji Takibi",
    description: "Yapay zeka dünyasındaki en güncel haberler",
    siteName: "Supersistem",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground`}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
