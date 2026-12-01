import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { SunroomProvider } from "@/context/SunroomContext";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { StatusAlertBanner } from "@/components/alerts/StatusAlertBanner";
import { PinFlipModal } from "@/components/pins/PinFlipModal";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";
import { SuggestResourceModal } from "@/components/services/SuggestResourceModal";
import { WelcomeWipeOverlay } from "@/components/onboarding/WelcomeWipeOverlay";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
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
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="flex min-h-dvh flex-col bg-[#FFFFFF] text-[#3A3247] antialiased">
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
          <WelcomeWipeOverlay />
        </SunroomProvider>
      </body>
    </html>
  );
}
