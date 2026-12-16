"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Palette,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  PATTERN_TYPES,
  type ColorMatchResponse,
  type PatternType,
  type WardrobeItem,
} from "@/lib/types";

interface ColorMatchTabProps {
  wardrobe: WardrobeItem[];
}

interface SwatchCandidate {
  id: string;
  name: string;
  primaryColor: string;
  primaryHex: string;
  pattern: PatternType;
  imageDataUrl?: string;
}

const PRESET_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: "Alabaster Ivory", hex: "#F4EFE6" },
  { name: "Rose Gold", hex: "#B76E79" },
  { name: "Champagne Gold", hex: "#C5A059" },
  { name: "Obsidian Black", hex: "#1E1E22" },
  { name: "Emerald Green", hex: "#1F5648" },
  { name: "Midnight Navy", hex: "#1D2944" },
  { name: "Sage Olive", hex: "#879B84" },
  { name: "Deep Crimson", hex: "#8B2635" },
];

export default function ColorMatchTab({ wardrobe }: ColorMatchTabProps) {
  const [mode, setMode] = useState<"wardrobe" | "custom">(
    wardrobe.length >= 2 ? "wardrobe" : "custom"
  );
  const [selectedWardrobeIds, setSelectedWardrobeIds] = useState<string[]>(() =>
    wardrobe.slice(0, 2).map((w) => w.id)
  );
  const [customSwatches, setCustomSwatches] = useState<SwatchCandidate[]>([
    {
      id: "sw-1",
      name: "Ivory Base Piece",
      primaryColor: "Alabaster Ivory",
      primaryHex: "#F4EFE6",
      pattern: "Solid",
    },
    {
      id: "sw-2",
      name: "Rose-Gold Statement Layer",
      primaryColor: "Rose Gold",
      primaryHex: "#B76E79",
      pattern: "Embroidered",
    },
  ]);

  const [newColorName, setNewColorName] = useState("Emerald Green");
  const [newColorHex, setNewColorHex] = useState("#1F5648");
  const [newPattern, setNewPattern] = useState<PatternType>("Solid");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ColorMatchResponse | null>(null);

  function toggleWardrobePick(id: string) {
    setResult(null);
    setSelectedWardrobeIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function addCustomSwatch() {
    if (customSwatches.length >= 3) return;
    setResult(null);
    setCustomSwatches((prev) => [
      ...prev,
      {
        id: `sw-${Date.now()}`,
        name: `${newColorName} (${newPattern})`,
        primaryColor: newColorName,
        primaryHex: newColorHex,
        pattern: newPattern,
      },
    ]);
  }

  const activeItems: SwatchCandidate[] =
    mode === "wardrobe"
      ? wardrobe
          .filter((w) => selectedWardrobeIds.includes(w.id))
          .map((w) => ({
            id: w.id,
            name: w.name,
            primaryColor: w.primaryColor,
            primaryHex: w.primaryHex,
            pattern: w.pattern,
            imageDataUrl: w.imageDataUrl,
          }))
      : customSwatches;

  async function runColorMatch() {
    if (activeItems.length < 2) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/aura-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "color-match",
          items: activeItems,
        }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#B76E79]/10 px-3 py-1 text-xs font-medium text-[#B76E79]">
              <Palette className="h-3.5 w-3.5" />
              SMART COLOR &amp; PATTERN THEORY
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#18181B]">
              Color &amp; Pattern Compatibility Studio
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Pick 2 or 3 garments from your wardrobe—or test custom fabric swatches—for an AI
              color harmony score, theory breakdown, and pattern clash inspection.
            </p>
          </div>

          <div className="flex rounded-full border border-[#E8E1D7] bg-[#FAF8F5] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("wardrobe");
                setResult(null);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                mode === "wardrobe" ? "bg-[#18181B] text-white" : "text-[#52525B]"
              }`}
            >
              From Wardrobe ({wardrobe.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("custom");
                setResult(null);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                mode === "custom" ? "bg-[#18181B] text-white" : "text-[#52525B]"
              }`}
            >
              Custom Swatches
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Picker Column */}
        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm lg:col-span-7">
          {mode === "wardrobe" ? (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
                  Select 2–3 Wardrobe Pieces ({selectedWardrobeIds.length}/3)
                </h3>
              </div>
              {wardrobe.length < 2 ? (
                <p className="mt-4 text-sm text-[#71717A]">
                  Add at least 2 wardrobe items (or switch to Custom Swatches above) to run a
                  compatibility test.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {wardrobe.map((item) => {
                    const selected = selectedWardrobeIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleWardrobePick(item.id)}
                        className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                          selected
                            ? "border-[#B76E79] bg-[#B76E79]/6 ring-1 ring-[#B76E79]"
                            : "border-[#E8E1D7] bg-[#FAF8F5] hover:border-[#C5A059]"
                        }`}
                      >
                        <img
                          src={item.imageDataUrl}
                          alt={item.name}
                          className="h-14 w-14 shrink-0 rounded-xl bg-white object-contain p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#18181B]">
                            {item.name}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#52525B]">
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: item.primaryHex }}
                            />
                            {item.primaryColor} • {item.pattern}
                          </div>
                        </div>
                        {selected && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B76E79]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
                Build Custom Color &amp; Pattern Pairing ({customSwatches.length}/3)
              </h3>

              <div className="flex flex-wrap gap-2">
                {PRESET_SWATCHES.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setNewColorName(p.name);
                      setNewColorHex(p.hex);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D7] bg-[#FAF8F5] px-3 py-1 text-xs text-[#18181B] hover:border-[#B76E79] cursor-pointer"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: p.hex }}
                    />
                    {p.name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-xl border border-[#E8E1D7] bg-white p-0.5"
                  />
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3 py-2 text-xs"
                  />
                </div>
                <select
                  value={newPattern}
                  onChange={(e) => setNewPattern(e.target.value as PatternType)}
                  className="rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3 py-2 text-xs"
                >
                  {PATTERN_TYPES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={customSwatches.length >= 3}
                  onClick={addCustomSwatch}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#18181B] px-4 py-2 text-xs font-medium text-white hover:bg-[#B76E79] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Swatch
                </button>
              </div>

              <div className="space-y-2 pt-2">
                {customSwatches.map((sw) => (
                  <div
                    key={sw.id}
                    className="flex items-center justify-between rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] px-4 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-8 w-8 rounded-full border border-black/15"
                        style={{ backgroundColor: sw.primaryHex }}
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#18181B]">{sw.primaryColor}</p>
                        <p className="text-[11px] text-[#71717A]">{sw.pattern} texture</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomSwatches((prev) => prev.filter((x) => x.id !== sw.id))
                      }
                      className="rounded-full p-1.5 text-[#71717A] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-[#F1ECE4] pt-4">
            <div className="flex -space-x-2">
              {activeItems.map((item) => (
                <span
                  key={item.id}
                  title={item.primaryColor}
                  className="h-8 w-8 rounded-full border-2 border-white shadow-xs"
                  style={{ backgroundColor: item.primaryHex }}
                />
              ))}
            </div>

            <button
              type="button"
              disabled={isAnalyzing || activeItems.length < 2}
              onClick={runColorMatch}
              className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#B76E79] disabled:opacity-50 cursor-pointer"
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#C5A059]" />
              )}
              Analyze Color Compatibility
            </button>
          </div>
        </div>

        {/* Result Column */}
        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm lg:col-span-5">
          {!result ? (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
              <Palette className="h-10 w-10 text-[#C5A059]" />
              <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#18181B]">
                Ready for Color Audit
              </h3>
              <p className="mt-1 max-w-xs text-xs text-[#71717A]">
                Select 2 or 3 garments or swatches on the left and click &ldquo;Analyze Color
                Compatibility&rdquo;.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="inline-flex rounded-full bg-[#C5A059]/15 px-3 py-1 text-xs font-semibold text-[#7D5D22]">
                    {result.colorTheoryRule}
                  </span>
                  <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#18181B]">
                    Compatibility Report
                  </h3>
                </div>

                <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-[#B76E79] bg-[#FAF8F5]">
                  <span className="font-editorial text-2xl font-bold text-[#18181B]">
                    {result.compatibilityScore}%
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-[#71717A]">
                    Score
                  </span>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#3F3F46]">{result.verdict}</p>

              <div className="rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#18181B]">Pattern Clash Check</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      result.patternClashCheck === "Harmonious"
                        ? "bg-emerald-100 text-emerald-800"
                        : result.patternClashCheck === "Balanced Contrast"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {result.patternClashCheck}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#52525B]">{result.patternAnalysis}</p>
              </div>

              <div className="text-xs">
                <span className="font-semibold text-[#18181B]">Recommended Accent: </span>
                <span className="text-[#B76E79] font-medium">
                  {result.recommendedAccentColor}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                  How to Elevate This Pairing
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-[#3F3F46]">
                  {result.elevationTips.map((tip, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-[#C5A059]">✦</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
