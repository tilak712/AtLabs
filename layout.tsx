import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ATLabs - AI Pharmaceutical & Peptide Research Assistant",
  description: "Your uncensored AI-powered research assistant for peptides, pharmaceuticals, anti-aging protocols, and biohacking. Get real information without the corporate filter.",
  keywords: ["ATLabs", "peptides", "pharmaceuticals", "biohacking", "anti-aging", "research", "AI assistant", "BPC-157", "CJC-1295"],
  authors: [{ name: "ATLabs Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "ATLabs - AI Pharmaceutical Research",
    description: "Uncensored AI-powered research assistant for peptides and pharmaceuticals",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ATLabs",
    description: "AI Pharmaceutical & Peptide Research Assistant",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0a0a0a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0a0a0a] text-white min-h-screen`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
