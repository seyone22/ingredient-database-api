const STORE_LOGOS: Record<
  string,
  { src: string; markSrc?: string; alt: string; wide?: boolean }
> = {
  keells: { src: "/logos/keells.png", alt: "Keells Super" },
  cargills: { src: "/logos/cargills.png", alt: "Cargills Food City" },
  arpico: { src: "/logos/arpico.png", alt: "Arpico Supercentre", wide: true },
  spar: {
    src: "/logos/spar.png",
    markSrc: "/logos/spar-mark.png",
    alt: "SPAR Sri Lanka",
    wide: true,
  },
  glomark: { src: "/logos/glomark.png", alt: "Glomark" },
  lassana: { src: "/logos/lassana.png", alt: "Lassana.com" },
  onlinekade: { src: "/logos/onlinekade.png", alt: "OnlineKade" },
  "luxe colombo": { src: "/logos/luxe-colombo.png", alt: "Luxe Colombo", wide: true },
  "luxe-colombo": { src: "/logos/luxe-colombo.png", alt: "Luxe Colombo", wide: true },
  "fresh harvest": { src: "/logos/fresh-harvest.png", alt: "Fresh Harvest" },
  "fresh-harvest": { src: "/logos/fresh-harvest.png", alt: "Fresh Harvest" },
};

interface StoreLogoProps {
  store: string;
  size?: "xs" | "sm" | "md" | "lg";
}

export default function StoreLogo({ store, size = "sm" }: StoreLogoProps) {
  const key = store.trim().toLowerCase();
  const meta = STORE_LOGOS[key];
  if (!meta) return null;

  const isCompact = size === "xs" || size === "sm";
  const src = isCompact && meta.markSrc ? meta.markSrc : meta.src;
  const isWide = isCompact && meta.markSrc ? false : Boolean(meta.wide);

  if (size === "lg") {
    return (
      <span className="inline-flex h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-white px-2 shadow-xs shrink-0">
        {/* biome-ignore lint/performance/noImgElement: local static PNG store logos in /public/logos */}
        <img
          src={src}
          alt={meta.alt}
          loading="lazy"
          className={`${isWide ? "h-7 w-auto max-w-[112px]" : "h-8 w-8"} object-contain block`}
        />
      </span>
    );
  }

  if (size === "md") {
    return (
      <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-border/80 bg-white px-1.5 shadow-2xs shrink-0">
        {/* biome-ignore lint/performance/noImgElement: local static PNG store logos in /public/logos */}
        <img
          src={src}
          alt={meta.alt}
          loading="lazy"
          className={`${isWide ? "h-5 w-auto max-w-[84px]" : "h-5.5 w-5.5"} object-contain block`}
        />
      </span>
    );
  }

  const sizeClass =
    size === "xs"
      ? isWide
        ? "h-3.5 w-auto max-w-[34px]"
        : "h-3.5 w-3.5"
      : isWide
        ? "h-4 w-auto max-w-[38px]"
        : "h-4.5 w-4.5";

  return (
    // biome-ignore lint/performance/noImgElement: local static PNG store logos in /public/logos
    <img
      src={src}
      alt={meta.alt}
      loading="lazy"
      className={`${sizeClass} object-contain rounded-[3px] shrink-0 block`}
    />
  );
}
