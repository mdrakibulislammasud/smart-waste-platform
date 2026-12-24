
import type { Metadata, Viewport } from "next";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { ScrollToTop } from "@/components/site/scroll-to-top";
import { FloatingAssistant } from "@/components/site/floating-assistant";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-bengali";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoCollect | Smart Waste Collection & Recycling",
  description:
    "Make waste valuable. Book responsible collection and discover smarter recycling.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15803d",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen">
        <Navbar />
        <ScrollToTop />
        {children}
        <Footer />
        <FloatingAssistant />
      </body>
    </html>
  );
}
