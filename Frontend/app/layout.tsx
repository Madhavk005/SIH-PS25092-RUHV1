import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/providers";
import { ClerkProvider } from "@clerk/nextjs";
import { BatteryTracker } from "@/components/battery-tracker";

// Initialize the fonts
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "AI Therapy Agent",
  description: "Your personal AI therapy companion",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <ClerkProvider>
        <body className={`${inter.variable} font-sans antialiased`}>
          <Providers>
            <Header />
            <main>{children}</main>
            <Footer />
            <Toaster />
            <BatteryTracker />
          </Providers>
        </body>
      </ClerkProvider>
    </html>
  );
}
