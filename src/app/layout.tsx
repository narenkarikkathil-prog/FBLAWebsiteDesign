import type { Metadata } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";
import { SunroomProvider } from "@/context/SunroomContext";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { StatusAlertBanner } from "@/components/alerts/StatusAlertBanner";
import { PinFlipModal } from "@/components/pins/PinFlipModal";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";
import { SuggestResourceModal } from "@/components/services/SuggestResourceModal";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sunroom | Tampa Bay 6-County Community Hub (FBLA 2026–2027)",
  description:
    "Discover local events, ongoing community services, 24/7 helplines, senior (60+) programs, and sensory-friendly outings across 6 Tampa Bay & surrounding Florida counties.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="flex min-h-dvh flex-col bg-[#FAF7F2] text-[#2A1512] antialiased">
        <SunroomProvider>
          <StatusAlertBanner />
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <PinFlipModal />
          <OnboardingModal />
          <SuggestResourceModal />
        </SunroomProvider>
      </body>
    </html>
  );
}
