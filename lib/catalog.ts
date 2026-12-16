import { generateSvgGarmentDataUrl } from "./image-utils";
import type { CatalogItem, WardrobeCategory, WardrobeItem } from "./types";

export interface CatalogItemWithArt extends CatalogItem {
  imageDataUrl: string;
}

const RAW_CATALOG: CatalogItem[] = [
  {
    id: "cat-1",
    name: "Rosewater Organza Embroidered Kurti",
    brand: "Khaas Loom",
    category: "Eastern & Kurtis",
    pricePkr: 6450,
    primaryColor: "Rosewater Blush",
    primaryHex: "#D89AA4",
    secondaryColor: "Champagne Gold",
    secondaryHex: "#C5A059",
    pattern: "Embroidered",
    season: "Festive",
    formality: "Festive / Wedding",
    styleVibes: ["Traditional Fusion", "Chic & Modern"],
    silhouette: "kurti",
    tags: ["organza", "tilla", "festive", "lightweight", "blush"],
    description: "Delicate scalloped neckline with metallic threadwork on sheer-lined organza.",
  },
  {
    id: "cat-2",
    name: "Midnight Velvet Gold-Zari Anarkali",
    brand: "Zari House",
    category: "Eastern & Kurtis",
    pricePkr: 21500,
    primaryColor: "Midnight Navy",
    primaryHex: "#1D2944",
    secondaryColor: "Antique Gold",
    secondaryHex: "#C5A059",
    pattern: "Embroidered",
    season: "Festive",
    formality: "Festive / Wedding",
    styleVibes: ["Traditional Fusion"],
    silhouette: "anarkali",
    tags: ["velvet", "mehndi", "walima", "royal", "statement"],
    description: "Regal 12-panel flared silhouette finished with antique zari borders.",
  },
  {
    id: "cat-3",
    name: "Alabaster Linen Relaxed Shirt",
    brand: "Noir Karachi",
    category: "Tops",
    pricePkr: 3850,
    primaryColor: "Alabaster",
    primaryHex: "#F4F0E8",
    secondaryColor: "Sand",
    secondaryHex: "#C7B299",
    pattern: "Solid",
    season: "Spring / Summer",
    formality: "Casual / University",
    styleVibes: ["Minimalist", "Chic & Modern"],
    silhouette: "blouse",
    tags: ["linen", "capsule", "breathable", "university", "clean"],
    description: "Crisp Italian-inspired linen button-down tailored for effortless warm-weather layering.",
  },
  {
    id: "cat-4",
    name: "Striped Poplin Cropped Atelier Top",
    brand: "Aura Atelier",
    category: "Tops",
    pricePkr: 4200,
    primaryColor: "Powder Blue",
    primaryHex: "#9BB5CE",
    secondaryColor: "Ivory",
    secondaryHex: "#FAF8F5",
    pattern: "Striped",
    season: "Spring / Summer",
    formality: "Casual / University",
    styleVibes: ["Streetwear", "Chic & Modern"],
    silhouette: "blouse",
    tags: ["poplin", "striped", "smart-casual", "fresh", "campus"],
    description: "Crisp cotton poplin with micro-stripes and subtle dropped shoulders.",
  },
  {
    id: "cat-5",
    name: "Espresso Satin Pleated Midi Skirt",
    brand: "Saffron & Silk",
    category: "Bottoms",
    pricePkr: 5600,
    primaryColor: "Espresso",
    primaryHex: "#4B352A",
    secondaryColor: "Champagne",
    secondaryHex: "#C5A059",
    pattern: "Solid",
    season: "All-Season",
    formality: "Office / Formal",
    styleVibes: ["Minimalist", "Chic & Modern"],
    silhouette: "skirt",
    tags: ["satin", "pleated", "elegant", "fluid", "dinner"],
    description: "Bias-cut lustre satin skirt that moves seamlessly from studio meetings to dinner.",
  },
  {
    id: "cat-6",
    name: "Ivory Tailored Cigarette Trousers",
    brand: "Aura Atelier",
    category: "Bottoms",
    pricePkr: 4950,
    primaryColor: "Ivory",
    primaryHex: "#EFE9DF",
    secondaryColor: "Taupe",
    secondaryHex: "#A89885",
    pattern: "Solid",
    season: "All-Season",
    formality: "Office / Formal",
    styleVibes: ["Minimalist", "Traditional Fusion"],
    silhouette: "trousers",
    tags: ["ivory", "essential", "eastern-western", "tailored", "crisp"],
    description: "Ankle-grazing tailored trousers designed to pair equally with kurtis and blazers.",
  },
  {
    id: "cat-7",
    name: "Checkered Heritage Wool Blazer",
    brand: "Noir Karachi",
    category: "Outerwear",
    pricePkr: 13200,
    primaryColor: "Warm Taupe",
    primaryHex: "#8D7B6C",
    secondaryColor: "Ivory",
    secondaryHex: "#EFE8DC",
    pattern: "Checkered",
    season: "Autumn / Winter",
    formality: "Office / Formal",
    styleVibes: ["Chic & Modern", "Streetwear"],
    silhouette: "blazer",
    tags: ["plaid", "structured", "winter", "layering", "editorial"],
    description: "Double-breasted heritage check blazer with horn-finish buttons.",
  },
  {
    id: "cat-8",
    name: "Crimson Floral Silk Wrap Dress",
    brand: "Velvet & Co.",
    category: "Dresses",
    pricePkr: 9800,
    primaryColor: "Deep Crimson",
    primaryHex: "#8B2635",
    secondaryColor: "Blush Petal",
    secondaryHex: "#E8B7BE",
    pattern: "Floral",
    season: "Spring / Summer",
    formality: "Evening / Party",
    styleVibes: ["Chic & Modern"],
    silhouette: "dress",
    tags: ["wrap", "floral", "evening", "date-night", "flattering"],
    description: "Fluid silk-crepe wrap dress with botanical print and waist tie.",
  },
  {
    id: "cat-9",
    name: "Champagne Minimalist Slip Dress",
    brand: "Saffron & Silk",
    category: "Dresses",
    pricePkr: 8400,
    primaryColor: "Champagne",
    primaryHex: "#DFC9AA",
    secondaryColor: "Gold",
    secondaryHex: "#C5A059",
    pattern: "Solid",
    season: "All-Season",
    formality: "Evening / Party",
    styleVibes: ["Minimalist", "Chic & Modern"],
    silhouette: "dress",
    tags: ["slip", "minimalist", "satin", "layerable", "luxury"],
    description: "Bias-draped satin slip dress ready to layer under a camel trench or blazer.",
  },
  {
    id: "cat-10",
    name: "Oatmeal Cropped Trench Jacket",
    brand: "Aura Atelier",
    category: "Outerwear",
    pricePkr: 11900,
    primaryColor: "Oatmeal",
    primaryHex: "#D6C7B2",
    secondaryColor: "Espresso",
    secondaryHex: "#4A392E",
    pattern: "Solid",
    season: "Autumn / Winter",
    formality: "Travel",
    styleVibes: ["Minimalist", "Streetwear"],
    silhouette: "trench",
    tags: ["cropped", "travel", "transitional", "versatile", "neutral"],
    description: "Modern cropped trench cut for campus commutes and weekend travel.",
  },
  {
    id: "cat-11",
    name: "EmeraldPrinted Cotton Karandi Kurti",
    brand: "Khaas Loom",
    category: "Eastern & Kurtis",
    pricePkr: 3600,
    primaryColor: "Emerald Teal",
    primaryHex: "#20594E",
    secondaryColor: "Mustard Gold",
    secondaryHex: "#D4A34A",
    pattern: "Printed",
    season: "Autumn / Winter",
    formality: "Casual / University",
    styleVibes: ["Traditional Fusion"],
    silhouette: "kurti",
    tags: ["karandi", "geometric", "campus", "affordable", "daily"],
    description: "Cozy geometric-printed winter karandi kurti with contrast neckline piping.",
  },
  {
    id: "cat-12",
    name: "Rose-Gold Pearl Embellished Khussa",
    brand: "Zari House",
    category: "Footwear",
    pricePkr: 4100,
    primaryColor: "Rose Gold",
    primaryHex: "#B76E79",
    secondaryColor: "Pearl Ivory",
    secondaryHex: "#F4EFE6",
    pattern: "Embroidered",
    season: "Festive",
    formality: "Festive / Wedding",
    styleVibes: ["Traditional Fusion"],
    silhouette: "khussa",
    tags: ["pearl", "khussa", "wedding", "comfort", "artisan"],
    description: "Hand-stitched artisan khussa adorned with faux pearls and rose-gold threads.",
  },
  {
    id: "cat-13",
    name: "Obsidian Pointed Mule Heels",
    brand: "Atelier Steps",
    category: "Footwear",
    pricePkr: 5900,
    primaryColor: "Obsidian",
    primaryHex: "#1C1C20",
    secondaryColor: "Muted Gold",
    secondaryHex: "#C5A059",
    pattern: "Solid",
    season: "All-Season",
    formality: "Office / Formal",
    styleVibes: ["Minimalist", "Chic & Modern"],
    silhouette: "heels",
    tags: ["sleek", "pointed", "workwear", "evening", "chic"],
    description: "Architectural low-heel mules with subtle gold hardware at the vamp.",
  },
  {
    id: "cat-14",
    name: "Ivory Gold-Tissue Organza Dupatta",
    brand: "Zari House",
    category: "Accessories",
    pricePkr: 3200,
    primaryColor: "Ivory",
    primaryHex: "#F3EDE2",
    secondaryColor: "Antique Gold",
    secondaryHex: "#C5A059",
    pattern: "Embroidered",
    season: "Festive",
    formality: "Festive / Wedding",
    styleVibes: ["Traditional Fusion"],
    silhouette: "dupatta",
    tags: ["dupatta", "organza", "gold-border", "festive", "layering"],
    description: "Featherlight organza dupatta with kiran lace edging to elevate any solid kurti.",
  },
  {
    id: "cat-15",
    name: "Burgundy Sculpted Evening Bag",
    brand: "Noir Karachi",
    category: "Accessories",
    pricePkr: 6800,
    primaryColor: "Burgundy",
    primaryHex: "#6D2430",
    secondaryColor: "Gold",
    secondaryHex: "#C5A059",
    pattern: "Solid",
    season: "All-Season",
    formality: "Evening / Party",
    styleVibes: ["Chic & Modern", "Minimalist"],
    silhouette: "handbag",
    tags: ["structured", "statement", "evening", "gold-clasp", "rich"],
    description: "Compact architectural top-handle bag with brushed gold clasp.",
  },
  {
    id: "cat-16",
    name: "Terracotta Printed Lawn Tunic",
    brand: "Khaas Loom",
    category: "Eastern & Kurtis",
    pricePkr: 2950,
    primaryColor: "Terracotta",
    primaryHex: "#BA6147",
    secondaryColor: "Warm Cream",
    secondaryHex: "#F4EADF",
    pattern: "Printed",
    season: "Spring / Summer",
    formality: "Casual / University",
    styleVibes: ["Traditional Fusion", "Minimalist"],
    silhouette: "kurti",
    tags: ["lawn", "budget-pick", "summer", "earthy", "breezy"],
    description: "Warm terracotta botanical block-print lawn tunic built for sunny afternoons.",
  },
  {
    id: "cat-17",
    name: "Charcoal Relaxed Pleated Culottes",
    brand: "Noir Karachi",
    category: "Bottoms",
    pricePkr: 4300,
    primaryColor: "Charcoal",
    primaryHex: "#3A3A40",
    secondaryColor: "Silver",
    secondaryHex: "#B5B5BC",
    pattern: "Solid",
    season: "All-Season",
    formality: "Travel",
    styleVibes: ["Minimalist", "Streetwear"],
    silhouette: "trousers",
    tags: ["culottes", "travel", "wrinkle-resistant", "comfort", "modern"],
    description: "Wide-cropped travel culottes with hidden elasticated back waist.",
  },
  {
    id: "cat-18",
    name: "Blush Silk Chiffon Statement Stole",
    brand: "Saffron & Silk",
    category: "Accessories",
    pricePkr: 2450,
    primaryColor: "Blush Pink",
    primaryHex: "#E3B8BF",
    secondaryColor: "Rose Gold",
    secondaryHex: "#B76E79",
    pattern: "Floral",
    season: "All-Season",
    formality: "Casual / University",
    styleVibes: ["Chic & Modern", "Traditional Fusion"],
    silhouette: "dupatta",
    tags: ["scarf", "chiffon", "giftable", "soft", "everyday"],
    description: "Airy watercolour-floral silk chiffon wrap for effortless tonal elevation.",
  },
];

