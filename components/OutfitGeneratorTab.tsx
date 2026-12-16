"use client";

import React, { useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Loader2,
  Palette,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import type {
  GeneratedOutfit,
  OccasionOption,
  StyleVibeOption,
  WardrobeItem,
  WeatherOption,
} from "@/lib/types";

interface OutfitGeneratorTabProps {
  wardrobe: WardrobeItem[];
  savedOutfits: GeneratedOutfit[];
  onSaveOutfit: (outfit: GeneratedOutfit) => void;
  onDeleteSavedOutfit: (id: string) => void;
  onTryOnOutfitItem: (item: WardrobeItem) => void;
  onLoadSampleWardrobe: () => void;
}

const OCCASIONS: OccasionOption[] = [
  "Casual / University",
  "Office / Formal",
  "Festive / Wedding",
  "Evening / Party",
  "Travel",
];

const WEATHERS: WeatherOption[] = [
  "Hot & Sunny",
  "Mild / Breezy",
  "Cold / Winter",
  "Rainy",
];

const VIBES: StyleVibeOption[] = [
  "Minimalist",
  "Chic & Modern",
  "Traditional Fusion",
  "Streetwear",
];

export default function OutfitGeneratorTab({
  wardrobe,
  savedOutfits,
  onSaveOutfit,
  onDeleteSavedOutfit,
  onTryOnOutfitItem,
  onLoadSampleWardrobe,
}: OutfitGeneratorTabProps) {
  const [occasion, setOccasion] = useState<OccasionOption>("Casual / University");
  const [weather, setWeather] = useState<WeatherOption>("Mild / Breezy");
  const [vibe, setVibe] = useState<StyleVibeOption>("Chic & Modern");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedOutfits, setGeneratedOutfits] = useState<GeneratedOutfit[]>([]);
  const [sourceNote, setSourceNote] = useState<string | null>(null);

  const wardrobeById = new Map(wardrobe.map((item) => [item.id, item]));
  const savedTitles = new Set(savedOutfits.map((s) => s.title));

  async function handleGenerate() {
    if (wardrobe.length === 0) return;
    setIsGenerating(true);
    setSourceNote(null);

    try {
      const res = await fetch("/api/aura-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate-outfits",
          wardrobe,
          occasion,
          weather,
          vibe,
        }),
      });
      const data = await res.json();
      setGeneratedOutfits(Array.isArray(data.outfits) ? data.outfits : []);
      setSourceNote(
        data.source === "ai"
          ? "Styled dynamically by Aura Bliss AI using your current wardrobe."
          : "Styled with Aura Bliss Atelier Harmony Engine."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#C5A059]/15 px-3 py-1 text-xs font-medium text-[#7D5D22]">
              <Sparkles className="h-3.5 w-3.5" />
              AI OUTFIT ARCHITECT
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#18181B]">
              Curate 3 Complete Looks
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Select your occasion, forecast, and aesthetic vibe—Aura Bliss composes three
              complete ensembles directly from your Smart Wardrobe.
            </p>
          </div>

          <button
            type="button"
            disabled={isGenerating || wardrobe.length === 0}
            onClick={handleGenerate}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#B76E79] disabled:opacity-50 cursor-pointer"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4 text-[#C5A059]" />
            )}
            Generate 3 Outfits
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Occasion */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Occasion
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {OCCASIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setOccasion(opt)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    occasion === opt
                      ? "bg-[#18181B] text-white"
                      : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#3F3F46] hover:border-[#B76E79]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Weather */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Weather
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {WEATHERS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setWeather(opt)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    weather === opt
                      ? "bg-[#B76E79] text-white"
                      : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#3F3F46] hover:border-[#B76E79]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Style Vibe */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Style Vibe
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {VIBES.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setVibe(opt)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    vibe === opt
                      ? "bg-[#C5A059] text-white"
                      : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#3F3F46] hover:border-[#C5A059]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Empty Wardrobe Guard */}
      {wardrobe.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8CFC3] bg-white p-10 text-center">
          <p className="text-sm text-[#52525B]">
            Your Smart Wardrobe is currently empty. Load the 10-piece curated wardrobe or upload
            your clothes first to generate personalized outfits.
          </p>
          <button
            type="button"
            onClick={onLoadSampleWardrobe}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#B76E79] cursor-pointer"
          >
            <Wand2 className="h-4 w-4 text-[#C5A059]" />
            Load Sample Wardrobe
          </button>
        </div>
      ) : (
        <>
          {sourceNote && (
            <p className="text-xs font-medium text-[#71717A] px-1">{sourceNote}</p>
          )}

          {/* Generated 3 Outfits */}
          {generatedOutfits.length > 0 && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {generatedOutfits.map((outfit) => {
                const items = outfit.itemIds
                  .map((id) => wardrobeById.get(id))
                  .filter((x): x is WardrobeItem => Boolean(x));
                const heroItem =
                  items.find(
                    (i) =>
                      i.category === "Eastern & Kurtis" ||
                      i.category === "Dresses" ||
                      i.category === "Tops" ||
                      i.category === "Outerwear"
                  ) || items[0];
                const isSaved = savedTitles.has(outfit.title);

                return (
                  <div
                    key={outfit.id}
                    className="flex flex-col rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B76E79]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#B76E79]">
                          <Palette className="h-3 w-3" />
                          {outfit.colorHarmony} • {outfit.harmonyScore}%
                        </span>
                        <h3 className="mt-2 font-editorial text-xl font-semibold text-[#18181B]">
                          {outfit.title}
                        </h3>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      {items.map((piece) => (
                        <div
                          key={piece.id}
                          className="flex flex-col items-center rounded-2xl border border-[#EFE9E0] bg-[#FAF8F5] p-2.5 text-center"
                        >
                          <img
                            src={piece.imageDataUrl}
                            alt={piece.name}
                            className="h-24 w-24 object-contain"
                          />
                          <p className="mt-1.5 line-clamp-1 text-xs font-medium text-[#18181B]">
                            {piece.name}
                          </p>
                          <span className="text-[10px] text-[#71717A]">{piece.category}</span>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-[#52525B]">
                      {outfit.stylingRationale}
                    </p>
                    <div className="mt-3 rounded-2xl bg-[#FAF8F5] px-3 py-2 text-xs text-[#3F3F46] border border-[#EFE9E0]">
                      <span className="font-semibold text-[#C5A059]">Finishing Touch: </span>
                      {outfit.accessoryTip}
                    </div>

                    <div className="mt-auto pt-4 flex flex-wrap gap-2 border-t border-[#F1ECE4]">
                      <button
                        type="button"
                        disabled={isSaved}
                        onClick={() =>
                          onSaveOutfit({
                            ...outfit,
                            createdAt: new Date().toISOString(),
                          })
                        }
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                          isSaved
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-[#18181B] text-white hover:bg-[#B76E79]"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5" />
                            Saved
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-3.5 w-3.5" />
                            Save Outfit
                          </>
                        )}
                      </button>

                      {heroItem && (
                        <button
                          type="button"
                          onClick={() => onTryOnOutfitItem(heroItem)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#B76E79]/50 px-4 py-2 text-xs font-medium text-[#B76E79] transition hover:bg-[#B76E79]/5 cursor-pointer"
                        >
                          Try On Virtually
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Saved Lookbook */}
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-2xl font-semibold text-[#18181B]">
              Saved Lookbook ({savedOutfits.length})
            </h3>
            <p className="text-xs text-[#71717A]">
              Persisted automatically in your browser for quick dressing.
            </p>
          </div>
        </div>

        {savedOutfits.length === 0 ? (
          <p className="mt-4 text-sm text-[#71717A]">
            No saved outfits yet. Generate combinations above and click &ldquo;Save Outfit&rdquo;.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedOutfits.map((outfit) => {
              const items = outfit.itemIds
                .map((id) => wardrobeById.get(id))
                .filter((x): x is WardrobeItem => Boolean(x));

              return (
                <div
                  key={outfit.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#B76E79]">
                        {outfit.occasion}
                      </span>
                      <span className="text-xs text-[#71717A]">• {outfit.vibe}</span>
                    </div>
                    <h4 className="mt-1 font-editorial text-lg font-semibold text-[#18181B]">
                      {outfit.title}
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {items.map((p) => (
                        <span
                          key={p.id}
                          className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-[#3F3F46] border border-[#E8E1D7]"
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedOutfit(outfit.id)}
                    className="rounded-full p-2 text-[#71717A] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    title="Remove saved outfit"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
