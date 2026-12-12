const STORE_LOGOS: Record<
  string,
  { src: string; alt: string; wide?: boolean }
> = {
  keells: { src: "/logos/keells.png", alt: "Keells Super" },
  cargills: { src: "/logos/cargills.webp", alt: "Cargills Food City" },
  arpico: { src: "/logos/arpico.png", alt: "Arpico Supercentre", wide: true },
  spar: { src: "/logos/spar.png", alt: "SPAR Sri Lanka", wide: true },
  glomark: { src: "/logos/glomark.png", alt: "Glomark" },
};

interface StoreLogoProps {
  store: string;
  size?: "xs" | "sm" | "md";
}

export default function StoreLogo({ store, size = "sm" }: StoreLogoProps) {
  const key = store.trim().toLowerCase();
  const meta = STORE_LOGOS[key];
  if (!meta) return null;

  const heightClass = size === "md" ? "h-6" : size === "xs" ? "h-3.5" : "h-4";
  const widthClass = meta.wide
    ? size === "md"
      ? "w-auto max-w-[84px]"
      : size === "xs"
        ? "w-auto max-w-[36px]"
        : "w-auto max-w-[46px]"
    : size === "md"
      ? "w-6"
      : size === "xs"
        ? "w-3.5"
        : "w-4";

  return (
    <span className="inline-flex items-center justify-center rounded-sm bg-white px-0.5 py-0.5 shrink-0 ring-1 ring-black/5">
      {/* biome-ignore lint/performance/noImgElement: local static PNG store logos in /public/logos */}
      <img
        src={meta.src}
        alt={meta.alt}
        loading="lazy"
        className={`${heightClass} ${widthClass} object-contain block`}
      />
    </span>
  );
}
