import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { AdminAuthProvider } from "@/components/AdminAuthProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "FoodRepo — Sri Lanka Supermarket Prices & Ingredient Database",
    template: "%s | FoodRepo",
  },
  description:
    "Compare live Sri Lankan supermarket prices across Keells, Cargills, Arpico, SPAR, and Glomark, explore USDA nutrition facts, and calculate recipe costs.",
  keywords: [
    "Sri Lanka supermarket prices",
    "Keells prices",
    "Cargills prices",
    "Arpico prices",
    "SPAR Sri Lanka prices",
    "Glomark prices",
    "Sri Lanka grocery prices",
    "recipe cost calculator Sri Lanka",
    "food ingredient database",
    "USDA nutrition",
    "FoodRepo",
  ],
  authors: [
    {
      name: "Seyone Gunasingham",
      url: "https://seyone.dev",
    },
  ],
  creator: "Seyone Gunasingham",
  publisher: "FoodRepo",
  applicationName: "FoodRepo",
  metadataBase: new URL("https://food.seyone.dev"),
  alternates: {
    canonical: "/",
  },
  referrer: "origin-when-cross-origin",
  openGraph: {
    title: "FoodRepo — Sri Lanka Supermarket Prices & Ingredient Database",
    description:
      "Compare live Sri Lankan supermarket prices across Keells, Cargills, Arpico, SPAR, and Glomark, explore USDA nutrition facts, and calculate recipe costs.",
    url: "https://food.seyone.dev",
    siteName: "FoodRepo",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FoodRepo — Sri Lanka Supermarket Prices & Ingredient Database",
    description:
      "Compare live Sri Lankan supermarket prices across Keells, Cargills, Arpico, SPAR, and Glomark, explore USDA nutrition facts, and calculate recipe costs.",
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${geistMono.variable}`}>
        <AdminAuthProvider>{children}</AdminAuthProvider>
      </body>
    </html>
  );
}
