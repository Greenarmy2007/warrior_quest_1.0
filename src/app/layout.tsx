import type { Metadata, Viewport } from "next";
import { Inter as FontSans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileBottomNav, MobileHeader } from "@/components/layout/mobile-nav";
import { HabitProvider } from "@/contexts/habit-context";

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: "Warrior Quest | Master Your Discipline",
  description: "The premium, cyber-aesthetic habit tracker designed for high performers. Track streaks, earn XP, and conquer your strategic goals.",
  keywords: ["habit tracker", "productivity", "discipline", "gamified habits", "daily routine"],
  authors: [{ name: "Warrior Quest Team" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Warrior Quest",
  },
  openGraph: {
    title: "Warrior Quest | Master Your Discipline",
    description: "The premium, cyber-aesthetic habit tracker designed for high performers.",
    url: "https://warriorquest.app",
    siteName: "Warrior Quest",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "Warrior Quest Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Warrior Quest | Master Your Discipline",
    description: "The premium, cyber-aesthetic habit tracker designed for high performers.",
    images: ["/icon-512.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn("min-h-screen bg-background font-sans antialiased selection:bg-cyan-500/30 touch-manipulation", fontSans.variable)}>
        <HabitProvider>
          {/* Desktop Sidebar */}
          <AppSidebar />

          {/* Mobile Header */}
          <MobileHeader />

          {/* Main Content */}
          <main className="md:pl-72 min-h-screen relative z-10 w-full transition-[padding] duration-300 pt-14 pb-20 md:pt-0 md:pb-0">
            {children}
          </main>

          {/* Mobile Bottom Navigation */}
          <MobileBottomNav />
        </HabitProvider>
      </body>
    </html>
  );
}
