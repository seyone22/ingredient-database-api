"use client";

import { useState } from "react";

interface IngredientThumbProps {
  src?: string | null;
  fallbackSrc?: string | null;
  name: string;
}

export default function IngredientThumb({
  src,
  fallbackSrc,
  name,
}: IngredientThumbProps) {
  const [stage, setStage] = useState<"primary" | "fallback" | "failed">(
    src ? "primary" : fallbackSrc ? "fallback" : "failed",
  );

  const activeSrc =
    stage === "primary" ? src : stage === "fallback" ? fallbackSrc : null;

  if (!activeSrc || stage === "failed") {
    return (
      <span className="text-xs font-bold uppercase text-muted-foreground select-none">
        {name.slice(0, 2)}
      </span>
    );
  }

  return (
    // biome-ignore lint/performance/noImgElement: external Wikimedia/Pexels/OpenFoodFacts/retail thumbnails with onError fallback
    <img
      src={activeSrc}
      alt={name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === "primary" && fallbackSrc && fallbackSrc !== src) {
          setStage("fallback");
        } else {
          setStage("failed");
        }
      }}
      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
    />
  );
}