export const CATALOG_ITEMS: CatalogItemWithArt[] = RAW_CATALOG.map((item) => ({
  ...item,
  imageDataUrl: generateSvgGarmentDataUrl({
    id: item.id,
    name: item.name,
    category: item.category,
    primaryHex: item.primaryHex,
    secondaryHex: item.secondaryHex,
    pattern: item.pattern,
    silhouette: item.silhouette,
  }),
}));

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [180, 160, 150];
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b];
}

function colorSimilarityScore(hexA: string, hexB: string): number {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const dist = Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
  const maxDist = Math.sqrt(255 ** 2 * 3);
  return Math.max(0, 1 - dist / maxDist);
}

export interface SimilarMatch {
  item: CatalogItemWithArt;
  score: number;
  reason: string;
}

export function findVisuallySimilar(
  target: CatalogItemWithArt | WardrobeItem,
  catalog: CatalogItemWithArt[] = CATALOG_ITEMS,
  limit = 4
): SimilarMatch[] {
  const targetTags = new Set(target.tags.map((t) => t.toLowerCase()));
  const targetSilhouette = target.silhouette;

  const scored = catalog
    .filter((candidate) => candidate.id !== target.id)
    .map((candidate) => {
      const colorSim = colorSimilarityScore(target.primaryHex, candidate.primaryHex);
      const secSim = colorSimilarityScore(target.secondaryHex, candidate.secondaryHex);
      const sameCategory = candidate.category === target.category ? 0.25 : 0;
      const samePattern = candidate.pattern === target.pattern ? 0.16 : 0;
      const sameSilhouette = targetSilhouette && candidate.silhouette === targetSilhouette ? 0.15 : 0;
      const sharedTags = candidate.tags.filter((t) => targetTags.has(t.toLowerCase()));
      const tagScore = Math.min(0.18, sharedTags.length * 0.06);

      const rawScore = colorSim * 0.34 + secSim * 0.1 + sameCategory + samePattern + sameSilhouette + tagScore;
      const normalized = Math.min(98, Math.max(52, Math.round(rawScore * 100)));

      const reasons: string[] = [];
      if (colorSim > 0.72) reasons.push("matching color palette");
      if (sameCategory > 0) reasons.push(`same ${candidate.category} category`);
      if (samePattern > 0) reasons.push(`shared ${candidate.pattern.toLowerCase()} texture`);
      if (sameSilhouette > 0) reasons.push("matching silhouette");
      if (sharedTags.length > 0) reasons.push(`shared "${sharedTags[0]}" aesthetic`);
      if (reasons.length === 0) reasons.push("complementary editorial tone");

      return {
        item: candidate,
        score: normalized,
        reason: reasons.slice(0, 2).join(" & "),
      };
    });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

export interface BudgetBundleResult {
  bundleItems: CatalogItemWithArt[];
  totalCostPkr: number;
  remainingBudgetPkr: number;
  valueSavingsTip: string;
  bundleTitle: string;
}

export function buildBudgetBundle(
  budgetPkr: number,
  occasion: string,
  categoryFilter: WardrobeCategory | "All Categories",
  wardrobe: WardrobeItem[]
): BudgetBundleResult {
  const ownedNames = new Set(wardrobe.map((w) => w.name.toLowerCase()));

  const candidates = CATALOG_ITEMS.filter((item) => {
    if (ownedNames.has(item.name.toLowerCase())) return false;
    if (item.pricePkr > budgetPkr) return false;
    if (categoryFilter !== "All Categories" && item.category !== categoryFilter) return false;
    return true;
  }).sort((a, b) => {
    const aMatch = occasion === "All Occasions" || a.formality === occasion ? 1 : 0;
    const bMatch = occasion === "All Occasions" || b.formality === occasion ? 1 : 0;
    if (aMatch !== bMatch) return bMatch - aMatch;
    return a.pricePkr - b.pricePkr;
  });

  const selected: CatalogItemWithArt[] = [];
  const pickedCategories = new Set<WardrobeCategory>();
  let runningTotal = 0;

  // Pass 1: maximize category diversity within budget
  for (const item of candidates) {
    if (selected.length >= 4) break;
    if (
      runningTotal + item.pricePkr <= budgetPkr &&
      (categoryFilter !== "All Categories" || !pickedCategories.has(item.category))
    ) {
      selected.push(item);
      pickedCategories.add(item.category);
      runningTotal += item.pricePkr;
    }
  }

  // Pass 2: fill remaining budget with complementary pieces
  for (const item of candidates) {
    if (selected.length >= 4) break;
    if (selected.some((s) => s.id === item.id)) continue;
    if (runningTotal + item.pricePkr <= budgetPkr) {
      selected.push(item);
      runningTotal += item.pricePkr;
    }
  }

  const remaining = Math.max(0, budgetPkr - runningTotal);
  const bundleTitle =
    occasion === "All Occasions"
      ? "Curated Capsule Edit"
      : `${occasion} Value Edit`;

  const valueSavingsTip =
    selected.length === 0
      ? "Try raising the budget slightly or selecting 'All Categories' to unlock curated eastern & western picks."
      : remaining >= 2500
        ? `You still have Rs. ${remaining.toLocaleString()} left — consider saving it toward an heirloom outer layer or embroidered khussa.`
        : `Optimized 100% within your Rs. ${budgetPkr.toLocaleString()} cap with ${selected.length} high-versatility piece${selected.length > 1 ? "s" : ""} for maximum cost-per-wear.`;

  return {
    bundleItems: selected,
    totalCostPkr: runningTotal,
    remainingBudgetPkr: remaining,
    valueSavingsTip,
    bundleTitle,
  };
}
