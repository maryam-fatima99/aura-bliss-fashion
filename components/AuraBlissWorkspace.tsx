"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart3,
  MessageCircleHeart,
  Palette,
  Shirt,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Wallet,
  Wand2,
} from "lucide-react";
import type { CatalogItemWithArt } from "@/lib/catalog";
import { getSampleWardrobeItems } from "@/lib/sample-wardrobe";
import type { ActiveTab, GeneratedOutfit, WardrobeItem } from "@/lib/types";
import BudgetPlannerTab from "./BudgetPlannerTab";
import ColorMatchTab from "./ColorMatchTab";
import OutfitGeneratorTab from "./OutfitGeneratorTab";
import PersonalStylistTab from "./PersonalStylistTab";
import SmartWardrobeTab from "./SmartWardrobeTab";
import VirtualTryOnTab, { type TryOnGarmentInput } from "./VirtualTryOnTab";
import WardrobeInsightsTab from "./WardrobeInsightsTab";
import WindowShoppingTab from "./WindowShoppingTab";

const STORAGE_WARDROBE = "aura_bliss_wardrobe_v1";
const STORAGE_OUTFITS = "aura_bliss_outfits_v1";
const STORAGE_WISHLIST = "aura_bliss_wishlist_v1";

const NAV_TABS: Array<{
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "wardrobe", label: "Smart Wardrobe", icon: Shirt },
  { id: "outfits", label: "Outfit Generator", icon: Sparkles },
  { id: "tryon", label: "Virtual Try-On", icon: UserCheck },
  { id: "shopping", label: "Window Shop", icon: ShoppingBag },
  { id: "stylist", label: "AI Stylist", icon: MessageCircleHeart },
  { id: "colormatch", label: "Color Match", icon: Palette },
  { id: "budget", label: "Budget Planner", icon: Wallet },
  { id: "insights", label: "Insights", icon: BarChart3 },
];

