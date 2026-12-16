export type WardrobeCategory =
  | "Tops"
  | "Bottoms"
  | "Eastern & Kurtis"
  | "Dresses"
  | "Outerwear"
  | "Footwear"
  | "Accessories";

export const WARDROBE_CATEGORIES: WardrobeCategory[] = [
  "Tops",
  "Bottoms",
  "Eastern & Kurtis",
  "Dresses",
  "Outerwear",
  "Footwear",
  "Accessories",
];

export type PatternType =
  | "Solid"
  | "Floral"
  | "Striped"
  | "Checkered"
  | "Embroidered"
  | "Printed";

export const PATTERN_TYPES: PatternType[] = [
  "Solid",
  "Floral",
  "Striped",
  "Checkered",
  "Embroidered",
  "Printed",
];

export type SeasonType =
  | "All-Season"
  | "Spring / Summer"
  | "Autumn / Winter"
  | "Festive";

export type FormalityType =
  | "Casual / University"
  | "Office / Formal"
  | "Festive / Wedding"
  | "Evening / Party"
  | "Travel";

export type OccasionOption = FormalityType;

export type WeatherOption =
  | "Hot & Sunny"
  | "Mild / Breezy"
  | "Cold / Winter"
  | "Rainy";

export type StyleVibeOption =
  | "Minimalist"
  | "Chic & Modern"
  | "Traditional Fusion"
  | "Streetwear";

export type GarmentSilhouette =
  | "blouse"
  | "kurti"
  | "anarkali"
  | "trousers"
  | "skirt"
  | "dress"
  | "blazer"
  | "trench"
  | "heels"
  | "khussa"
  | "dupatta"
  | "handbag";

export interface WardrobeItem {
  id: string;
  name: string;
  category: WardrobeCategory;
  primaryColor: string;
  primaryHex: string;
  secondaryColor: string;
  secondaryHex: string;
  pattern: PatternType;
  season: SeasonType;
  formality: FormalityType;
  tags: string[];
  imageDataUrl: string;
  wears: number;
  estimatedPricePkr: number;
  brand?: string;
  notes?: string;
  silhouette?: GarmentSilhouette;
  createdAt: string;
}

export interface GeneratedOutfit {
  id: string;
  title: string;
  occasion: OccasionOption;
  weather: WeatherOption;
  vibe: StyleVibeOption;
  itemIds: string[];
  colorHarmony: string;
  harmonyScore: number;
  stylingRationale: string;
  accessoryTip: string;
  createdAt?: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  brand: string;
  category: WardrobeCategory;
  pricePkr: number;
  primaryColor: string;
  primaryHex: string;
  secondaryColor: string;
  secondaryHex: string;
  pattern: PatternType;
  season: SeasonType;
  formality: FormalityType;
  styleVibes: StyleVibeOption[];
  silhouette: GarmentSilhouette;
  tags: string[];
  description: string;
}

export interface StylistMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageDataUrl?: string;
  recommendedPieceNames?: string[];
  actionableTips?: string[];
  timestamp: string;
}

export interface ColorMatchResponse {
  compatibilityScore: number;
  colorTheoryRule: "Complementary" | "Analogous" | "Monochrome" | "Neutral Contrast" | "Triadic Harmony";
  verdict: string;
  patternClashCheck: "Harmonious" | "Balanced Contrast" | "Use Caution";
  patternAnalysis: string;
  elevationTips: string[];
  recommendedAccentColor: string;
  source?: "ai" | "fallback";
}

export interface TryOnReviewResponse {
  fitScore: number;
  silhouetteVerdict: string;
  drapeAndProportion: string;
  postureAndStyling: string;
  recommendedAccessories: string[];
  source?: "ai" | "fallback";
}

export interface WardrobeGap {
  title: string;
  category: WardrobeCategory;
  reason: string;
  priority: "High" | "Medium";
  suggestedSearchTag: string;
}

export interface WardrobeInsightsResponse {
  wardrobePersonality: string;
  versatilityScore: number;
  summary: string;
  gaps: WardrobeGap[];
  stylingStrengths: string[];
  source?: "ai" | "fallback";
}

export type ActiveTab =
  | "wardrobe"
  | "outfits"
  | "tryon"
  | "shopping"
  | "stylist"
  | "colormatch"
  | "budget"
  | "insights";
