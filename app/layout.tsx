import type { Metadata } from "next";
import { Bodoni_Moda } from "next/font/google";
import "./globals.css";
import LiveTracker from "./components/LiveTracker";

import BSNIntro from "./components/BSNIntro";
import WebsitePopup from "./components/WebsitePopup";
import { getPopupSettings } from "../lib/popup-db";
import AnalyticsTracker from "./components/AnalyticsTracker";
import SiteFooter from "./components/SiteFooter";

// =========================================
// RENDERING
// =========================================

export const dynamic = "force-dynamic";

// =========================================
// FONTS
// =========================================

const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni-moda",
  subsets: ["latin"],
});

// =========================================
// METADATA
// =========================================

export const metadata: Metadata = {
  title: "BSN — Independent Creative Studio",
  description:
    "Création audiovisuelle indépendante et culture automobile.",
};

// =========================================
// ROOT LAYOUT
// =========================================

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  // =========================================
  // POPUP SETTINGS
  // =========================================

  const popupSettings = await getPopupSettings().catch((error) => {
    console.error("[BSN Popup] Database error:", error);
    return null;
  });

  // =========================================
  // WEBSITE
  // =========================================

  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body className={bodoniModa.variable}>

        {/* BSN INTRO ANIMATION */}

        <BSNIntro />

        {/* WEBSITE CONTENT */}

        {children}

        <SiteFooter />

        {/* WEBSITE POPUP */}

        {popupSettings?.enabled && (
          <WebsitePopup settings={popupSettings} />
        )}
      
        {/* Analytics Tracker */}
        
        <AnalyticsTracker />
        <LiveTracker />

      </body>
    </html>
  );
}