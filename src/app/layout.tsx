import type { Metadata, Viewport } from "next";
import { Mountains_of_Christmas, Nunito } from "next/font/google";
import Snowfall from "@/components/Snowfall";
import TopBar from "@/components/TopBar";
import { Providers } from "@/components/Providers";
import "./globals.css";

const display = Mountains_of_Christmas({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-display" });
const sans = Nunito({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Secret Santa Hat",
  description: "A whimsical Secret Santa: spin for the budget, build an avatar, and draw names from the hat.",
};

export const viewport: Viewport = {
  themeColor: "#C62828",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen font-sans text-cocoa antialiased">
        <Providers>
          <Snowfall />
          <TopBar />
          {/* No z-index here: fixed overlays (slip drop, draw modal) must stack above the top bar. */}
          <main className="relative pt-20">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
