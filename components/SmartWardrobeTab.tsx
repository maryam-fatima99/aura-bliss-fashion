"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  Edit3,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { compressImageFile, generateSvgGarmentDataUrl, inferSilhouette } from "@/lib/image-utils";
import {
  PATTERN_TYPES,
  WARDROBE_CATEGORIES,
  type FormalityType,
  type PatternType,
  type SeasonType,
  type WardrobeCategory,
  type WardrobeItem,
} from "@/lib/types";

interface SmartWardrobeTabProps {
  wardrobe: WardrobeItem[];
  onAddItem: (item: WardrobeItem) => void;
  onUpdateItem: (item: WardrobeItem) => void;
  onDeleteItem: (id: string) => void;
  onLogWear: (id: string) => void;
  onLoadSampleWardrobe: () => void;
  onTryOnItem: (item: WardrobeItem) => void;
}

const FORMALITY_OPTIONS: FormalityType[] = [
  "Casual / University",
  "Office / Formal",
  "Festive / Wedding",
  "Evening / Party",
  "Travel",
];

const SEASON_OPTIONS: SeasonType[] = [
  "All-Season",
  "Spring / Summer",
  "Autumn / Winter",
  "Festive",
];

interface DraftFormState {
  id?: string;
  name: string;
  category: WardrobeCategory;
  primaryColor: string;
  primaryHex: string;
  secondaryColor: string;
  secondaryHex: string;
  pattern: PatternType;
  season: SeasonType;
  formality: FormalityType;
  tagsText: string;
  estimatedPricePkr: number;
  brand: string;
  notes: string;
  imageDataUrl: string;
  wears: number;
  createdAt?: string;
  compressionNote?: string;
}

function createEmptyDraft(): DraftFormState {
  return {
    name: "",
    category: "Tops",
    primaryColor: "Ivory",
    primaryHex: "#F4EFE6",
    secondaryColor: "Champagne Gold",
    secondaryHex: "#C5A059",
    pattern: "Solid",
    season: "All-Season",
    formality: "Casual / University",
    tagsText: "capsule, versatile",
    estimatedPricePkr: 4500,
    brand: "",
    notes: "",
    imageDataUrl: "",
    wears: 0,
  };
}

