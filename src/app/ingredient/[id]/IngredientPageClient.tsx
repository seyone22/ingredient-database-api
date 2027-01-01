"use client";

import {
  ArrowLeft,
  Globe,
  Image as ImageIcon,
  Info,
  Leaf,
  Loader2,
  RefreshCw,
  Scale,
  Search,
  Sparkles,
  Utensils,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAdminAuth } from "@/components/AdminAuthProvider";
import Footer from "@/components/footer/Footer";
import IngredientGraphExplorer from "@/components/IngredientGraphExplorer";
import NutritionFacts from "@/components/NutritionFacts";
import NavBar from "@/components/navbar/NavBar";
import OpenMarketPricesCard, {
  type IngredientMarketPricesPayload,
} from "@/components/OpenMarketPricesCard";
import RetailProductsPricing from "@/components/RetailProductsPricing";
import StoreLogo from "@/components/StoreLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { IngredientGeoSummary } from "@/lib/geo-summary";
import { sanitizeCulinaryHtml } from "@/lib/sanitize";
import type { RelationItem } from "@/types/types";
import { getKitchenConversions } from "@/utils/calculators";

export interface IngredientPageClientProps {
  id: string;
  initialIngredient: any | null;
  initialProducts: any[];
  initialCategories: { id: string; name: string; count: number }[] | null;
  initialResolvedFrom: {
    id?: string;
    ingredient: string;
    relation: string;
    level?: number;
  } | null;
  initialMarketPrices?: IngredientMarketPricesPayload | null;
  localNames?: string[];
  geoSummary?: IngredientGeoSummary | null;
  initialErrorType?: "not_found" | "service_unavailable" | null;
}

