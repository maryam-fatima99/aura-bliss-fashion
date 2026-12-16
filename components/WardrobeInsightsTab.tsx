"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Loader2,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wand2,
} from "lucide-react";
import {
  WARDROBE_CATEGORIES,
  type WardrobeInsightsResponse,
  type WardrobeItem,
} from "@/lib/types";

interface WardrobeInsightsTabProps {
  wardrobe: WardrobeItem[];
  onLoadSampleWardrobe: () => void;
  onShopGapTag: (tag: string) => void;
}

export default function WardrobeInsightsTab({
  wardrobe,
  onLoadSampleWardrobe,
  onShopGapTag,
}: WardrobeInsightsTabProps) {
  const [insights, setInsights] = useState<WardrobeInsightsResponse | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);

  const stats = useMemo(() => {
    const totalCount = wardrobe.length;
    const totalWears = wardrobe.reduce((sum, i) => sum + i.wears, 0);
    const totalValue = wardrobe.reduce((sum, i) => sum + (i.estimatedPricePkr || 0), 0);

    const categoryCounts = WARDROBE_CATEGORIES.map((cat) => ({
      category: cat,
      count: wardrobe.filter((w) => w.category === cat).length,
    }));

    const colorMap = new Map<string, { color: string; hex: string; count: number }>();
    wardrobe.forEach((w) => {
      const existing = colorMap.get(w.primaryColor);
      if (existing) {
        existing.count += 1;
      } else {
        colorMap.set(w.primaryColor, {
          color: w.primaryColor,
          hex: w.primaryHex,
          count: 1,
        });
      }
    });
    const palette = Array.from(colorMap.values()).sort((a, b) => b.count - a.count);

    const sortedByWear = [...wardrobe].sort((a, b) => b.wears - a.wears);
    const mostWorn = sortedByWear.slice(0, 3);
    const leastWorn = [...sortedByWear].reverse().slice(0, 3);

    const costPerWearList = wardrobe.map((item) => ({
      item,
      cpw: Math.round((item.estimatedPricePkr || 4000) / Math.max(1, item.wears)),
    }));

    return {
      totalCount,
      totalWears,
      totalValue,
      categoryCounts,
      palette,
      mostWorn,
      leastWorn,
      costPerWearList: costPerWearList.sort((a, b) => a.cpw - b.cpw),
    };
  }, [wardrobe]);

  async function runAiAudit() {
    if (wardrobe.length === 0) return;
    setIsAuditing(true);
    try {
      const res = await fetch("/api/aura-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "wardrobe-insights",
          wardrobe,
        }),
      });
      const data = await res.json();
      setInsights(data);
    } finally {
      setIsAuditing(false);
    }
  }

  if (wardrobe.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#D8CFC3] bg-white p-12 text-center">
        <BarChart3 className="mx-auto h-10 w-10 text-[#B76E79]" />
        <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#18181B]">
          No Wardrobe Data to Analyze Yet
        </h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-[#52525B]">
          Add items to your Smart Wardrobe or load our 10-piece curated sample wardrobe to unlock
          cost-per-wear analytics and AI wardrobe gap detection.
        </p>
        <button
          type="button"
          onClick={onLoadSampleWardrobe}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#B76E79] cursor-pointer"
        >
          <Wand2 className="h-4 w-4 text-[#C5A059]" />
          Load Sample Wardrobe
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & KPI Strip */}
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#B76E79]/10 px-3 py-1 text-xs font-medium text-[#B76E79]">
              <BarChart3 className="h-3.5 w-3.5" />
              WARDROBE ANALYTICS &amp; GAP AUDIT
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#18181B]">
              Wardrobe Insights Dashboard
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Track wear frequency, cost-per-wear efficiency, color balance, and AI-detected closet
              gaps.
            </p>
          </div>

          <button
            type="button"
            disabled={isAuditing}
            onClick={runAiAudit}
            className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#B76E79] disabled:opacity-50 cursor-pointer"
          >
            {isAuditing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-[#C5A059]" />
            )}
            Detect AI Wardrobe Gaps
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-[#EFE9E0] bg-[#FAF8F5] p-4">
            <span className="text-xs text-[#71717A]">Total Pieces</span>
            <p className="mt-1 font-editorial text-3xl font-bold text-[#18181B]">
              {stats.totalCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EFE9E0] bg-[#FAF8F5] p-4">
            <span className="text-xs text-[#71717A]">Logged Wears</span>
            <p className="mt-1 font-editorial text-3xl font-bold text-[#B76E79]">
              {stats.totalWears}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EFE9E0] bg-[#FAF8F5] p-4">
            <span className="text-xs text-[#71717A]">Wardrobe Value</span>
            <p className="mt-1 font-editorial text-2xl font-bold text-[#18181B]">
              Rs. {stats.totalValue.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EFE9E0] bg-[#FAF8F5] p-4">
            <span className="text-xs text-[#71717A]">Avg Cost / Wear</span>
            <p className="mt-1 font-editorial text-2xl font-bold text-[#C5A059]">
              Rs.{" "}
              {Math.round(stats.totalValue / Math.max(1, stats.totalWears)).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Category Distribution + Dominant Color Palette */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
          <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
            Category Distribution
          </h3>
          <div className="mt-4 space-y-3">
            {stats.categoryCounts.map(({ category, count }) => {
              const pct = Math.round((count / Math.max(1, stats.totalCount)) * 100);
              return (
                <div key={category}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#18181B]">{category}</span>
                    <span className="font-mono text-[#71717A]">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#FAF8F5] border border-[#EFE9E0]">
                    <div
                      className="h-full rounded-full bg-[#B76E79]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
          <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
            Dominant Color Palette
          </h3>
          <p className="mt-1 text-xs text-[#71717A]">
            Your most recurring wardrobe shades.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {stats.palette.map((swatch) => (
              <div
                key={swatch.color}
                className="flex items-center gap-2.5 rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2"
              >
                <span
                  className="h-7 w-7 rounded-full border border-black/15 shadow-xs"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div>
                  <p className="text-xs font-semibold text-[#18181B]">{swatch.color}</p>
                  <p className="text-[11px] text-[#71717A]">
                    {swatch.count} {swatch.count === 1 ? "piece" : "pieces"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Worn vs Least Worn + Cost Per Wear */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            <TrendingUp className="h-4 w-4" />
            Most Worn Heroes
          </div>
          <div className="mt-4 space-y-3">
            {stats.mostWorn.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-2xl border border-[#EFE9E0] bg-[#FAF8F5] p-2.5"
              >
                <img
                  src={item.imageDataUrl}
                  alt={item.name}
                  className="h-12 w-12 rounded-xl bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[#18181B]">{item.name}</p>
                  <p className="text-[11px] text-[#71717A]">{item.wears} wears logged</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B76E79]">
            <TrendingDown className="h-4 w-4" />
            Least Worn Gems
          </div>
          <div className="mt-4 space-y-3">
            {stats.leastWorn.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-2xl border border-[#EFE9E0] bg-[#FAF8F5] p-2.5"
              >
                <img
                  src={item.imageDataUrl}
                  alt={item.name}
                  className="h-12 w-12 rounded-xl bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[#18181B]">{item.name}</p>
                  <p className="text-[11px] text-[#71717A]">
                    {item.wears} {item.wears === 1 ? "wear" : "wears"} • Needs styling
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#C5A059]">
            Best Cost-Per-Wear Value
          </div>
          <div className="mt-4 space-y-2.5">
            {stats.costPerWearList.slice(0, 4).map(({ item, cpw }) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-[#EFE9E0] bg-[#FAF8F5] px-3 py-2 text-xs"
              >
                <span className="truncate font-medium text-[#18181B] pr-2">{item.name}</span>
                <span className="shrink-0 font-mono font-semibold text-[#18181B]">
                  Rs. {cpw.toLocaleString()}/wear
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Wardrobe Gaps */}
      {insights && (
        <div className="rounded-3xl border border-[#B76E79]/40 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="rounded-full bg-[#18181B] px-3 py-1 text-[11px] font-semibold text-[#C5A059]">
                {insights.wardrobePersonality}
              </span>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#18181B]">
                AI Detected Wardrobe Gaps &amp; Strengths
              </h3>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] px-4 py-2 text-center border border-[#E8E1D7]">
              <span className="text-[10px] uppercase tracking-wider text-[#71717A]">
                Versatility Score
              </span>
              <p className="font-editorial text-2xl font-bold text-[#B76E79]">
                {insights.versatilityScore}%
              </p>
            </div>
          </div>

          <p className="text-sm text-[#3F3F46]">{insights.summary}</p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {insights.gaps.map((gap, idx) => (
              <div
                key={idx}
                className="flex flex-col rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#71717A]">{gap.category}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      gap.priority === "High"
                        ? "bg-[#B76E79]/15 text-[#B76E79]"
                        : "bg-[#C5A059]/20 text-[#7D5D22]"
                    }`}
                  >
                    {gap.priority} Priority
                  </span>
                </div>
                <h4 className="mt-2 font-editorial text-lg font-semibold text-[#18181B]">
                  {gap.title}
                </h4>
                <p className="mt-1 text-xs text-[#52525B]">{gap.reason}</p>
                <button
                  type="button"
                  onClick={() => onShopGapTag(gap.suggestedSearchTag)}
                  className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B76E79] hover:underline cursor-pointer"
                >
                  Shop Gap in Window Catalog
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
