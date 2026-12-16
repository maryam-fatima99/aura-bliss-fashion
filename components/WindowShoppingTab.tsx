"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Heart,
  Plus,
  Search,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import {
  CATALOG_ITEMS,
  findVisuallySimilar,
  type CatalogItemWithArt,
  type SimilarMatch,
} from "@/lib/catalog";
import {
  WARDROBE_CATEGORIES,
  type StyleVibeOption,
  type WardrobeCategory,
  type WardrobeItem,
} from "@/lib/types";

interface WindowShoppingTabProps {
  wardrobe: WardrobeItem[];
  wishlistIds: string[];
  initialSearchFilter?: string;
  onToggleWishlist: (id: string) => void;
  onAddToWardrobe: (item: CatalogItemWithArt) => void;
  onTryOnCatalogItem: (item: CatalogItemWithArt) => void;
}

const STYLE_FILTERS: Array<StyleVibeOption | "All Styles"> = [
  "All Styles",
  "Minimalist",
  "Chic & Modern",
  "Traditional Fusion",
  "Streetwear",
];

export default function WindowShoppingTab({
  wardrobe,
  wishlistIds,
  initialSearchFilter = "",
  onToggleWishlist,
  onAddToWardrobe,
  onTryOnCatalogItem,
}: WindowShoppingTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<WardrobeCategory | "All">("All");
  const [selectedStyle, setSelectedStyle] = useState<StyleVibeOption | "All Styles">("All Styles");
  const [searchQuery, setSearchQuery] = useState(initialSearchFilter);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const [similaritySource, setSimilaritySource] = useState<CatalogItemWithArt | null>(null);
  const [similarMatches, setSimilarMatches] = useState<SimilarMatch[]>([]);

  useEffect(() => {
    if (initialSearchFilter) {
      setSearchQuery(initialSearchFilter);
    }
  }, [initialSearchFilter]);

  const ownedNames = useMemo(
    () => new Set(wardrobe.map((w) => w.name.toLowerCase())),
    [wardrobe]
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (selectedStyle !== "All Styles" && !item.styleVibes.includes(selectedStyle)) return false;
      if (wishlistOnly && !wishlistIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.primaryColor.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, selectedStyle, wishlistOnly, wishlistIds, searchQuery]);

  function openVisualSimilarity(item: CatalogItemWithArt) {
    setSimilaritySource(item);
    setSimilarMatches(findVisuallySimilar(item, CATALOG_ITEMS, 4));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#C5A059]/15 px-3 py-1 text-xs font-medium text-[#7D5D22]">
              <Sparkles className="h-3.5 w-3.5" />
              CURATED BOUTIQUE &amp; VISUAL SIMILARITY
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#18181B]">
              Window Shopping Atelier ({CATALOG_ITEMS.length} Pieces)
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Browse curated Pakistani &amp; contemporary editorial fashion, discover visually
              similar silhouettes, test pieces in Virtual Try-On, or save to your wishlist.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setWishlistOnly((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
              wishlistOnly
                ? "bg-[#B76E79] text-white"
                : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#18181B] hover:border-[#B76E79]"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlistOnly ? "fill-white" : "text-[#B76E79]"}`} />
            Wishlist ({wishlistIds.length})
          </button>
        </div>

        {/* Filters */}
        <div className="mt-5 space-y-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search boutique catalog by name, brand, color, or tag..."
                className="w-full rounded-full border border-[#E8E1D7] bg-[#FAF8F5] py-2 pl-10 pr-4 text-sm text-[#18181B] focus:border-[#B76E79] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STYLE_FILTERS.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setSelectedStyle(style)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    selectedStyle === style
                      ? "bg-[#18181B] text-white"
                      : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#52525B] hover:border-[#C5A059]"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["All", ...WARDROBE_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#B76E79] text-white"
                    : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#3F3F46] hover:border-[#B76E79]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredCatalog.map((item) => {
          const isWishlisted = wishlistIds.includes(item.id);
          const isOwned = ownedNames.has(item.name.toLowerCase());

          return (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[#E8E1D7] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#C5A059]/70 hover:shadow-md"
            >
              <div className="relative flex h-56 items-center justify-center bg-[#FAF8F5] p-4">
                <img
                  src={item.imageDataUrl}
                  alt={item.name}
                  className="max-h-full max-w-full object-contain"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#18181B] shadow-xs">
                  {item.brand}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(item.id)}
                  aria-label="Toggle Wishlist"
                  className="absolute right-3 top-3 rounded-full bg-white/95 p-2 shadow-xs transition hover:scale-105 cursor-pointer"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      isWishlisted ? "fill-[#B76E79] text-[#B76E79]" : "text-[#52525B]"
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-editorial text-lg font-semibold leading-snug text-[#18181B]">
                    {item.name}
                  </h3>
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#18181B]">
                    Rs. {item.pricePkr.toLocaleString()}
                  </span>
                </div>

                <p className="mt-1.5 line-clamp-2 text-xs text-[#52525B]">
                  {item.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D7] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] text-[#3F3F46]">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.primaryHex }}
                    />
                    {item.primaryColor}
                  </span>
                  <span className="rounded-full border border-[#E8E1D7] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] text-[#3F3F46]">
                    {item.pattern}
                  </span>
                </div>

                <div className="mt-auto pt-4 space-y-2 border-t border-[#F1ECE4]">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onTryOnCatalogItem(item)}
                      className="flex-1 rounded-full bg-[#18181B] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#B76E79] cursor-pointer"
                    >
                      Try On Virtually
                    </button>
                    <button
                      type="button"
                      disabled={isOwned}
                      onClick={() => onAddToWardrobe(item)}
                      className={`inline-flex items-center justify-center gap-1 rounded-full px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        isOwned
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#18181B] hover:border-[#C5A059]"
                      }`}
                    >
                      {isOwned ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          In Closet
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Wardrobe
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openVisualSimilarity(item)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#C5A059]/45 bg-[#C5A059]/8 py-1.5 text-xs font-medium text-[#7D5D22] transition hover:bg-[#C5A059]/18 cursor-pointer"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    Find Visually Similar
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Similarity Modal */}
      {similaritySource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#F1ECE4] pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#B76E79]">
                  Visual Embedding &amp; Palette Match
                </span>
                <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#18181B]">
                  Similar to &ldquo;{similaritySource.name}&rdquo;
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSimilaritySource(null)}
                className="rounded-full p-1.5 text-[#52525B] hover:bg-[#FAF8F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {similarMatches.map(({ item, score, reason }) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] p-3.5"
                >
                  <img
                    src={item.imageDataUrl}
                    alt={item.name}
                    className="h-24 w-24 shrink-0 rounded-xl bg-white object-contain p-1.5"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#18181B] px-2 py-0.5 text-[10px] font-semibold text-[#C5A059]">
                        {score}% Visual Match
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#18181B]">
                        Rs. {item.pricePkr.toLocaleString()}
                      </span>
                    </div>
                    <h4 className="mt-1.5 font-editorial text-base font-semibold text-[#18181B]">
                      {item.name}
                    </h4>
                    <p className="mt-0.5 text-[11px] text-[#71717A] capitalize">{reason}</p>
                    <div className="mt-auto pt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSimilaritySource(null);
                          onTryOnCatalogItem(item);
                        }}
                        className="rounded-full bg-[#18181B] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#B76E79] cursor-pointer"
                      >
                        Try On
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(item.id)}
                        className="rounded-full border border-[#E8E1D7] bg-white px-3 py-1 text-[11px] font-medium text-[#18181B] cursor-pointer"
                      >
                        {wishlistIds.includes(item.id) ? "Wishlisted" : "Save"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
