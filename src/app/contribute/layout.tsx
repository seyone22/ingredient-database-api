import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Contribute an Ingredient",
  description:
    "Contribute canonical culinary ingredients, aliases, and regional taxonomy to the FoodRepo database.",
  alternates: { canonical: "/contribute" },
};

export default function ContributeLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
