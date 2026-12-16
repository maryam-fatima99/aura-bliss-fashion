"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Heart,
  Plus,
  ShoppingBag,
  Sparkles,
  Wallet,
} from "lucide-react";
import { buildBudgetBundle, type CatalogItemWithArt } from "@/lib/catalog";
import {
  WARDROBE_CATEGORIES,
  type FormalityType,
  type WardrobeCategory,
  type WardrobeItem,
} from "@/lib/types";

interface BudgetPlannerTabProps {
  wardrobe: WardrobeItem[];
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToWardrobe: (item: CatalogItemWithArt) => void;
  onTryOnCatalogItem: (item: CatalogItemWithArt) => void;
}

const OCCASION_FILTERS: Array<FormalityType | "All Occasions"> = [
  "All Occasions",
  "Casual / University",
  "Office / Formal",
  "Festive / Wedding",
  "Evening / Party",
  "Travel",
];

export default function BudgetPlannerTab({
  wardrobe,
  wishlistIds,
  onToggleWishlist,
  onAddToWardrobe,
  onTryOnCatalogItem,
}: BudgetPlannerTabProps) {
  const [budgetPkr, setBudgetPkr] = useState<number>(15000);
  const [occasion, setOccasion] = useState<FormalityType | "All Occasions">("All Occasions");
  const [category, setCategory] = useState<WardrobeCategory | "All Categories">("All Categories");

  const bundle = useMemo(
    () => buildBudgetBundle(budgetPkr, occasion, category, wardrobe),
    [budgetPkr, occasion, category, wardrobe]
  );

  const ownedNames = useMemo(
    () => new Set(wardrobe.map((w) => w.name.toLowerCase())),
    [wardrobe]
  );

  const utilizationPercent =
    budgetPkr > 0 ? Math.min(100, Math.round((bundle.totalCostPkr / budgetPkr) * 100)) : 0;

  function addAllToWishlist() {
    bundle.bundleItems.forEach((item) => {
      if (!wishlistIds.includes(item.id)) {
        onToggleWishlist(item.id);
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#C5A059]/15 px-3 py-1 text-xs font-medium text-[#7D5D22]">
              <Wallet className="h-3.5 w-3.5" />
              SMART BUDGET CURATOR
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#18181B]">
              Budget-Based Wardrobe Bundles
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Slide your budget between Rs. 2,000 and Rs. 50,000. Aura Bliss builds a complete
              missing-piece shopping bundle strictly within your limit.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] px-5 py-3 text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
              Selected Budget Cap
            </span>
            <p className="font-editorial text-3xl font-bold text-[#18181B]">
              Rs. {budgetPkr.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Budget Slider */}
        <div className="mt-6 space-y-2">
          <input
            type="range"
            min={2000}
            max={50000}
            step={500}
            value={budgetPkr}
            onChange={(e) => setBudgetPkr(Number(e.target.value))}
            className="w-full accent-[#B76E79]"
          />
          <div className="flex justify-between font-mono text-xs text-[#71717A]">
            <span>Rs. 2,000</span>
            <span>Rs. 15,000</span>
            <span>Rs. 30,000</span>
            <span>Rs. 50,000</span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Occasion Focus
            </label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value as FormalityType | "All Occasions")}
              className="mt-1.5 w-full rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#18181B]"
            >
              {OCCASION_FILTERS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Category Focus
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as WardrobeCategory | "All Categories")
              }
              className="mt-1.5 w-full rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#18181B]"
            >
              <option value="All Categories">All Categories (Diverse Bundle)</option>
              {WARDROBE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bundle Summary & Items */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B76E79]">
              <Sparkles className="h-4 w-4" />
              {bundle.bundleTitle}
            </div>

            <div>
              <p className="text-xs text-[#71717A]">Total Bundle Cost</p>
              <p className="font-editorial text-4xl font-bold text-[#18181B]">
                Rs. {bundle.totalCostPkr.toLocaleString()}
              </p>
              <p className="mt-1 text-xs font-medium text-emerald-700">
                Remaining under budget: Rs. {bundle.remainingBudgetPkr.toLocaleString()}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#52525B]">
                <span>Budget Utilization</span>
                <span className="font-mono">{utilizationPercent}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#EFE9E0]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B76E79] to-[#C5A059] transition-all"
                  style={{ width: `${utilizationPercent}%` }}
                />
              </div>
            </div>

            {/* Itemized Breakdown */}
            <div className="space-y-2 border-t border-[#F1ECE4] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                Itemized Receipt
              </p>
              {bundle.bundleItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-2 text-xs">
                  <span className="truncate text-[#3F3F46]">{item.name}</span>
                  <span className="shrink-0 font-mono font-semibold text-[#18181B]">
                    Rs. {item.pricePkr.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#C5A059]/35 bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#52525B]">
              <span className="font-semibold text-[#7D5D22]">Savings &amp; Value Tip: </span>
              {bundle.valueSavingsTip}
            </div>

            {bundle.bundleItems.length > 0 && (
              <button
                type="button"
                onClick={addAllToWishlist}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#18181B] py-2.5 text-xs font-medium text-white hover:bg-[#B76E79] cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4 text-[#C5A059]" />
                Save Entire Bundle to Wishlist
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          {bundle.bundleItems.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#D8CFC3] bg-white p-10 text-center text-sm text-[#52525B]">
              No unowned catalog pieces fit this narrow filter within Rs.{" "}
              {budgetPkr.toLocaleString()}. Try increasing your budget slider or choosing
              &ldquo;All Categories&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {bundle.bundleItems.map((item) => {
                const isWishlisted = wishlistIds.includes(item.id);
                const isOwned = ownedNames.has(item.name.toLowerCase());
                return (
                  <div
                    key={item.id}
                    className="flex flex-col rounded-3xl border border-[#E8E1D7] bg-white p-4 shadow-sm"
                  >
                    <div className="relative flex h-44 items-center justify-center rounded-2xl bg-[#FAF8F5] p-3">
                      <img
                        src={item.imageDataUrl}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#18181B] shadow-xs">
                        {item.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(item.id)}
                        className="absolute right-3 top-3 rounded-full bg-white p-1.5 shadow-xs cursor-pointer"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isWishlisted ? "fill-[#B76E79] text-[#B76E79]" : "text-[#52525B]"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium text-[#B76E79]">{item.brand}</p>
                        <h3 className="font-editorial text-lg font-semibold text-[#18181B]">
                          {item.name}
                        </h3>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#18181B]">
                        Rs. {item.pricePkr.toLocaleString()}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#52525B]">{item.description}</p>

                    <div className="mt-auto pt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onTryOnCatalogItem(item)}
                        className="flex-1 rounded-full bg-[#18181B] py-2 text-xs font-medium text-white hover:bg-[#B76E79] cursor-pointer"
                      >
                        Try On
                      </button>
                      <button
                        type="button"
                        disabled={isOwned}
                        onClick={() => onAddToWardrobe(item)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E8E1D7] px-3 py-2 text-xs font-medium text-[#18181B] hover:border-[#C5A059] cursor-pointer"
                      >
                        {isOwned ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            Wardrobe
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