export default function AuraBlissWorkspace() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("wardrobe");
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [savedOutfits, setSavedOutfits] = useState<GeneratedOutfit[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [tryOnGarment, setTryOnGarment] = useState<TryOnGarmentInput | null>(null);
  const [shoppingFilterTag, setShoppingFilterTag] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const rawW = localStorage.getItem(STORAGE_WARDROBE);
      const rawO = localStorage.getItem(STORAGE_OUTFITS);
      const rawL = localStorage.getItem(STORAGE_WISHLIST);
      if (rawW) setWardrobe(JSON.parse(rawW));
      if (rawO) setSavedOutfits(JSON.parse(rawO));
      if (rawL) setWishlistIds(JSON.parse(rawL));
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_WARDROBE, JSON.stringify(wardrobe));
    } catch {
      // Ignore quota errors
    }
  }, [wardrobe, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_OUTFITS, JSON.stringify(savedOutfits));
    } catch {
      // Ignore quota errors
    }
  }, [savedOutfits, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlistIds));
    } catch {
      // Ignore quota errors
    }
  }, [wishlistIds, hydrated]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  function handleLoadSampleWardrobe() {
    const samples = getSampleWardrobeItems();
    setWardrobe((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const newOnes = samples.filter((s) => !existingIds.has(s.id));
      if (newOnes.length === 0) {
        return samples;
      }
      return [...newOnes, ...prev];
    });
    notify("Loaded 10 curated eastern & western sample pieces into Smart Wardrobe.");
  }

  function handleAddWardrobeItem(item: WardrobeItem) {
    setWardrobe((prev) => [item, ...prev]);
    notify(`Added "${item.name}" to your Smart Wardrobe.`);
  }

  function handleUpdateWardrobeItem(updated: WardrobeItem) {
    setWardrobe((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
    notify(`Updated "${updated.name}".`);
  }

  function handleDeleteWardrobeItem(id: string) {
    setWardrobe((prev) => prev.filter((w) => w.id !== id));
    notify("Removed item from Smart Wardrobe.");
  }

  function handleLogWear(id: string) {
    setWardrobe((prev) =>
      prev.map((w) => (w.id === id ? { ...w, wears: w.wears + 1 } : w))
    );
    notify("Wear logged (+1). Insights updated.");
  }

  function handleSaveOutfit(outfit: GeneratedOutfit) {
    setSavedOutfits((prev) => [outfit, ...prev]);
    notify(`Saved "${outfit.title}" to your Lookbook.`);
  }

  function handleDeleteSavedOutfit(id: string) {
    setSavedOutfits((prev) => prev.filter((o) => o.id !== id));
    notify("Removed outfit from Lookbook.");
  }

  function handleToggleWishlist(id: string) {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleAddCatalogToWardrobe(catItem: CatalogItemWithArt) {
    const newItem: WardrobeItem = {
      id: `cat-owned-${catItem.id}-${Date.now()}`,
      name: catItem.name,
      category: catItem.category,
      primaryColor: catItem.primaryColor,
      primaryHex: catItem.primaryHex,
      secondaryColor: catItem.secondaryColor,
      secondaryHex: catItem.secondaryHex,
      pattern: catItem.pattern,
      season: catItem.season,
      formality: catItem.formality,
      tags: catItem.tags,
      imageDataUrl: catItem.imageDataUrl,
      wears: 0,
      estimatedPricePkr: catItem.pricePkr,
      brand: catItem.brand,
      silhouette: catItem.silhouette,
      notes: catItem.description,
      createdAt: new Date().toISOString(),
    };
    setWardrobe((prev) => [newItem, ...prev]);
    notify(`Added "${catItem.name}" to your Smart Wardrobe.`);
  }

  function handleTryOnWardrobeItem(item: WardrobeItem) {
    setTryOnGarment({
      id: item.id,
      name: item.name,
      category: item.category,
      primaryColor: item.primaryColor,
      imageDataUrl: item.imageDataUrl,
      sourceType: "wardrobe",
    });
    setActiveTab("tryon");
  }

  function handleTryOnCatalogItem(item: CatalogItemWithArt) {
    setTryOnGarment({
      id: item.id,
      name: item.name,
      category: item.category,
      primaryColor: item.primaryColor,
      imageDataUrl: item.imageDataUrl,
      sourceType: "catalog",
    });
    setActiveTab("tryon");
  }

  function handleShopGapTag(tag: string) {
    setShoppingFilterTag(tag);
    setActiveTab("shopping");
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#18181B]">
      {/* Editorial Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E8E1D7] bg-[#FAF8F5]/92 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#18181B] text-[#C5A059] shadow-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-baseline gap-2.5">
                  <h1 className="font-editorial text-2xl font-bold tracking-wider text-[#18181B] sm:text-3xl">
                    AURA BLISS
                  </h1>
                  <span className="rounded-full border border-[#C5A059]/50 bg-[#C5A059]/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#7D5D22]">
                    BY MARYAM
                  </span>
                </div>
                <p className="text-[11px] tracking-wide text-[#71717A]">
                  Maryam Fatima Atelier • AI Wardrobe, Virtual Try-On &amp; Luxury Styling
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#E8E1D7] bg-white px-3 py-1 text-xs font-medium text-[#3F3F46]">
                Closet: <strong className="text-[#18181B]">{wardrobe.length}</strong>
              </span>
              <span className="rounded-full border border-[#E8E1D7] bg-white px-3 py-1 text-xs font-medium text-[#3F3F46]">
                Lookbook: <strong className="text-[#B76E79]">{savedOutfits.length}</strong>
              </span>
              <span className="rounded-full border border-[#E8E1D7] bg-white px-3 py-1 text-xs font-medium text-[#3F3F46]">
                Wishlist: <strong className="text-[#C5A059]">{wishlistIds.length}</strong>
              </span>
              {wardrobe.length === 0 && (
                <button
                  type="button"
                  onClick={handleLoadSampleWardrobe}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#B76E79] cursor-pointer"
                >
                  <Wand2 className="h-3.5 w-3.5 text-[#C5A059]" />
                  Load Sample Wardrobe
                </button>
              )}
            </div>
          </div>

          {/* Navigation Pills */}
          <nav className="-mx-1 flex gap-1.5 overflow-x-auto pb-3 pt-1">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#18181B] text-white shadow-sm"
                      : "border border-[#E8E1D7] bg-white text-[#3F3F46] hover:border-[#B76E79] hover:text-[#18181B]"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? "text-[#C5A059]" : "text-[#B76E79]"}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {activeTab === "wardrobe" && (
          <SmartWardrobeTab
            wardrobe={wardrobe}
            onAddItem={handleAddWardrobeItem}
            onUpdateItem={handleUpdateWardrobeItem}
            onDeleteItem={handleDeleteWardrobeItem}
            onLogWear={handleLogWear}
            onLoadSampleWardrobe={handleLoadSampleWardrobe}
            onTryOnItem={handleTryOnWardrobeItem}
          />
        )}

        {activeTab === "outfits" && (
          <OutfitGeneratorTab
            wardrobe={wardrobe}
            savedOutfits={savedOutfits}
            onSaveOutfit={handleSaveOutfit}
            onDeleteSavedOutfit={handleDeleteSavedOutfit}
            onTryOnOutfitItem={handleTryOnWardrobeItem}
            onLoadSampleWardrobe={handleLoadSampleWardrobe}
          />
        )}

        {activeTab === "tryon" && (
          <VirtualTryOnTab wardrobe={wardrobe} preselectedGarment={tryOnGarment} />
        )}

        {activeTab === "shopping" && (
          <WindowShoppingTab
            wardrobe={wardrobe}
            wishlistIds={wishlistIds}
            initialSearchFilter={shoppingFilterTag}
            onToggleWishlist={handleToggleWishlist}
            onAddToWardrobe={handleAddCatalogToWardrobe}
            onTryOnCatalogItem={handleTryOnCatalogItem}
          />
        )}

        {activeTab === "stylist" && <PersonalStylistTab wardrobe={wardrobe} />}

        {activeTab === "colormatch" && <ColorMatchTab wardrobe={wardrobe} />}

        {activeTab === "budget" && (
          <BudgetPlannerTab
            wardrobe={wardrobe}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToWardrobe={handleAddCatalogToWardrobe}
            onTryOnCatalogItem={handleTryOnCatalogItem}
          />
        )}

        {activeTab === "insights" && (
          <WardrobeInsightsTab
            wardrobe={wardrobe}
            onLoadSampleWardrobe={handleLoadSampleWardrobe}
            onShopGapTag={handleShopGapTag}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-[#E8E1D7] bg-white/70 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#71717A] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-editorial text-sm font-medium text-[#18181B]">
            AURA BLISS <span className="text-[#B76E79]">BY MARYAM</span> — Curated AI Fashion
            Atelier
          </p>
          <p>Designed by Maryam Fatima • Local Wardrobe Persistence &amp; Groq Vision AI</p>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full border border-[#C5A059]/50 bg-[#18181B] px-5 py-2.5 text-xs font-medium text-white shadow-xl">
          <span className="mr-2 text-[#C5A059]">✦</span>
          {toast}
        </div>
      )}
    </div>
  );
}
