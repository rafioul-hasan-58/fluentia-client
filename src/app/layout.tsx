import type { Metadata } from "next";
import { Inter, Montserrat, Outfit, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-brand",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  variable: "--font-bangla",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Fluentia - Your Personal AI English Tutor",
  description: "Master English speaking, reading, writing, and vocabulary with personalized AI-powered coaching.",
  icons: {
    icon: { url: "/icon.png", type: "image/png", sizes: "192x192" },
    shortcut: "/favicon.png",
    apple: { url: "/apple-icon.png", type: "image/png", sizes: "180x180" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${montserrat.variable} ${outfit.variable} ${hindSiliguri.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased min-h-screen bg-paper text-ink font-sans transition-colors duration-200">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
