import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "MCP Server Documentation — Connect AI Agents to FoodRepo",
  description:
    "Connect Claude, Antigravity, or any MCP client to FoodRepo's Model Context Protocol server for live Sri Lankan supermarket prices, ingredient matching, and nutrition facts.",
  alternates: { canonical: "/documentation/mcp" },
};

export default function McpDocumentationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
