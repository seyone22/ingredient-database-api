import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "Sri Lanka Recipe Cost Calculator (Keells, Cargills, SPAR, Arpico & Glomark)",
  description:
    "Paste any recipe URL or ingredient list to calculate real-time Sri Lankan supermarket basket and pro-rata costs across Keells, Cargills, Arpico, SPAR, and Glomark.",
  alternates: { canonical: "/recipe-pricing" },
  openGraph: {
    title: "Sri Lanka Recipe Cost Calculator | FoodRepo",
    description:
      "Calculate real-time Sri Lankan supermarket recipe costs across Keells, Cargills, Arpico, SPAR, and Glomark.",
    url: "/recipe-pricing",
  },
};

export default function RecipePricingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