export default function SmartWardrobeTab({
  wardrobe,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onLogWear,
  onLoadSampleWardrobe,
  onTryOnItem,
}: SmartWardrobeTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<WardrobeCategory | "All">("All");
  const [selectedColor, setSelectedColor] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanBanner, setScanBanner] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftFormState | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const uniqueColors = useMemo(() => {
    const map = new Map<string, string>();
    wardrobe.forEach((item) => {
      if (!map.has(item.primaryColor)) {
        map.set(item.primaryColor, item.primaryHex);
      }
    });
    return Array.from(map.entries());
  }, [wardrobe]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wardrobe.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (selectedColor !== "All" && item.primaryColor !== selectedColor) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.primaryColor.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [wardrobe, selectedCategory, selectedColor, searchQuery]);

  async function handleImageSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsScanning(true);
    setScanBanner("Compressing photo (< 400 KB) & analyzing garment with Aura Vision AI...");

    try {
      const compressed = await compressImageFile(file, 1100, 400 * 1024);
      const res = await fetch("/api/aura-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recognize-item",
          imageDataUrl: compressed.dataUrl,
          fileName: file.name,
        }),
      });

      const data = await res.json();
      setDraft({
        name: data.name || "Curated Garment",
        category: data.category || "Tops",
        primaryColor: data.primaryColor || "Ivory",
        primaryHex: data.primaryHex || "#F3ECE2",
        secondaryColor: data.secondaryColor || "Champagne Gold",
        secondaryHex: data.secondaryHex || "#C5A059",
        pattern: data.pattern || "Solid",
        season: data.season || "All-Season",
        formality: data.formality || "Casual / University",
        tagsText: Array.isArray(data.tags) ? data.tags.join(", ") : "editorial, curated",
        estimatedPricePkr: Number(data.estimatedPricePkr) || 4800,
        brand: "",
        notes: "",
        imageDataUrl: compressed.dataUrl,
        wears: 0,
        compressionNote: `Compressed to ${compressed.width}×${compressed.height}px JPEG (${compressed.sizeKb} KB)${
          data.source === "ai" ? " • AI Vision Recognized" : " • Smart Auto-Tagged"
        }`,
      });
      setScanBanner(null);
    } catch {
      setScanBanner("Could not process image. Please try another photo.");
    } finally {
      setIsScanning(false);
    }
  }

  function openEditModal(item: WardrobeItem) {
    setDraft({
      id: item.id,
      name: item.name,
      category: item.category,
      primaryColor: item.primaryColor,
      primaryHex: item.primaryHex,
      secondaryColor: item.secondaryColor,
      secondaryHex: item.secondaryHex,
      pattern: item.pattern,
      season: item.season,
      formality: item.formality,
      tagsText: item.tags.join(", "),
      estimatedPricePkr: item.estimatedPricePkr,
      brand: item.brand || "",
      notes: item.notes || "",
      imageDataUrl: item.imageDataUrl,
      wears: item.wears,
      createdAt: item.createdAt,
    });
  }

  function handleSaveDraft(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || !draft.name.trim()) return;

    const tags = draft.tagsText
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const id = draft.id || `item-${Date.now()}`;
    const silhouette = inferSilhouette(draft.category, draft.name);
    const finalImage =
      draft.imageDataUrl ||
      generateSvgGarmentDataUrl({
        id,
        name: draft.name,
        category: draft.category,
        primaryHex: draft.primaryHex,
        secondaryHex: draft.secondaryHex,
        pattern: draft.pattern,
        silhouette,
      });

    const itemPayload: WardrobeItem = {
      id,
      name: draft.name.trim(),
      category: draft.category,
      primaryColor: draft.primaryColor.trim() || "Ivory",
      primaryHex: draft.primaryHex || "#F4EFE6",
      secondaryColor: draft.secondaryColor.trim() || "Gold",
      secondaryHex: draft.secondaryHex || "#C5A059",
      pattern: draft.pattern,
      season: draft.season,
      formality: draft.formality,
      tags: tags.length > 0 ? tags : ["curated"],
      imageDataUrl: finalImage,
      wears: draft.wears,
      estimatedPricePkr: Math.max(0, Number(draft.estimatedPricePkr) || 0),
      brand: draft.brand.trim() || undefined,
      notes: draft.notes.trim() || undefined,
      silhouette,
      createdAt: draft.createdAt || new Date().toISOString(),
    };

    if (draft.id) {
      onUpdateItem(itemPayload);
    } else {
      onAddItem(itemPayload);
    }
    setDraft(null);
  }

  return (
    <div className="space-y-6">
      {/* Header & AI Vision Upload Action Bar */}
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#B76E79]/10 px-3 py-1 text-xs font-medium tracking-wide text-[#B76E79]">
              <Sparkles className="h-3.5 w-3.5" />
              AI VISION CLOTHING RECOGNITION
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#18181B]">
              Smart Digital Wardrobe
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#52525B]">
              Upload or photograph any eastern or western garment. Aura Vision automatically compresses
              the image, detects fabric colors, pattern, season, formality, and styling tags.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelected}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleImageSelected}
            />

            <button
              type="button"
              disabled={isScanning}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#2E2E34] disabled:opacity-60 cursor-pointer"
            >
              {isScanning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 text-[#C5A059]" />
              )}
              Upload & AI Detect
            </button>

            <button
              type="button"
              disabled={isScanning}
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-[#B76E79]/40 bg-[#FAF8F5] px-4 py-2.5 text-sm font-medium text-[#18181B] transition hover:border-[#B76E79] hover:bg-[#B76E79]/5 cursor-pointer"
            >
              <Camera className="h-4 w-4 text-[#B76E79]" />
              Camera Scan
            </button>

            <button
              type="button"
              onClick={() => setDraft(createEmptyDraft())}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D7] bg-white px-4 py-2.5 text-sm font-medium text-[#18181B] transition hover:border-[#C5A059] cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#C5A059]" />
              Manual Add
            </button>

            <button
              type="button"
              onClick={onLoadSampleWardrobe}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/50 bg-[#C5A059]/10 px-4 py-2.5 text-sm font-medium text-[#7D5D22] transition hover:bg-[#C5A059]/20 cursor-pointer"
            >
              <Wand2 className="h-4 w-4" />
              Load Sample Wardrobe (10)
            </button>
          </div>
        </div>

        {scanBanner && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#B76E79]/30 bg-[#FAF8F5] px-4 py-3 text-sm text-[#18181B]">
            <Loader2 className="h-4 w-4 animate-spin text-[#B76E79]" />
            <span>{scanBanner}</span>
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by garment name, color, pattern, or tag..."
              className="w-full rounded-full border border-[#E8E1D7] bg-[#FAF8F5] py-2.5 pl-10 pr-4 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#B76E79] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-[#71717A]">
              Color:
            </span>
            <button
              type="button"
              onClick={() => setSelectedColor("All")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                selectedColor === "All"
                  ? "bg-[#18181B] text-white"
                  : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#52525B] hover:border-[#B76E79]"
              }`}
            >
              All Colors
            </button>
            {uniqueColors.map(([colorName, hex]) => (
              <button
                key={colorName}
                type="button"
                onClick={() => setSelectedColor(colorName)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  selectedColor === colorName
                    ? "bg-[#18181B] text-white"
                    : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#52525B] hover:border-[#B76E79]"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: hex }}
                />
                {colorName}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {(["All", ...WARDROBE_CATEGORIES] as const).map((cat) => {
            const count =
              cat === "All"
                ? wardrobe.length
                : wardrobe.filter((w) => w.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#B76E79] text-white shadow-sm"
                    : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#3F3F46] hover:border-[#B76E79]/60"
                }`}
              >
                {cat} <span className="opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wardrobe Grid */}
      {wardrobe.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8CFC3] bg-white p-12 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#B76E79]" />
          <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#18181B]">
            Your Atelier Wardrobe Awaits
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#52525B]">
            Upload a clothing photo for instant AI recognition, or load Maryam&apos;s 10-piece
            curated eastern &amp; western sample wardrobe to explore all 8 Aura Bliss modules right away.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onLoadSampleWardrobe}
              className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#2E2E34] cursor-pointer"
            >
              <Wand2 className="h-4 w-4 text-[#C5A059]" />
              Load Sample Wardrobe
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-[#B76E79] bg-white px-6 py-2.5 text-sm font-medium text-[#B76E79] transition hover:bg-[#B76E79]/5 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              Upload Garment Photo
            </button>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-10 text-center text-sm text-[#52525B]">
          No garments match your current filter. Try clearing the search or selecting &ldquo;All&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#E8E1D7] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#B76E79]/60 hover:shadow-md"
            >
              <div className="relative flex h-56 items-center justify-center bg-[#FAF8F5] p-4">
                <img
                  src={item.imageDataUrl}
                  alt={item.name}
                  className="max-h-full max-w-full rounded-xl object-contain"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#18181B] shadow-xs backdrop-blur-xs">
                  {item.category}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#18181B]/85 px-2.5 py-1 text-[11px] font-medium text-white">
                  {item.wears} {item.wears === 1 ? "wear" : "wears"}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-editorial text-lg font-semibold leading-snug text-[#18181B]">
                    {item.name}
                  </h3>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] px-2.5 py-0.5 border border-[#E8E1D7]">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.primaryHex }}
                    />
                    {item.primaryColor}
                  </span>
                  <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 border border-[#E8E1D7]">
                    {item.pattern}
                  </span>
                  <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 border border-[#E8E1D7]">
                    {item.season}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#71717A]">
                  {item.formality} • Rs. {item.estimatedPricePkr.toLocaleString()}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md bg-[#B76E79]/8 px-2 py-0.5 text-[11px] text-[#8F4D57]"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#F1ECE4]">
                  <button
                    type="button"
                    onClick={() => onLogWear(item.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#18181B] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#B76E79] cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Log Wear (+1)
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onTryOnItem(item)}
                      title="Try On Virtually"
                      className="rounded-full border border-[#E8E1D7] px-2.5 py-1.5 text-xs font-medium text-[#18181B] transition hover:border-[#B76E79] hover:text-[#B76E79] cursor-pointer"
                    >
                      Try On
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      title="Edit item"
                      className="rounded-full p-1.5 text-[#52525B] transition hover:bg-[#FAF8F5] hover:text-[#18181B] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      title="Delete item"
                      className="rounded-full p-1.5 text-[#52525B] transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Garment Modal */}
      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#F1ECE4] pb-4">
              <div>
                <h3 className="font-editorial text-2xl font-semibold text-[#18181B]">
                  {draft.id ? "Edit Wardrobe Piece" : "Confirm AI Detected Garment"}
                </h3>
                {draft.compressionNote && (
                  <p className="mt-1 text-xs font-medium text-[#B76E79]">
                    {draft.compressionNote}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="rounded-full p-1.5 text-[#52525B] hover:bg-[#FAF8F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDraft} className="mt-5 space-y-4">
              {draft.imageDataUrl && (
                <div className="flex justify-center rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] p-3">
                  <img
                    src={draft.imageDataUrl}
                    alt="Garment preview"
                    className="max-h-48 rounded-xl object-contain"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#52525B]">Item Name</label>
                  <input
                    required
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="e.g. Ivory Chikankari Lawn Kurti"
                    className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#B76E79] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B]">Category</label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({ ...draft, category: e.target.value as WardrobeCategory })
                    }
                    className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#B76E79] focus:outline-none"
                  >
                    {WARDROBE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B]">Pattern</label>
                  <select
                    value={draft.pattern}
                    onChange={(e) =>
                      setDraft({ ...draft, pattern: e.target.value as PatternType })
                    }
                    className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#B76E79] focus:outline-none"
                  >
                    {PATTERN_TYPES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B]">Primary Color</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={draft.primaryHex}
                      onChange={(e) => setDraft({ ...draft, primaryHex: e.target.value })}
                      className="h-9 w-11 cursor-pointer rounded-lg border border-[#E8E1D7] bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={draft.primaryColor}
                      onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3 py-2 text-sm text-[#18181B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B]">Secondary Color</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={draft.secondaryHex}
                      onChange={(e) => setDraft({ ...draft, secondaryHex: e.target.value })}
                      className="h-9 w-11 cursor-pointer rounded-lg border border-[#E8E1D7] bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={draft.secondaryColor}
                      onChange={(e) => setDraft({ ...draft, secondaryColor: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3 py-2 text-sm text-[#18181B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B]">Season</label>
                  <select
                    value={draft.season}
                    onChange={(e) => setDraft({ ...draft, season: e.target.value as SeasonType })}
                    className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#18181B]"
                  >
                    {SEASON_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B]">
                    Formality / Occasion
                  </label>
                  <select
                    value={draft.formality}
                    onChange={(e) =>
                      setDraft({ ...draft, formality: e.target.value as FormalityType })
                    }
                    className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#18181B]"
                  >
                    {FORMALITY_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B]">
                    Estimated Value (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={draft.estimatedPricePkr}
                    onChange={(e) =>
                      setDraft({ ...draft, estimatedPricePkr: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B]">
                    Brand (Optional)
                  </label>
                  <input
                    type="text"
                    value={draft.brand}
                    onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
                    placeholder="e.g. Khaas Loom"
                    className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#18181B]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#52525B]">
                    Styling Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={draft.tagsText}
                    onChange={(e) => setDraft({ ...draft, tagsText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#18181B]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-[#F1ECE4] pt-4">
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="rounded-full border border-[#E8E1D7] px-5 py-2 text-sm font-medium text-[#52525B] hover:bg-[#FAF8F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#18181B] px-6 py-2 text-sm font-medium text-white hover:bg-[#B76E79] cursor-pointer"
                >
                  {draft.id ? "Save Changes" : "Add to Smart Wardrobe"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
