import React from "react";
import type { Metadata, Viewport } from "next";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { AppThemeProvider } from "@presentation/shared/ui/AppThemeProvider";
import PortfolioAnalyticsTracker from "@presentation/features/portfolio/components/PortfolioAnalyticsTracker";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cikal Chievo Arment | IT & Multimedia Enthusiast",
  description:
    "Portfolio of Cikal Chievo Arment: Multimedia Engineering Technology graduate & IT Programmer building Website, Mobile, Game, and Simulator applications in Batam, Indonesia.",
  keywords: [
    "Cikal Chievo Arment",
    "IT Programmer",
    "Software Developer",
    "Web Developer",
    "Mobile Developer",
    "Game Programmer",
    "Simulator Developer",
    "Next.js",
    "Spring Boot Kotlin",
    "Flutter",
    "Unity 3D",
    "TypeScript",
    "Batam",
    "Indonesia",
  ],
  authors: [{ name: "Cikal Chievo Arment" }],
  icons: {
    icon: [
      { url: "/brand/cs-mark-avatar.svg", type: "image/svg+xml" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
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
    <html lang="en" data-scroll-behavior="smooth" {...mantineHtmlProps} className="scroll-smooth">
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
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
