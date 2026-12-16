"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  FlipHorizontal2,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { CATALOG_ITEMS, type CatalogItemWithArt } from "@/lib/catalog";
import { compressImageFile } from "@/lib/image-utils";
import { STUDIO_MODEL_TEMPLATES } from "@/lib/studio-models";
import type { TryOnReviewResponse, WardrobeItem } from "@/lib/types";

export interface TryOnGarmentInput {
  id: string;
  name: string;
  category: string;
  primaryColor: string;
  imageDataUrl: string;
  sourceType: "wardrobe" | "catalog";
}

interface VirtualTryOnTabProps {
  wardrobe: WardrobeItem[];
  preselectedGarment: TryOnGarmentInput | null;
}

type BlendModeOption = "source-over" | "multiply" | "soft-light";

const CANVAS_W = 540;
const CANVAS_H = 680;

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = src;
  });
}

function defaultPlacementForCategory(category: string): { x: number; y: number; scale: number } {
  switch (category) {
    case "Bottoms":
      return { x: CANVAS_W / 2, y: 455, scale: 0.92 };
    case "Footwear":
      return { x: CANVAS_W / 2, y: 585, scale: 0.45 };
    case "Dresses":
      return { x: CANVAS_W / 2, y: 365, scale: 1.08 };
    case "Accessories":
      return { x: 350, y: 360, scale: 0.52 };
    default:
      return { x: CANVAS_W / 2, y: 278, scale: 0.88 };
  }
}

