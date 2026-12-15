import React from "react";
import type { Metadata, Viewport } from "next";
import { AppThemeProvider } from "@presentation/shared/ui/AppThemeProvider";
import PortfolioAnalyticsTracker from "@presentation/features/portfolio/components/PortfolioAnalyticsTracker";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cikal Chievo Arment | IT & Multimedia Enthusiast",
  description:
    "Portfolio of Cikal Chievo Arment: VR game programming in Unity, hardware-integrated simulators, and IT infrastructure engineering from Batam, Indonesia.",
  keywords: [
    "Cikal Chievo Arment",
    "Game Programmer",
    "VR Developer",
    "Unity 3D",
    "Systems Engineer",
    "IT Support",
    "Next.js",
    "TypeScript",
    "Batam",
    "Indonesia",
  ],
  authors: [{ name: "Cikal Chievo Arment" }],
  icons: {
    icon: "/images/logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#111315" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Poppins:wght@400;500;600;700;800&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body className="min-h-[100dvh] font-sans antialiased bg-[#F6F4EF] text-[#141619] dark:bg-[#111315] dark:text-[#F3F2EE] selection:bg-[#B83B14]/20 selection:text-[#141619] dark:selection:bg-[#E85D2F]/30 dark:selection:text-[#F3F2EE] overflow-x-clip">
        <AppThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          <PortfolioAnalyticsTracker />
          {children}
        </AppThemeProvider>
      </body>
    </html>
  );
}