export default function IngredientPageClient({
  id,
  initialIngredient,
  initialProducts,
  initialCategories,
  initialResolvedFrom,
  initialMarketPrices = null,
  localNames = [],
  geoSummary = null,
  initialErrorType = null,
}: IngredientPageClientProps) {
  const router = useRouter();
  const { isAdmin, openLoginModal, adminFetch } = useAdminAuth();

  // Core Ingredient State (hydrated from SSR)
  const [ingredient, setIngredient] = useState<any>(initialIngredient);
  const [loading, setLoading] = useState(
    !initialIngredient && !initialErrorType,
  );
  const [error, setError] = useState(Boolean(initialErrorType));
  const [errorType, setErrorType] = useState<
    "not_found" | "service_unavailable" | null
  >(initialErrorType);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isFetchingImage, setIsFetchingImage] = useState(false);
  const [imgLoadFailed, setImgLoadFailed] = useState(false);

  // Pricing & Product State (hydrated from SSR)
  const [products, setProducts] = useState<any[]>(initialProducts);
  const [categories, setCategories] = useState<
    { id: string; name: string; count: number }[] | null
  >(initialCategories);
  const [resolvedFrom, setResolvedFrom] = useState<{
    id?: string;
    ingredient: string;
    relation: string;
    level?: number;
  } | null>(initialResolvedFrom);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const fetchIngredient = async () => {
    setLoading(true);
    setError(false);
    setErrorType(null);
    try {
      const res = await fetch(`/api/ingredients/${id}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const isWakingUp =
          res.status === 503 ||
          Boolean(data?.isWakingUp) ||
          data?.code === "BACKEND_UNAVAILABLE" ||
          data?.code === "BACKEND_TIMEOUT";
        setErrorType(isWakingUp ? "service_unavailable" : "not_found");
        throw new Error(data?.error || "Ingredient not found");
      }
      setIngredient(data.ingredient);
      setImgLoadFailed(false);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchPrices = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch(`/api/ingredients/${id}/price`);
      if (!res.ok) throw new Error("Failed to fetch prices");
      const data = await res.json();
      setProducts(data.products || data.prices || []);
      setCategories(data.categories || null);
      setResolvedFrom(data.resolvedFrom || null);
    } catch (err) {
      console.error("Pricing fetch error:", err);
      setProducts([]);
      setCategories(null);
      setResolvedFrom(null);
    } finally {
      setLoadingProducts(false);
    }
  };

  // Sync state if Next.js navigates client-side between different [id] pages
  useEffect(() => {
    setIngredient(initialIngredient);
    setProducts(initialProducts);
    setCategories(initialCategories);
    setResolvedFrom(initialResolvedFrom);
    setError(Boolean(initialErrorType));
    setErrorType(initialErrorType);
    setLoading(!initialIngredient && !initialErrorType);
    setImgLoadFailed(false);
  }, [
    id,
    initialIngredient,
    initialProducts,
    initialCategories,
    initialResolvedFrom,
    initialErrorType,
  ]);

  // --- Action: Fetch/Refresh Image ---
  const handleImageAction = async () => {
    if (!isAdmin) {
      openLoginModal(() => {
        void handleImageAction();
      });
      return;
    }

    setIsFetchingImage(true);
    try {
      const res = await adminFetch(`/api/ingredients/enhance/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (res.status === 401) return;

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            errorData.message ||
            errorData.error ||
            "Failed to fetch image",
        );
      }

      await fetchIngredient();
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    } finally {
      setIsFetchingImage(false);
    }
  };

  const handleEnhance = async () => {
    if (!isAdmin) {
      openLoginModal();
      return;
    }
    if (!confirm(`Run AI enrichment on ${ingredient.name}?`)) return;
    setIsEnhancing(true);
    try {
      const res = await adminFetch(`/api/ingredients/enhance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: [id] }),
      });
      if (res.status === 401) return;
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            errorData.message ||
            errorData.error ||
            "Enhancement failed",
        );
      }
      await fetchIngredient();
      alert("Ingredient successfully enhanced!");
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Enhancement failed");
    } finally {
      setIsEnhancing(false);
    }
  };

  const formatAliases = (aliases: any[]) => {
    if (!aliases || aliases.length === 0) return null;
    const cleaned = aliases
      .map((a) => {
        if (!a) return "";
        if (typeof a === "string") {
          if (a === "[object Object]" || a.includes("[object Object]"))
            return "";
          return a.trim();
        }
        if (typeof a === "object") {
          const val =
            a.name || a.alias || a.value || a.text || a.label || a.title;
          return typeof val === "string" && val !== "[object Object]"
            ? val.trim()
            : "";
        }
        return String(a);
      })
      .filter((a) => Boolean(a) && a !== "[object Object]");

    if (cleaned.length === 0) return null;
    return cleaned.join(", ");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans antialiased">
      <NavBar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pb-8 pt-0 flex flex-col gap-8">
        {/* Back Button & Top Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="-ml-4 text-muted-foreground hover:text-foreground self-start"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to results
          </Button>

          {!loading && ingredient && isAdmin && (
            <Button
              onClick={handleEnhance}
              disabled={isEnhancing}
              className="bg-primary hover:bg-primary/90 shadow-sm cursor-pointer"
            >
              {isEnhancing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              {isEnhancing ? "Enhancing..." : "Enhance with AI"}
            </Button>
          )}
        </div>

        {loading && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="space-y-4">
              <Skeleton className="h-12 w-3/4 md:w-1/2" />
              <Skeleton className="h-6 w-1/3" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Skeleton className="h-64 md:col-span-1 rounded-xl" />
              <div className="md:col-span-2 space-y-4">
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-8 w-1/3" />
              </div>
            </div>
          </div>
        )}

        {!loading && (error || !ingredient) && (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 max-w-md mx-auto animate-in fade-in duration-300">
            {errorType === "service_unavailable" ? (
              <>
                <div className="p-3 bg-amber-500/10 rounded-full text-amber-600 dark:text-amber-400">
                  <Sparkles className="h-10 w-10 animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold">
                  Database Service Warming Up
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  FoodRepo&apos;s backend is currently starting up or
                  establishing connections. Please wait a moment and try again.
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <Button
                    onClick={() => {
                      fetchIngredient();
                      fetchPrices();
                    }}
                    className="gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </Button>
                  <Button variant="outline" onClick={() => router.push("/")}>
                    Return Home
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Info className="h-12 w-12 text-muted-foreground" />
                <h2 className="text-2xl font-bold">Ingredient not found</h2>
                <p className="text-muted-foreground">
                  We couldn&apos;t find the ingredient you were looking for.
                </p>
                <Button onClick={() => router.push("/")}>Return Home</Button>
              </>
            )}
          </div>
        )}

        {!loading &&
          ingredient &&
          (() => {
            const normalizeStrings = (raw: unknown): string[] => {
              if (!Array.isArray(raw)) return [];
              return raw
                .map((item) => {
                  if (typeof item === "string") return item.trim();
                  if (item && typeof item === "object" && "name" in item) {
                    const name = (item as { name?: unknown }).name;
                    return typeof name === "string" ? name.trim() : "";
                  }
                  return "";
                })
                .filter(Boolean);
            };

            const normalizeRelations = (raw: unknown): RelationItem[] => {
              const arr = Array.isArray(raw) ? raw : raw ? [raw] : [];
              const seen = new Map<string, RelationItem>();
              for (const item of arr) {
                if (!item) continue;
                let name = "";
                let itemId: string | null = null;
                if (typeof item === "string") {
                  name = item.trim();
                } else if (
                  typeof item === "object" &&
                  "name" in item &&
                  typeof (item as { name?: unknown }).name === "string"
                ) {
                  name = (item as { name: string }).name.trim();
                  const rawId =
                    (item as { id?: unknown }).id ??
                    (item as { targetId?: unknown }).targetId;
                  itemId = typeof rawId === "string" && rawId ? rawId : null;
                }
                if (!name) continue;
                const key = name.toLowerCase();
                const existing = seen.get(key);
                if (!existing || (!existing.id && itemId)) {
                  seen.set(key, { id: itemId, name });
                }
              }
              return Array.from(seen.values());
            };

            const rawDiet: string[] = normalizeStrings(
              ingredient.dietaryFlags || ingredient.dietary_flags,
            );
            const rawFlavor: string[] = normalizeStrings(
              ingredient.flavorProfile || ingredient.flavor_profile,
            );
            const country: string[] = normalizeStrings(ingredient.country);
            const region: string[] = normalizeStrings(ingredient.region);
            const cuisine: string[] = normalizeStrings(
              ingredient.cuisine || ingredient.cuisines,
            );
            const substitutes: RelationItem[] = normalizeRelations(
              ingredient.substitutes,
            );
            const pairsWith: RelationItem[] = normalizeRelations(
              ingredient.pairsWith || ingredient.pairs_with,
            );
            const varieties: RelationItem[] = normalizeRelations(
              ingredient.varieties,
            );
            const derivatives: any[] = Array.isArray(ingredient.derivatives)
              ? ingredient.derivatives
              : [];
            const usedIn: RelationItem[] = normalizeRelations(
              ingredient.usedIn || ingredient.used_in,
            );
            const partOf: RelationItem[] = normalizeRelations(
              ingredient.partOf ?? ingredient.part_of,
            );
            const provenance: string | null =
              ingredient.provenance && ingredient.provenance !== "MISSING"
                ? ingredient.provenance
                : null;

            const formatLabel = (str: string) => {
              if (!str) return "";
              return str
                .replace(/_/g, " ")
                .replace(/\b\w/g, (char) => char.toUpperCase());
            };

            const dietaryFlags = Array.from(
              new Set(rawDiet.map((d) => d.trim().toLowerCase())),
            ).map(formatLabel);
            const flavorProfile = Array.from(
              new Set(rawFlavor.map((f) => f.trim().toLowerCase())),
            ).map(formatLabel);
            const cleanVarieties = varieties.filter(
              (v) =>
                v.name.toLowerCase() !== (ingredient.name || "").toLowerCase(),
            );
            const densityValue: number =
              typeof ingredient.density === "number" && ingredient.density > 0
                ? ingredient.density
                : 1.0;
            const isExplicitDensity: boolean =
              typeof ingredient.density === "number" && ingredient.density > 0;
            const kitchenConversions = getKitchenConversions(densityValue);

            return (
              <div className="animate-in slide-in-from-bottom-4 fade-in duration-500 flex flex-col gap-12">
                <div className="flex flex-col gap-8">
                  {/* Header */}
                  <div className="space-y-3 border-b pb-6">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground capitalize">
                        {ingredient.name}
                      </h1>
                      {ingredient.pronunciation && (
                        <span className="text-xl text-muted-foreground italic">
                          /{ingredient.pronunciation}/
                        </span>
                      )}
                    </div>
                    {((ingredient.aliases && ingredient.aliases.length > 0) ||
                      localNames.length > 0) && (
                      <div className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground max-w-3xl">
                        <span className="font-semibold text-foreground mr-1">
                          Also known as:
                        </span>
                        {(() => {
                          const PROV_LABELS: Record<string, string> = {
                            english_sl: "Sri Lankan English",
                            west_african: "West African",
                            scientific: "Scientific",
                            sinhala: "Sinhala",
                            tamil: "Tamil",
                            hindi: "Hindi",
                            japanese: "Japanese",
                            korean: "Korean",
                            chinese: "Chinese",
                            arabic: "Arabic",
                            thai: "Thai",
                            filipino: "Filipino",
                            indonesian: "Indonesian",
                            spanish: "Spanish",
                            french: "French",
                            portuguese: "Portuguese",
                            caribbean: "Caribbean",
                            samoan: "Samoan",
                            russian: "Russian",
                          };
                          const seen = new Set<string>();
                          const entries: Array<{ label: string; prov: string | null }> = [];
                          for (const raw of [...localNames, ...(ingredient.aliases || [])]) {
                            const str = String(raw || "").trim();
                            if (!str) continue;
                            const [labelRaw, provRaw] = str.split(":");
                            const label = labelRaw.trim();
                            const key = label.toLowerCase();
                            if (!label || seen.has(key)) continue;
                            seen.add(key);
                            const prov = provRaw
                              ? PROV_LABELS[provRaw.trim().toLowerCase()] || provRaw.trim()
                              : null;
                            entries.push({ label, prov });
                          }
                          return entries.map(({ label, prov }) => (
                            <Badge
                              key={`${label}-${prov || ""}`}
                              variant="secondary"
                              className="font-normal text-xs px-2.5 py-0.5 gap-1.5 bg-muted/60 text-foreground/90 border border-border/60"
                            >
                              <span>{label}</span>
                              {prov && (
                                <span className="text-[10px] text-muted-foreground border-l border-border/80 pl-1.5">
                                  {prov}
                                </span>
                              )}
                            </Badge>
                          ));
                        })()}
                      </div>
                    )}
                    {geoSummary && (
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-primary/15 bg-primary/[0.035] px-4 py-2.5 text-sm">
                        <p className="text-foreground/90 leading-snug">
                          {geoSummary.summaryText}{" "}
                          <time
                            dateTime={geoSummary.updatedIso}
                            className="text-xs font-mono text-muted-foreground whitespace-nowrap"
                          >
                            · Updated {geoSummary.updatedLabel}
                          </time>
                        </p>
                        {geoSummary.storeComparison.length >= 2 && (
                          <a
                            href="#store-price-comparison"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
                          >
                            Compare {geoSummary.storeComparison.length} channels
                            ↓
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Description Paragraph if available */}
                  {ingredient.comment && (
                    <div
                      className="text-base text-foreground/90 leading-relaxed [&>p]:mb-4 last:[&>p]:mb-0 [&>a]:text-primary [&>a]:font-medium [&>a]:hover:underline bg-muted/20 p-5 rounded-2xl border shadow-xs"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeCulinaryHtml(ingredient.comment),
                      }}
                    />
                  )}

                  {/* Responsive Masonry Flow of Overview Cards */}
                  <div className="columns-1 md:columns-2 lg:columns-3 gap-6 [column-fill:_balance]">
                    {/* Image Card */}
                    <div className="break-inside-avoid mb-6 space-y-2">
                      {ingredient.image?.url && !imgLoadFailed ? (
                        <div className="relative group">
                          <div className="rounded-2xl overflow-hidden border bg-muted shadow-sm ring-1 ring-border/50">
                            <img
                              src={ingredient.image.url}
                              alt={ingredient.name}
                              onError={() => setImgLoadFailed(true)}
                              className="w-full h-auto object-cover aspect-square lg:aspect-[4/3]"
                            />
                          </div>
                          {isAdmin && (
                            <Button
                              variant="secondary"
                              size="icon"
                              onClick={handleImageAction}
                              disabled={isFetchingImage}
                              title="Refresh ingredient image"
                              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm cursor-pointer"
                            >
                              {isFetchingImage ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RefreshCw className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="rounded-2xl border-2 border-dashed flex flex-col items-center justify-center aspect-square lg:aspect-[4/3] bg-muted/30 gap-4 p-6 text-center">
                          <ImageIcon className="h-10 w-10 text-muted-foreground/50" />
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-muted-foreground">
                              {imgLoadFailed
                                ? "Image unavailable"
                                : "No image available"}
                            </p>
                            {isAdmin && (
                              <p className="text-xs text-muted-foreground/70">
                                Fetch a context-aware culinary image.
                              </p>
                            )}
                          </div>
                          {isAdmin && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleImageAction}
                              disabled={isFetchingImage}
                              className="mt-2 cursor-pointer"
                            >
                              {isFetchingImage ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : imgLoadFailed ? (
                                <RefreshCw className="mr-2 h-4 w-4" />
                              ) : (
                                <Search className="mr-2 h-4 w-4" />
                              )}
                              {imgLoadFailed ? "Refresh Image" : "Fetch Image"}
                            </Button>
                          )}
                        </div>
                      )}
                      {ingredient.image?.author && !imgLoadFailed && (
                        <div className="flex items-start gap-2 text-xs text-muted-foreground px-1">
                          <ImageIcon className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span
                            className="[&>a]:text-primary [&>a]:hover:underline"
                            dangerouslySetInnerHTML={{
                              __html: `Photo by ${sanitizeCulinaryHtml(ingredient.image.author)}`,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Dietary Info Card */}
                    {dietaryFlags.length > 0 && (
                      <div className="break-inside-avoid mb-6 rounded-xl border bg-emerald-500/5 border-emerald-500/20 text-card-foreground p-5 shadow-sm space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                          <Leaf className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />{" "}
                          Dietary Info
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {dietaryFlags.map((d: string) => (
                            <Badge
                              key={d}
                              variant="default"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium border-none shadow-none text-xs px-2.5 py-0.5 capitalize"
                            >
                              {d}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Flavor Profile Card */}
                    {flavorProfile.length > 0 && (
                      <div className="break-inside-avoid mb-6 rounded-xl border bg-purple-500/5 border-purple-500/20 text-card-foreground p-5 shadow-sm space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-purple-700 dark:text-purple-400 flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />{" "}
                          Flavor Profile
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {flavorProfile.map((f: string) => (
                            <Badge
                              key={f}
                              variant="secondary"
                              className="bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 border-none font-medium text-xs px-2.5 py-0.5 capitalize"
                            >
                              {f}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Culinary Density & Volume Conversions Card */}
                    <div className="break-inside-avoid mb-6 rounded-xl border bg-card text-card-foreground p-5 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <Scale className="h-4 w-4 text-primary" /> Culinary
                          Density
                        </h3>
                        <Badge
                          variant="secondary"
                          className="font-mono text-xs font-semibold px-2 py-0.5"
                        >
                          {densityValue.toFixed(2)} g/ml
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {isExplicitDensity
                          ? "Standard bulk density used for recipe volume-to-weight conversions."
                          : "Calculated density inherited for recipe volume-to-weight conversions."}
                      </p>
                      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border/50 text-center">
                        <div className="bg-muted/40 rounded-lg p-2">
                          <span className="block text-[10px] text-muted-foreground uppercase font-medium">
                            1 tsp (5ml)
                          </span>
                          <span className="text-xs font-bold text-foreground font-mono">
                            {kitchenConversions.tspGrams}g
                          </span>
                        </div>
                        <div className="bg-muted/40 rounded-lg p-2">
                          <span className="block text-[10px] text-muted-foreground uppercase font-medium">
                            1 tbsp (15ml)
                          </span>
                          <span className="text-xs font-bold text-foreground font-mono">
                            {kitchenConversions.tbspGrams}g
                          </span>
                        </div>
                        <div className="bg-muted/40 rounded-lg p-2">
                          <span className="block text-[10px] text-muted-foreground uppercase font-medium">
                            1 cup (240ml)
                          </span>
                          <span className="text-xs font-bold text-foreground font-mono">
                            {kitchenConversions.cupGrams}g
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Origin & Geography Card */}
                    {(country.length > 0 ||
                      region.length > 0 ||
                      provenance) && (
                      <div className="break-inside-avoid mb-6 rounded-xl border bg-card text-card-foreground p-5 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Globe className="h-4 w-4 text-primary" /> Origin &
                            Geography
                          </h3>
                          {provenance && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger
                                  type="button"
                                  className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted focus:outline-none cursor-pointer"
                                  aria-label="Provenance information"
                                >
                                  <Info className="h-3.5 w-3.5" />
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                  <p className="text-xs">
                                    <span className="font-semibold">
                                      Provenance:
                                    </span>{" "}
                                    {provenance}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 text-sm">
                          {country.length > 0 && (
                            <div>
                              <span className="font-semibold text-foreground block text-xs mb-1">
                                Countries:
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {country.map((c: string) => (
                                  <Badge
                                    key={c}
                                    variant="secondary"
                                    className="text-xs px-2 py-0.5 font-normal"
                                  >
                                    {c}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {region.length > 0 && (
                            <div>
                              <span className="font-semibold text-foreground block text-xs mb-1">
                                Regions:
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {region.map((r: string) => (
                                  <Badge
                                    key={r}
                                    variant="outline"
                                    className="text-xs px-2 py-0.5 font-normal"
                                  >
                                    {r}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Cuisines Card */}
                    {cuisine.length > 0 && (
                      <div className="break-inside-avoid mb-6 rounded-xl border bg-card text-card-foreground p-5 shadow-sm space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <Utensils className="h-4 w-4 text-primary" /> Cuisines
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {cuisine.map((c: string) => (
                            <Badge
                              key={c}
                              variant="outline"
                              className="bg-background text-xs px-2.5 py-0.5"
                            >
                              {c}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Classification Card */}
                    {partOf.length > 0 && (
                      <div className="break-inside-avoid mb-6 rounded-xl border bg-card text-card-foreground p-5 shadow-sm space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <Info className="h-4 w-4 text-primary" /> Category &
                          Classification
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {partOf.map((p) => (
                            <Link
                              key={p.id || p.name}
                              href={
                                p.id
                                  ? `/ingredient/${p.id}`
                                  : `/?query=${encodeURIComponent(p.name)}`
                              }
                              className="inline-block transition-transform hover:scale-[1.03]"
                              title={`Explore ${p.name}`}
                            >
                              <Badge
                                variant="outline"
                                className="text-xs px-2.5 py-0.5 capitalize cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                              >
                                {p.name}
                              </Badge>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Culinary Knowledge Graph Explorer */}
                <IngredientGraphExplorer
                  ingredientId={id}
                  ingredientName={ingredient.name}
                  partOf={partOf}
                  varieties={cleanVarieties}
                  derivatives={derivatives}
                  substitutes={substitutes}
                  pairsWith={pairsWith}
                  usedIn={usedIn}
                />

                <NutritionFacts
                  ingredientId={id}
                  ingredientName={ingredient.name}
                  expectedUpdatedAt={ingredient.updatedAt}
                  nutrition={ingredient.nutrition || null}
                  nutritionProfiles={ingredient.nutritionProfiles || null}
                  availableNutritionSources={
                    ingredient.availableNutritionSources || null
                  }
                  onLinkSuccess={(fdcId, nutritionData, nextUpdatedAt) => {
                    setIngredient((prev: any) => ({
                      ...prev,
                      fdcId,
                      nutrition: nutritionData,
                      ...(nextUpdatedAt ? { updatedAt: nextUpdatedAt } : {}),
                    }));
                  }}
                />

                <Separator className="bg-border/50" />

                <OpenMarketPricesCard marketPrices={initialMarketPrices} />

                {geoSummary && geoSummary.storeComparison.length >= 2 && (
                  <section
                    id="store-price-comparison"
                    className="scroll-mt-24 space-y-3"
                  >
                    <div className="flex items-baseline justify-between gap-3 flex-wrap">
                      <h2 className="text-lg font-bold tracking-tight text-foreground">
                        Price by Store &amp; Channel
                      </h2>
                      <time
                        dateTime={geoSummary.updatedIso}
                        className="text-xs font-mono text-muted-foreground"
                      >
                        Updated {geoSummary.updatedLabel}
                      </time>
                    </div>
                    <div className="rounded-xl border border-border bg-card overflow-x-auto shadow-xs">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <caption className="sr-only">
                          {ingredient.name} price comparison across Sri Lankan
                          supermarkets and open markets
                        </caption>
                        <thead>
                          <tr className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                            <th className="py-2.5 px-4 font-semibold">
                              Channel / Store
                            </th>
                            <th className="py-2.5 px-4 font-semibold text-right">
                              Listings
                            </th>
                            <th className="py-2.5 px-4 font-semibold text-right">
                              Lowest
                            </th>
                            <th className="py-2.5 px-4 font-semibold text-right">
                              Median / Avg
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {geoSummary.storeComparison.map((row, idx) => (
                            <tr
                              key={row.channel}
                              className="hover:bg-muted/20 transition-colors"
                            >
                              <td className="py-2.5 px-4 font-medium text-foreground">
                                {row.storeSlug ? (
                                  <Link
                                    href={`/stores/${row.storeSlug}`}
                                    className="inline-flex items-center gap-2 hover:text-primary transition-colors"
                                  >
                                    <StoreLogo
                                      store={row.storeSlug}
                                      size="xs"
                                    />
                                    <span>{row.channel}</span>
                                  </Link>
                                ) : (
                                  <span>{row.channel}</span>
                                )}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono text-muted-foreground">
                                {row.skuCount}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono text-foreground">
                                Rs.{" "}
                                {Math.round(row.minPrice).toLocaleString(
                                  "en-US",
                                )}
                                {row.unitLabel}
                              </td>
                              <td
                                className={`py-2.5 px-4 text-right font-mono font-semibold ${
                                  idx === 0
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-foreground"
                                }`}
                              >
                                Rs.{" "}
                                {Math.round(row.medianPrice).toLocaleString(
                                  "en-US",
                                )}
                                {row.unitLabel}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                <RetailProductsPricing
                  ingredientId={id}
                  ingredientName={ingredient.name}
                  averageUnitWeightG={ingredient.averageUnitWeightG ?? null}
                  products={products}
                  categories={categories}
                  loadingProducts={loadingProducts}
                  resolvedFrom={resolvedFrom}
                  onRefreshProducts={fetchPrices}
                />
              </div>
            );
          })()}
      </main>
      <Footer />
    </div>
  );
}