export default function VirtualTryOnTab({
  wardrobe,
  preselectedGarment,
}: VirtualTryOnTabProps) {
  const allGarments = useMemo<TryOnGarmentInput[]>(() => {
    const fromWardrobe: TryOnGarmentInput[] = wardrobe.map((w) => ({
      id: w.id,
      name: w.name,
      category: w.category,
      primaryColor: w.primaryColor,
      imageDataUrl: w.imageDataUrl,
      sourceType: "wardrobe",
    }));
    const fromCatalog: TryOnGarmentInput[] = CATALOG_ITEMS.map((c: CatalogItemWithArt) => ({
      id: c.id,
      name: c.name,
      category: c.category,
      primaryColor: c.primaryColor,
      imageDataUrl: c.imageDataUrl,
      sourceType: "catalog",
    }));
    return [...fromWardrobe, ...fromCatalog];
  }, [wardrobe]);

  const [baseImageUrl, setBaseImageUrl] = useState<string>(STUDIO_MODEL_TEMPLATES[0].dataUrl);
  const [selectedGarment, setSelectedGarment] = useState<TryOnGarmentInput>(
    () => preselectedGarment || allGarments[0]
  );
  const [garmentTab, setGarmentTab] = useState<"wardrobe" | "catalog">(
    () => preselectedGarment?.sourceType || (wardrobe.length > 0 ? "wardrobe" : "catalog")
  );

  const [posX, setPosX] = useState<number>(CANVAS_W / 2);
  const [posY, setPosY] = useState<number>(280);
  const [scale, setScale] = useState<number>(0.88);
  const [rotation, setRotation] = useState<number>(0);
  const [opacity, setOpacity] = useState<number>(0.94);
  const [blendMode, setBlendMode] = useState<BlendModeOption>("source-over");
  const [flipH, setFlipH] = useState<boolean>(false);

  const [review, setReview] = useState<TryOnReviewResponse | null>(null);
  const [isReviewing, setIsReviewing] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{ dragging: boolean; offsetX: number; offsetY: number }>({
    dragging: false,
    offsetX: 0,
    offsetY: 0,
  });

  useEffect(() => {
    if (preselectedGarment) {
      setSelectedGarment(preselectedGarment);
      setGarmentTab(preselectedGarment.sourceType);
      const def = defaultPlacementForCategory(preselectedGarment.category);
      setPosX(def.x);
      setPosY(def.y);
      setScale(def.scale);
      setRotation(0);
      setFlipH(false);
      setReview(null);
    }
  }, [preselectedGarment]);

  const drawComposite = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = "#FAF8F5";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    try {
      const baseImg = await loadHtmlImage(baseImageUrl);
      const baseRatio = Math.min(CANVAS_W / baseImg.width, CANVAS_H / baseImg.height);
      const drawW = baseImg.width * baseRatio;
      const drawH = baseImg.height * baseRatio;
      const offsetX = (CANVAS_W - drawW) / 2;
      const offsetY = (CANVAS_H - drawH) / 2;
      ctx.drawImage(baseImg, offsetX, offsetY, drawW, drawH);
    } catch {
      // Fallback backdrop already filled
    }

    if (selectedGarment?.imageDataUrl) {
      try {
        const gImg = await loadHtmlImage(selectedGarment.imageDataUrl);
        const baseTargetW = 240;
        const aspect = gImg.height / (gImg.width || 1);
        const targetW = baseTargetW * scale;
        const targetH = targetW * aspect;

        ctx.save();
        ctx.translate(posX, posY);
        ctx.rotate((rotation * Math.PI) / 180);
        if (flipH) {
          ctx.scale(-1, 1);
        }
        ctx.globalAlpha = opacity;
        ctx.globalCompositeOperation = blendMode;
        ctx.drawImage(gImg, -targetW / 2, -targetH / 2, targetW, targetH);
        ctx.restore();
      } catch {
        // Ignore broken overlay load
      }
    }
  }, [baseImageUrl, selectedGarment, posX, posY, scale, rotation, opacity, blendMode, flipH]);

  useEffect(() => {
    drawComposite();
  }, [drawComposite]);

  function handleSelectGarment(g: TryOnGarmentInput) {
    setSelectedGarment(g);
    const def = defaultPlacementForCategory(g.category);
    setPosX(def.x);
    setPosY(def.y);
    setScale(def.scale);
    setRotation(0);
    setFlipH(false);
    setReview(null);
  }

  function handleResetPlacement() {
    const def = defaultPlacementForCategory(selectedGarment?.category || "Tops");
    setPosX(def.x);
    setPosY(def.y);
    setScale(def.scale);
    setRotation(0);
    setOpacity(0.94);
    setBlendMode("source-over");
    setFlipH(false);
  }

  async function handleUserPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const compressed = await compressImageFile(file, 1100, 400 * 1024);
    setBaseImageUrl(compressed.dataUrl);
    setReview(null);
  }

  function getCanvasCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const pt = getCanvasCoords(e);
    dragStateRef.current = {
      dragging: true,
      offsetX: pt.x - posX,
      offsetY: pt.y - posY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragStateRef.current.dragging) return;
    const pt = getCanvasCoords(e);
    setPosX(Math.max(40, Math.min(CANVAS_W - 40, pt.x - dragStateRef.current.offsetX)));
    setPosY(Math.max(40, Math.min(CANVAS_H - 40, pt.y - dragStateRef.current.offsetY)));
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    dragStateRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  async function handleAiFitReview() {
    const canvas = canvasRef.current;
    if (!canvas || !selectedGarment) return;
    setIsReviewing(true);
    try {
      const previewImageUrl = canvas.toDataURL("image/jpeg", 0.85);
      const res = await fetch("/api/aura-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "try-on-review",
          previewImageUrl,
          garmentName: selectedGarment.name,
          garmentCategory: selectedGarment.category,
          garmentColor: selectedGarment.primaryColor,
        }),
      });
      const data = await res.json();
      setReview(data);
    } finally {
      setIsReviewing(false);
    }
  }

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `aura-bliss-tryon-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  const displayedGarments = allGarments.filter((g) => g.sourceType === garmentTab);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#B76E79]/10 px-3 py-1 text-xs font-medium text-[#B76E79]">
              <Sparkles className="h-3.5 w-3.5" />
              INTERACTIVE VIRTUAL TRY-ON STUDIO
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#18181B]">
              Fit, Drape &amp; Silhouette Preview
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">
              Upload your own photo or select a studio model silhouette, drag and scale any garment
              live on canvas, and request an AI tailor review.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={isReviewing}
              onClick={handleAiFitReview}
              className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#B76E79] disabled:opacity-50 cursor-pointer"
            >
              {isReviewing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#C5A059]" />
              )}
              Get AI Fit &amp; Drape Review
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-2 rounded-full border border-[#E8E1D7] bg-[#FAF8F5] px-4 py-2.5 text-sm font-medium text-[#18181B] hover:border-[#C5A059] cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#C5A059]" />
              Download Preview PNG
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Model & Garment Picker */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
                1. Model or Photo
              </h3>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUserPhotoUpload}
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B76E79]/50 px-3 py-1 text-xs font-medium text-[#B76E79] hover:bg-[#B76E79]/5 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Photo
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {STUDIO_MODEL_TEMPLATES.map((tpl) => {
                const active = baseImageUrl === tpl.dataUrl;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setBaseImageUrl(tpl.dataUrl);
                      setReview(null);
                    }}
                    className={`overflow-hidden rounded-2xl border p-1.5 text-center transition cursor-pointer ${
                      active
                        ? "border-[#B76E79] bg-[#B76E79]/5 ring-1 ring-[#B76E79]"
                        : "border-[#E8E1D7] bg-[#FAF8F5] hover:border-[#C5A059]"
                    }`}
                  >
                    <img
                      src={tpl.dataUrl}
                      alt={tpl.name}
                      className="mx-auto h-24 w-full rounded-xl object-cover"
                    />
                    <span className="mt-1 block truncate text-[10px] font-medium text-[#18181B]">
                      {tpl.name.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm">
            <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
              2. Choose Garment
            </h3>
            <div className="mt-3 flex rounded-full bg-[#FAF8F5] p-1 border border-[#E8E1D7]">
              <button
                type="button"
                onClick={() => setGarmentTab("wardrobe")}
                className={`flex-1 rounded-full py-1.5 text-xs font-medium transition cursor-pointer ${
                  garmentTab === "wardrobe"
                    ? "bg-[#18181B] text-white"
                    : "text-[#52525B]"
                }`}
              >
                My Wardrobe ({wardrobe.length})
              </button>
              <button
                type="button"
                onClick={() => setGarmentTab("catalog")}
                className={`flex-1 rounded-full py-1.5 text-xs font-medium transition cursor-pointer ${
                  garmentTab === "catalog"
                    ? "bg-[#18181B] text-white"
                    : "text-[#52525B]"
                }`}
              >
                Window Shop ({CATALOG_ITEMS.length})
              </button>
            </div>

            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
              {displayedGarments.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#71717A]">
                  No items in your wardrobe yet. Switch to Window Shop or load sample wardrobe!
                </p>
              ) : (
                displayedGarments.map((g) => {
                  const active = selectedGarment?.id === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handleSelectGarment(g)}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-left transition cursor-pointer ${
                        active
                          ? "border-[#B76E79] bg-[#B76E79]/6"
                          : "border-[#EFE9E0] bg-[#FAF8F5] hover:border-[#C5A059]"
                      }`}
                    >
                      <img
                        src={g.imageDataUrl}
                        alt={g.name}
                        className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#18181B]">{g.name}</p>
                        <p className="text-[11px] text-[#71717A]">
                          {g.category} • {g.primaryColor}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Center: Interactive Canvas */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-[#E8E1D7] bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between text-xs text-[#71717A]">
              <span>Drag garment directly on canvas to position</span>
              <span className="font-medium text-[#B76E79]">
                {selectedGarment?.name || "Select a garment"}
              </span>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="mx-auto block w-full max-w-[460px] touch-none cursor-grab active:cursor-grabbing"
              />
            </div>
          </div>
        </div>

        {/* Right: Transform Controls & AI Review */}
        <div className="space-y-5 lg:col-span-3">
          <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
                3. Adjust Overlay
              </h3>
              <button
                type="button"
                onClick={handleResetPlacement}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#71717A] hover:text-[#18181B] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#52525B]">
                <span>Resize Scale</span>
                <span className="font-mono">{Math.round(scale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.35}
                max={1.65}
                step={0.02}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#B76E79]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#52525B]">
                <span>Rotate Angle</span>
                <span className="font-mono">{rotation}°</span>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                step={1}
                value={rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#B76E79]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#52525B]">
                <span>Opacity</span>
                <span className="font-mono">{Math.round(opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={1}
                step={0.02}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#B76E79]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#52525B]">Fabric Blend Mode</label>
              <select
                value={blendMode}
                onChange={(e) => setBlendMode(e.target.value as BlendModeOption)}
                className="mt-1 w-full rounded-xl border border-[#E8E1D7] bg-[#FAF8F5] px-3 py-2 text-xs text-[#18181B]"
              >
                <option value="source-over">Normal (Crisp Overlay)</option>
                <option value="multiply">Multiply (Shadow Drape)</option>
                <option value="soft-light">Soft Light (Sheer Blend)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setFlipH((v) => !v)}
              className={`flex w-full items-center justify-center gap-2 rounded-full border py-2 text-xs font-medium transition cursor-pointer ${
                flipH
                  ? "border-[#B76E79] bg-[#B76E79]/10 text-[#B76E79]"
                  : "border-[#E8E1D7] bg-[#FAF8F5] text-[#18181B]"
              }`}
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              {flipH ? "Flipped Horizontally" : "Flip Horizontally"}
            </button>
          </div>

          {review && (
            <div className="rounded-3xl border border-[#B76E79]/40 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#B76E79]">
                  AI Tailor Critique
                </span>
                <span className="rounded-full bg-[#18181B] px-2.5 py-0.5 text-xs font-semibold text-[#C5A059]">
                  {review.fitScore}% Fit Score
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#18181B] font-medium">
                {review.silhouetteVerdict}
              </p>
              <div className="rounded-2xl bg-[#FAF8F5] p-3 text-xs text-[#52525B] space-y-1.5">
                <p>
                  <span className="font-semibold text-[#18181B]">Drape: </span>
                  {review.drapeAndProportion}
                </p>
                <p>
                  <span className="font-semibold text-[#18181B]">Posture: </span>
                  {review.postureAndStyling}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  Suggested Pairings
                </p>
                <ul className="mt-1.5 space-y-1">
                  {review.recommendedAccessories.map((acc, i) => (
                    <li key={i} className="text-xs text-[#3F3F46]">
                      • {acc}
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
