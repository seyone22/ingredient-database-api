import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { AdminAuthProvider } from "@/components/AdminAuthProvider";
import { WebMcpProvider } from "@/components/WebMcpProvider";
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
    "Compare live Sri Lankan supermarket and online grocery prices across Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, and Fresh Harvest, explore USDA nutrition facts, and calculate recipe costs.",
  keywords: [
    "Sri Lanka supermarket prices",
    "Keells prices",
    "Cargills prices",
    "Arpico prices",
    "SPAR Sri Lanka prices",
    "Glomark prices",
    "Lassana supermarket prices",
    "OnlineKade prices",
    "Luxe Colombo prices",
    "Fresh Harvest Sri Lanka prices",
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
      "Compare live Sri Lankan supermarket prices across 9 chains & online grocers (Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, Fresh Harvest), explore USDA nutrition, and calculate recipe costs.",
    url: "https://food.seyone.dev",
    siteName: "FoodRepo",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FoodRepo — Sri Lanka Supermarket Prices & Ingredient Database",
    description:
      "Compare live Sri Lankan supermarket prices across 9 chains & online grocers (Keells, Cargills, Arpico, SPAR, Glomark, Lassana, OnlineKade, Luxe Colombo, Fresh Harvest), explore USDA nutrition, and calculate recipe costs.",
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
  other: {
    "agent:endpoint": "https://food.seyone.dev/.well-known/search?q={query}",
    "agent:method": "GET",
    "agent:instructions":
      "Query live Sri Lankan supermarket and open-market food prices, USDA nutrition, and cost-of-protein data by passing an ingredient name to q.",
    "agent:documentation": "https://food.seyone.dev/documentation/mcp",
  },
};

const rootJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://food.seyone.dev/#organization",
      name: "FoodRepo",
      alternateName: "FoodRepo Sri Lanka",
      url: "https://food.seyone.dev",
      logo: "https://food.seyone.dev/logo.png",
      description:
        "Open Sri Lankan culinary ingredient database, USDA nutrition reference, and live supermarket & open-market food price tracker created by Seyone Gunasingham.",
      founder: {
        "@type": "Person",
        name: "Seyone Gunasingham",
        url: "https://seyone.dev",
      },
      sameAs: [
        "https://github.com/seyone22/ingredient-database-api",
        "https://seyone.dev",
        "https://www.kaggle.com/datasets/seyonegunasingham/sri-lanka-cost-of-protein-and-food-prices-dec-2026",
        "https://huggingface.co/datasets/Seyone/sri-lanka-cost-of-protein-dec-2026",
        "https://glama.ai/mcp/connectors/dev.seyone.food/food-repo",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://food.seyone.dev/#website",
      name: "FoodRepo",
      url: "https://food.seyone.dev",
      publisher: {
        "@id": "https://food.seyone.dev/#organization",
      },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${geistMono.variable}`}>
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: root structured entity JSON-LD
          dangerouslySetInnerHTML={{ __html: JSON.stringify(rootJsonLd) }}
        />
        <AdminAuthProvider>
          <WebMcpProvider />
          {children}
        </AdminAuthProvider>
      </body>
    </html>
  );
}
