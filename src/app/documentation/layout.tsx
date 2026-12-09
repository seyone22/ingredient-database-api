import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "API Documentation — Sri Lanka Grocery Prices & Nutrition API",
  description:
    "REST API documentation for FoodRepo: search 10,800+ culinary ingredients, fetch live Sri Lankan supermarket prices, match recipe text, and retrieve USDA nutrition data.",
  alternates: { canonical: "/documentation" },
};

export default function DocumentationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
