import type { Metadata } from "next";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { ScrollToTop } from "@/components/site/scroll-to-top";
// @ts-ignore -- Next.js handles global CSS imports at runtime.
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoCollect | Smart Waste Collection & Recycling",
  description: "Make waste valuable. Book responsible collection and discover smarter recycling.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen">
        <Navbar />
        <ScrollToTop />
        {children}
        <Footer />
      </body>
    </html>
  );
}
