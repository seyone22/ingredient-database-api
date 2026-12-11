"use client";

import { useState } from "react";

interface IngredientThumbProps {
  src?: string | null;
  name: string;
}

export default function IngredientThumb({ src, name }: IngredientThumbProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="text-xs font-bold uppercase text-muted-foreground select-none">
        {name.slice(0, 2)}
      </span>
    );
  }

  return (
    // biome-ignore lint/performance/noImgElement: external Wikimedia/Pexels/OpenFoodFacts thumbnails with onError fallback
    <img
      src={src}
      alt={name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
    />
  );
}
