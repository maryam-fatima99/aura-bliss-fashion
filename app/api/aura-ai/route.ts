import { NextRequest, NextResponse } from "next/server";
import type {
  ColorMatchResponse,
  FormalityType,
  GeneratedOutfit,
  OccasionOption,
  PatternType,
  SeasonType,
  StyleVibeOption,
  TryOnReviewResponse,
  WardrobeCategory,
  WardrobeInsightsResponse,
  WardrobeItem,
  WeatherOption,
} from "@/lib/types";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
const VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";
const TEXT_MODEL = "llama-3.3-70b-versatile";

const VALID_CATEGORIES: WardrobeCategory[] = [
  "Tops",
  "Bottoms",
  "Eastern & Kurtis",
  "Dresses",
  "Outerwear",
  "Footwear",
  "Accessories",
];

const VALID_PATTERNS: PatternType[] = [
  "Solid",
  "Floral",
  "Striped",
  "Checkered",
  "Embroidered",
  "Printed",
];

const VALID_SEASONS: SeasonType[] = [
  "All-Season",
  "Spring / Summer",
  "Autumn / Winter",
  "Festive",
];

const VALID_FORMALITY: FormalityType[] = [
  "Casual / University",
  "Office / Formal",
  "Festive / Wedding",
  "Evening / Party",
  "Travel",
];

function isRasterDataUrl(url?: string): url is string {
  return Boolean(
    url &&
      (url.startsWith("data:image/jpeg") ||
        url.startsWith("data:image/jpg") ||
        url.startsWith("data:image/png") ||
        url.startsWith("data:image/webp"))
  );
}

function parseJsonSafe<T>(raw: string): T | null {
  try {
    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

function splitDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

async function callGroqJson<T>(params: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  userText: string;
  imageDataUrl?: string;
  temperature?: number;
}): Promise<T | null> {
  const { apiKey, model, systemPrompt, userText, imageDataUrl, temperature = 0.4 } = params;

  const userContent =
    imageDataUrl && isRasterDataUrl(imageDataUrl)
      ? [
          { type: "text", text: userText },
          { type: "image_url", image_url: { url: imageDataUrl } },
        ]
      : userText;

  try {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      signal: AbortSignal.timeout(20000),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: 1400,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
      }),
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    const rawContent = data?.choices?.[0]?.message?.content;
    if (typeof rawContent !== "string" || !rawContent.trim()) {
      return null;
    }

    return parseJsonSafe<T>(rawContent);
  } catch {
    return null;
  }
}

async function callGeminiJson<T>(params: {
  apiKey: string;
  systemPrompt: string;
  userText: string;
  imageDataUrl?: string;
  temperature?: number;
}): Promise<T | null> {
  const { apiKey, systemPrompt, userText, imageDataUrl, temperature = 0.4 } = params;

  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [{ text: userText }];

  if (imageDataUrl && isRasterDataUrl(imageDataUrl)) {
    const split = splitDataUrl(imageDataUrl);
    if (split) {
      parts.push({ inlineData: split });
    }
  }

  try {
    const res = await fetch(GEMINI_URL, {
      method: "POST",
      signal: AbortSignal.timeout(25000),
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts,
          },
        ],
        generationConfig: {
          temperature,
          maxOutputTokens: 1600,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    const responseParts = data?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(responseParts)) {
      return null;
    }

    const rawText = responseParts
      .map((p: { text?: string }) => (typeof p?.text === "string" ? p.text : ""))
      .join("")
      .trim();

    if (!rawText) {
      return null;
    }

    return parseJsonSafe<T>(rawText);
  } catch {
    return null;
  }
}

async function callDualAiJson<T>(params: {
  groqKey: string;
  geminiKey: string;
  groqModel: string;
  systemPrompt: string;
  userText: string;
  imageDataUrl?: string;
  temperature?: number;
}): Promise<{ data: T; provider: "groq" | "gemini" } | null> {
  const { groqKey, geminiKey, groqModel, systemPrompt, userText, imageDataUrl, temperature } =
    params;

  if (groqKey) {
    const groqData = await callGroqJson<T>({
      apiKey: groqKey,
      model: groqModel,
      systemPrompt,
      userText,
      imageDataUrl,
      temperature,
    });
    if (groqData) {
      return { data: groqData, provider: "groq" };
    }
  }

  if (geminiKey) {
    const geminiData = await callGeminiJson<T>({
      apiKey: geminiKey,
      systemPrompt,
      userText,
      imageDataUrl,
      temperature,
    });
    if (geminiData) {
      return { data: geminiData, provider: "gemini" };
    }
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Server-Side Fallbacks (when key missing / rate-limited / offline)   */
/* ------------------------------------------------------------------ */

function fallbackRecognizeItem(fileName = ""): {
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
  estimatedPricePkr: number;
  source: "fallback";
} {
  const lower = fileName.toLowerCase();
  if (lower.includes("kurti") || lower.includes("kurta") || lower.includes("lawn")) {
    return {
      name: "Embroidered Cotton Lawn Kurti",
      category: "Eastern & Kurtis",
      primaryColor: "Soft Ivory",
      primaryHex: "#F2ECE1",
      secondaryColor: "Rose Gold",
      secondaryHex: "#B76E79",
      pattern: "Embroidered",
      season: "Spring / Summer",
      formality: "Casual / University",
      tags: ["eastern", "breathable", "daywear", "chikankari"],
      estimatedPricePkr: 4500,
      source: "fallback",
    };
  }
  if (lower.includes("blazer") || lower.includes("coat") || lower.includes("jacket")) {
    return {
      name: "Tailored Champagne Wool Blazer",
      category: "Outerwear",
      primaryColor: "Warm Camel",
      primaryHex: "#C9B39B",
      secondaryColor: "Espresso",
      secondaryHex: "#4B382C",
      pattern: "Solid",
      season: "Autumn / Winter",
      formality: "Office / Formal",
      tags: ["structured", "layering", "minimalist", "tailored"],
      estimatedPricePkr: 11200,
      source: "fallback",
    };
  }
  if (lower.includes("dress") || lower.includes("gown")) {
    return {
      name: "Champagne Silk Midi Dress",
      category: "Dresses",
      primaryColor: "Champagne Rose",
      primaryHex: "#C9969D",
      secondaryColor: "Ivory",
      secondaryHex: "#FAF8F5",
      pattern: "Solid",
      season: "All-Season",
      formality: "Evening / Party",
      tags: ["fluid", "evening", "chic", "feminine"],
      estimatedPricePkr: 8800,
      source: "fallback",
    };
  }
  if (lower.includes("heel") || lower.includes("shoe") || lower.includes("khussa")) {
    return {
      name: "Embellished Rose-Gold Heels",
      category: "Footwear",
      primaryColor: "Rose Gold",
      primaryHex: "#B76E79",
      secondaryColor: "Muted Gold",
      secondaryHex: "#C5A059",
      pattern: "Solid",
      season: "All-Season",
      formality: "Festive / Wedding",
      tags: ["footwear", "festive", "statement"],
      estimatedPricePkr: 5800,
      source: "fallback",
    };
  }
  return {
    name: "Atelier Silk Drape Blouse",
    category: "Tops",
    primaryColor: "Alabaster Cream",
    primaryHex: "#F3ECE2",
    secondaryColor: "Champagne Gold",
    secondaryHex: "#C5A059",
    pattern: "Solid",
    season: "All-Season",
    formality: "Office / Formal",
    tags: ["silk", "capsule", "editorial", "versatile"],
    estimatedPricePkr: 4600,
    source: "fallback",
  };
}

function fallbackGenerateOutfits(params: {
  wardrobe: WardrobeItem[];
  occasion: OccasionOption;
  weather: WeatherOption;
  vibe: StyleVibeOption;
}): { outfits: GeneratedOutfit[]; source: "fallback" } {
  const { wardrobe, occasion, weather, vibe } = params;
  if (wardrobe.length === 0) {
    return { outfits: [], source: "fallback" };
  }

  const tops = wardrobe.filter((i) => i.category === "Tops" || i.category === "Eastern & Kurtis");
  const bottoms = wardrobe.filter((i) => i.category === "Bottoms");
  const dresses = wardrobe.filter((i) => i.category === "Dresses");
  const outerwear = wardrobe.filter((i) => i.category === "Outerwear");
  const footwear = wardrobe.filter((i) => i.category === "Footwear");
  const accessories = wardrobe.filter((i) => i.category === "Accessories");

  const outfits: GeneratedOutfit[] = [];

  const pick = <T,>(arr: T[], idx: number): T | undefined =>
    arr.length > 0 ? arr[idx % arr.length] : undefined;

  for (let i = 0; i < 3; i++) {
    const chosenIds: string[] = [];
    const top = pick(tops, i);
    const bottom = pick(bottoms, i);
    const dress = pick(dresses, i);
    const outer = pick(outerwear, i);
    const shoe = pick(footwear, i);
    const acc = pick(accessories, i);

    if (i === 2 && dress) {
      chosenIds.push(dress.id);
      if (weather !== "Hot & Sunny" && outer) chosenIds.push(outer.id);
      if (shoe) chosenIds.push(shoe.id);
      if (acc) chosenIds.push(acc.id);
    } else {
      if (top) chosenIds.push(top.id);
      if (bottom) chosenIds.push(bottom.id);
      if ((weather === "Cold / Winter" || weather === "Mild / Breezy" || occasion === "Office / Formal") && outer) {
        chosenIds.push(outer.id);
      }
      if (shoe) chosenIds.push(shoe.id);
      if (acc) chosenIds.push(acc.id);
    }

    if (chosenIds.length < 2) {
      for (const item of wardrobe) {
        if (!chosenIds.includes(item.id)) {
          chosenIds.push(item.id);
          if (chosenIds.length >= Math.min(3, wardrobe.length)) break;
        }
      }
    }

    const titles = [
      `${vibe} ${occasion.split("/")[0].trim()} Edit`,
      `Champagne Atelier ${weather.split("&")[0].trim()} Look`,
      `Signature Maryam ${vibe} Ensemble`,
    ];

    const harmonies = ["Neutral Contrast", "Warm Champagne Balance", "Editorial Monochrome"];
    const scores = [94, 91, 89];

    outfits.push({
      id: `outfit-fb-${Date.now()}-${i}`,
      title: titles[i],
      occasion,
      weather,
      vibe,
      itemIds: chosenIds,
      colorHarmony: harmonies[i],
      harmonyScore: scores[i],
      stylingRationale: `Curated for ${occasion} in ${weather} weather with a ${vibe} silhouette—balancing breathable layers, clean proportion, and cohesive tonal contrast from your existing wardrobe.`,
      accessoryTip: acc
        ? `Anchor the look with your ${acc.name} and delicate champagne-gold studs.`
        : "Finish with brushed gold hoops and a structured neutral clutch.",
    });
  }

  return { outfits, source: "fallback" };
}

function fallbackColorMatch(items: Array<{ name: string; primaryColor: string; primaryHex: string; pattern: string }>): ColorMatchResponse {
  const patternedCount = items.filter((i) => i.pattern !== "Solid").length;
  const hasBlackOrCream = items.some((i) => {
    const c = i.primaryColor.toLowerCase();
    return c.includes("ivory") || c.includes("cream") || c.includes("black") || c.includes("beige") || c.includes("obsidian") || c.includes("champagne");
  });

  const score =
    patternedCount >= 2 ? 74 : hasBlackOrCream ? 93 : 86;

  return {
    compatibilityScore: score,
    colorTheoryRule: hasBlackOrCream ? "Neutral Contrast" : "Analogous",
    verdict:
      score >= 90
        ? "Effortless editorial pairing with high tonal sophistication."
        : score >= 80
          ? "Balanced palette that reads intentional and refined."
          : "Bold visual energy—anchor with a solid neutral layer so patterns don't compete.",
    patternClashCheck:
      patternedCount <= 1 ? "Harmonious" : patternedCount === 2 ? "Balanced Contrast" : "Use Caution",
    patternAnalysis:
      patternedCount <= 1
        ? "Only one hero texture or print is present, letting solid surfaces frame the silhouette cleanly."
        : "Multiple patterns detected; keep the larger-scale motif dominant and break them apart with a solid belt or outer layer.",
    elevationTips: [
      "Repeat the metallic hardware tone (rose-gold or antique gold) across shoes and jewelry.",
      "Keep hemlines intentional—tuck or half-tuck tops to define the waist proportion.",
      "Add a structured neutral bag to ground rich tones.",
    ],
    recommendedAccentColor: "Champagne Rose-Gold (#B76E79)",
    source: "fallback",
  };
}

function fallbackTryOnReview(garmentName: string, garmentCategory: string): TryOnReviewResponse {
  return {
    fitScore: 91,
    silhouetteVerdict: `${garmentName} frames the upper-to-lower silhouette cleanly with balanced visual weight for a ${garmentCategory} piece.`,
    drapeAndProportion:
      "Align the shoulder seams or waistband just above the natural curve for an elongated vertical line. Adjusting scale to ~95–105% keeps proportions crisp.",
    postureAndStyling:
      "Keep shoulders relaxed and angled slightly toward the light; pair with ankle-baring footwear or sleek heels to lengthen the stance.",
    recommendedAccessories: [
      "Brushed champagne-gold drop earrings",
      "Structured mocha or ivory mini tote",
      "Minimalist delicate watch or kada",
    ],
    source: "fallback",
  };
}

function fallbackWardrobeInsights(wardrobe: WardrobeItem[]): WardrobeInsightsResponse {
  const categoriesPresent = new Set(wardrobe.map((i) => i.category));
  const gaps: WardrobeInsightsResponse["gaps"] = [];

  if (!categoriesPresent.has("Outerwear")) {
    gaps.push({
      title: "Structured Tailored Blazer or Trench",
      category: "Outerwear",
      reason: "A neutral outer layer instantly elevates both eastern kurtis and western dresses.",
      priority: "High",
      suggestedSearchTag: "blazer",
    });
  }
  if (!categoriesPresent.has("Bottoms")) {
    gaps.push({
      title: "Ivory or Obsidian Wide-Leg Trousers",
      category: "Bottoms",
      reason: "Versatile tailored bottoms unlock 3x more daily combinations with your tops.",
      priority: "High",
      suggestedSearchTag: "trousers",
    });
  }
  if (!categoriesPresent.has("Footwear")) {
    gaps.push({
      title: "Champagne Block Heels or Artisan Khussa",
      category: "Footwear",
      reason: "Dedicated neutral footwear bridges casual campus days and festive evenings.",
      priority: "Medium",
      suggestedSearchTag: "khussa",
    });
  }
  if (gaps.length === 0) {
    gaps.push(
      {
        title: "Organza Gold-Border Festive Dupatta",
        category: "Accessories",
        reason: "Transforms minimalist solid eastern pieces into wedding-ready ensembles.",
        priority: "Medium",
        suggestedSearchTag: "dupatta",
      },
      {
        title: "Pleated Satin Midi Skirt",
        category: "Bottoms",
        reason: "Adds fluid movement and evening versatility to your structured outerwear.",
        priority: "Medium",
        suggestedSearchTag: "skirt",
      }
    );
  }

  return {
    wardrobePersonality: "Modern Eastern-Western Capsule Curator",
    versatilityScore: Math.min(96, 62 + categoriesPresent.size * 5),
    summary: `Your ${wardrobe.length}-piece wardrobe balances warm neutrals and editorial silhouettes across ${categoriesPresent.size} core categories, making day-to-evening transitions effortless.`,
    gaps: gaps.slice(0, 3),
    stylingStrengths: [
      "Strong anchor neutrals that layer smoothly across seasons.",
      "Balanced mix of eastern heritage craft and tailored western staples.",
      "High re-wear potential with cohesive rose-gold and champagne undertones.",
    ],
    source: "fallback",
  };
}

/* ------------------------------------------------------------------ */
/* Main API Handler                                                    */
/* ------------------------------------------------------------------ */

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action as string | undefined;
    const groqKey = process.env.GROQ_API_KEY?.trim() || "";
    const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
    const hasAiKey = Boolean(groqKey || geminiKey);

    if (!action) {
      return NextResponse.json({ error: "Missing action parameter." }, { status: 400 });
    }

    /* 1. SMART WARDROBE — AI VISION CLOTHING RECOGNITION */
    if (action === "recognize-item") {
      const imageDataUrl: string | undefined = body?.imageDataUrl;
      const fileName: string = body?.fileName || "";

      if (hasAiKey && isRasterDataUrl(imageDataUrl)) {
        const aiWrapped = await callDualAiJson<{
          name?: string;
          category?: WardrobeCategory;
          primaryColor?: string;
          primaryHex?: string;
          secondaryColor?: string;
          secondaryHex?: string;
          pattern?: PatternType;
          season?: SeasonType;
          formality?: FormalityType;
          tags?: string[];
          estimatedPricePkr?: number;
        }>({
          groqKey,
          geminiKey,
          groqModel: VISION_MODEL,
          imageDataUrl,
          systemPrompt: `You are Aura Bliss Fashion Vision AI. Inspect the clothing item photo and return STRICT JSON only with keys:
name (string, concise luxury fashion title),
category (one of: ${VALID_CATEGORIES.join(", ")}),
primaryColor (string),
primaryHex (6-char hex like #B76E79),
secondaryColor (string),
secondaryHex (6-char hex),
pattern (one of: ${VALID_PATTERNS.join(", ")}),
season (one of: ${VALID_SEASONS.join(", ")}),
formality (one of: ${VALID_FORMALITY.join(", ")}),
tags (array of 4-6 lowercase styling tags),
estimatedPricePkr (number in PKR between 1500 and 35000).`,
          userText: `Analyze this garment image (${fileName || "uploaded item"}) and classify all fashion attributes accurately.`,
        });

        const aiResult = aiWrapped?.data;
        if (aiWrapped && aiResult && aiResult.name) {
          return NextResponse.json({
            name: aiResult.name,
            category: VALID_CATEGORIES.includes(aiResult.category as WardrobeCategory)
              ? aiResult.category
              : "Tops",
            primaryColor: aiResult.primaryColor || "Ivory",
            primaryHex: /^#[0-9A-Fa-f]{6}$/.test(aiResult.primaryHex || "")
              ? aiResult.primaryHex
              : "#E8DFD3",
            secondaryColor: aiResult.secondaryColor || "Champagne Gold",
            secondaryHex: /^#[0-9A-Fa-f]{6}$/.test(aiResult.secondaryHex || "")
              ? aiResult.secondaryHex
              : "#C5A059",
            pattern: VALID_PATTERNS.includes(aiResult.pattern as PatternType)
              ? aiResult.pattern
              : "Solid",
            season: VALID_SEASONS.includes(aiResult.season as SeasonType)
              ? aiResult.season
              : "All-Season",
            formality: VALID_FORMALITY.includes(aiResult.formality as FormalityType)
              ? aiResult.formality
              : "Casual / University",
            tags: Array.isArray(aiResult.tags) ? aiResult.tags.slice(0, 6) : ["editorial", "curated"],
            estimatedPricePkr:
              typeof aiResult.estimatedPricePkr === "number" && aiResult.estimatedPricePkr > 500
                ? Math.round(aiResult.estimatedPricePkr)
                : 5500,
            source: "ai",
            provider: aiWrapped.provider,
          });
        }
      }

      return NextResponse.json(fallbackRecognizeItem(fileName));
    }

    /* 2. AI OUTFIT GENERATOR */
    if (action === "generate-outfits") {
      const wardrobe: WardrobeItem[] = Array.isArray(body?.wardrobe) ? body.wardrobe : [];
      const occasion: OccasionOption = body?.occasion || "Casual / University";
      const weather: WeatherOption = body?.weather || "Mild / Breezy";
      const vibe: StyleVibeOption = body?.vibe || "Chic & Modern";

      if (wardrobe.length === 0) {
        return NextResponse.json({ outfits: [], source: "fallback" });
      }

      const compactWardrobe = wardrobe.map((w) => ({
        id: w.id,
        name: w.name,
        category: w.category,
        primaryColor: w.primaryColor,
        pattern: w.pattern,
        season: w.season,
        formality: w.formality,
        tags: w.tags,
      }));

      if (hasAiKey) {
        const aiWrapped = await callDualAiJson<{
          outfits?: Array<{
            title: string;
            itemIds: string[];
            colorHarmony: string;
            harmonyScore: number;
            stylingRationale: string;
            accessoryTip: string;
          }>;
        }>({
          groqKey,
          geminiKey,
          groqModel: TEXT_MODEL,
          systemPrompt: `You are Maryam's luxury fashion stylist at Aura Bliss. Assemble exactly 3 distinct outfit combinations ONLY using valid item IDs from the user's wardrobe JSON. Return STRICT JSON:
{
  "outfits": [
    {
      "title": "string",
      "itemIds": ["id1", "id2", ...],
      "colorHarmony": "string (2-3 words e.g. Neutral Contrast)",
      "harmonyScore": number (82-98),
      "stylingRationale": "string (2 sentences)",
      "accessoryTip": "string (1 sentence)"
    }
  ]
}`,
          userText: `Occasion: ${occasion}
Weather: ${weather}
Style Vibe: ${vibe}
Wardrobe Items: ${JSON.stringify(compactWardrobe)}`,
        });

        const aiResult = aiWrapped?.data;
        const validIds = new Set(wardrobe.map((w) => w.id));
        if (aiWrapped && aiResult?.outfits && Array.isArray(aiResult.outfits) && aiResult.outfits.length > 0) {
          const cleaned: GeneratedOutfit[] = aiResult.outfits.slice(0, 3).map((o, idx) => {
            const filteredIds = (Array.isArray(o.itemIds) ? o.itemIds : []).filter((id) =>
              validIds.has(id)
            );
            return {
              id: `outfit-ai-${Date.now()}-${idx}`,
              title: o.title || `${vibe} Look ${idx + 1}`,
              occasion,
              weather,
              vibe,
              itemIds: filteredIds.length > 0 ? filteredIds : [wardrobe[idx % wardrobe.length].id],
              colorHarmony: o.colorHarmony || "Editorial Balance",
              harmonyScore: Math.min(99, Math.max(75, Math.round(Number(o.harmonyScore) || 91))),
              stylingRationale:
                o.stylingRationale ||
                "Tailored proportion and tonal harmony suited for the selected occasion.",
              accessoryTip:
                o.accessoryTip || "Complete with brushed rose-gold studs and a structured bag.",
            };
          });
          return NextResponse.json({ outfits: cleaned, source: "ai", provider: aiWrapped.provider });
        }
      }

      return NextResponse.json(fallbackGenerateOutfits({ wardrobe, occasion, weather, vibe }));
    }

    /* 3. VIRTUAL TRY-ON FIT & DRAPE REVIEW */
    if (action === "try-on-review") {
      const previewImageUrl: string | undefined = body?.previewImageUrl;
      const garmentName: string = body?.garmentName || "Selected Garment";
      const garmentCategory: string = body?.garmentCategory || "Tops";
      const garmentColor: string = body?.garmentColor || "Champagne";

      if (hasAiKey && isRasterDataUrl(previewImageUrl)) {
        const aiWrapped = await callDualAiJson<TryOnReviewResponse>({
          groqKey,
          geminiKey,
          groqModel: VISION_MODEL,
          imageDataUrl: previewImageUrl,
          systemPrompt: `You are a luxury couture tailor and virtual fitting stylist at Aura Bliss. Analyze the virtual try-on composite image and return STRICT JSON:
{
  "fitScore": number (78-98),
  "silhouetteVerdict": "string (2 sentences on visual balance & silhouette)",
  "drapeAndProportion": "string (2 sentences on drape, hemline, scale alignment)",
  "postureAndStyling": "string (2 sentences on pose, tuck/layering advice)",
  "recommendedAccessories": ["string", "string", "string"]
}`,
          userText: `Evaluate this virtual try-on preview featuring "${garmentName}" (${garmentCategory}, ${garmentColor}).`,
        });

        const aiResult = aiWrapped?.data;
        if (aiWrapped && aiResult && aiResult.silhouetteVerdict) {
          return NextResponse.json({
            fitScore: Math.min(99, Math.max(70, Math.round(Number(aiResult.fitScore) || 90))),
            silhouetteVerdict: aiResult.silhouetteVerdict,
            drapeAndProportion: aiResult.drapeAndProportion || "Balanced proportion and clean drape.",
            postureAndStyling: aiResult.postureAndStyling || "Relaxed posture frames the neckline cleanly.",
            recommendedAccessories: Array.isArray(aiResult.recommendedAccessories)
              ? aiResult.recommendedAccessories.slice(0, 3)
              : ["Champagne gold studs", "Neutral structured clutch"],
            source: "ai",
            provider: aiWrapped.provider,
          });
        }
      }

      return NextResponse.json(fallbackTryOnReview(garmentName, garmentCategory));
    }

    /* 4. AI PERSONAL STYLIST CHAT */
    if (action === "stylist-chat") {
      const message: string = body?.message || "";
      const imageDataUrl: string | undefined = body?.imageDataUrl;
      const wardrobe: WardrobeItem[] = Array.isArray(body?.wardrobe) ? body.wardrobe : [];
      const history: Array<{ role: string; content: string }> = Array.isArray(body?.history)
        ? body.history.slice(-6)
        : [];

      const wardrobeSummary = wardrobe.map((w) => `${w.name} (${w.category}, ${w.primaryColor}, ${w.pattern}, ${w.formality})`);

      if (hasAiKey) {
        const useVision = isRasterDataUrl(imageDataUrl);
        const aiWrapped = await callDualAiJson<{
          reply: string;
          recommendedPieceNames: string[];
          actionableTips: string[];
        }>({
          groqKey,
          geminiKey,
          groqModel: useVision ? VISION_MODEL : TEXT_MODEL,
          imageDataUrl: useVision ? imageDataUrl : undefined,
          temperature: 0.55,
          systemPrompt: `You are Aura Bliss Personal Stylist — an encouraging, editorial luxury fashion advisor created by Maryam Fatima. Reference the user's actual wardrobe items when relevant. Return STRICT JSON:
{
  "reply": "string (warm, specific editorial advice, 3-5 sentences)",
  "recommendedPieceNames": ["exact item names from their wardrobe if applicable, max 3"],
  "actionableTips": ["short styling tip 1", "short styling tip 2", "short styling tip 3"]
}`,
          userText: `User Question: ${message}
Recent Chat Context: ${JSON.stringify(history)}
User's Current Smart Wardrobe: ${JSON.stringify(wardrobeSummary)}`,
        });

        const aiResult = aiWrapped?.data;
        if (aiWrapped && aiResult && aiResult.reply) {
          return NextResponse.json({
            reply: aiResult.reply,
            recommendedPieceNames: Array.isArray(aiResult.recommendedPieceNames)
              ? aiResult.recommendedPieceNames.slice(0, 3)
              : [],
            actionableTips: Array.isArray(aiResult.actionableTips)
              ? aiResult.actionableTips.slice(0, 3)
              : [],
            source: "ai",
            provider: aiWrapped.provider,
          });
        }
      }

      const matched = wardrobe
        .filter((w) => {
          const m = message.toLowerCase();
          return (
            m.includes(w.primaryColor.toLowerCase()) ||
            m.includes(w.category.toLowerCase().split(" ")[0]) ||
            w.tags.some((t) => m.includes(t.toLowerCase()))
          );
        })
        .slice(0, 3)
        .map((w) => w.name);

      const fallbackPieces =
        matched.length > 0 ? matched : wardrobe.slice(0, 2).map((w) => w.name);

      return NextResponse.json({
        reply: imageDataUrl
          ? "This silhouette has refined visual balance. To elevate it further, keep the focal point clean around the neckline and anchor the look with warm champagne-gold accents and structured footwear."
          : `For "${message || "your styling question"}", lean into clean proportions and intentional layering. ${
              fallbackPieces.length > 0
                ? `From your Smart Wardrobe, pairing ${fallbackPieces.join(" with ")} creates a polished editorial finish.`
                : "Start with an ivory or obsidian base piece and add one champagne or rose-gold accent."
            }`,
        recommendedPieceNames: fallbackPieces,
        actionableTips: [
          "Stick to a 3-color maximum per look: 1 base neutral, 1 core tone, 1 metallic accent.",
          "Balance volume: pair relaxed tops or kurtis with tailored straight trousers.",
          "Define the waist or collar line to instantly sharpen casual fabrics.",
        ],
        source: "fallback",
      });
    }

    /* 5. SMART COLOR MATCHING */
    if (action === "color-match") {
      const items: Array<{
        name: string;
        primaryColor: string;
        primaryHex: string;
        secondaryColor?: string;
        pattern: string;
        category?: string;
      }> = Array.isArray(body?.items) ? body.items : [];

      if (items.length < 2) {
        return NextResponse.json(
          { error: "Select at least 2 items or swatches for color analysis." },
          { status: 400 }
        );
      }

      if (hasAiKey) {
        const aiWrapped = await callDualAiJson<ColorMatchResponse>({
          groqKey,
          geminiKey,
          groqModel: TEXT_MODEL,
          systemPrompt: `You are Aura Bliss Color Theory & Textile Expert. Analyze the compatibility of the selected garments/swatches and return STRICT JSON:
{
  "compatibilityScore": number (0-100),
  "colorTheoryRule": "Complementary" | "Analogous" | "Monochrome" | "Neutral Contrast" | "Triadic Harmony",
  "verdict": "string (1-2 sentences)",
  "patternClashCheck": "Harmonious" | "Balanced Contrast" | "Use Caution",
  "patternAnalysis": "string (1-2 sentences)",
  "elevationTips": ["string", "string", "string"],
  "recommendedAccentColor": "string (e.g. Champagne Gold #C5A059)"
}`,
          userText: `Analyze pairing compatibility for these ${items.length} pieces: ${JSON.stringify(items)}`,
        });

        const aiResult = aiWrapped?.data;
        if (aiWrapped && aiResult && typeof aiResult.compatibilityScore === "number") {
          return NextResponse.json({
            ...aiResult,
            compatibilityScore: Math.min(100, Math.max(0, Math.round(aiResult.compatibilityScore))),
            source: "ai",
            provider: aiWrapped.provider,
          });
        }
      }

      return NextResponse.json(fallbackColorMatch(items));
    }

    /* 6. WARDROBE INSIGHTS */
    if (action === "wardrobe-insights") {
      const wardrobe: WardrobeItem[] = Array.isArray(body?.wardrobe) ? body.wardrobe : [];

      if (hasAiKey && wardrobe.length > 0) {
        const compact = wardrobe.map((w) => ({
          name: w.name,
          category: w.category,
          primaryColor: w.primaryColor,
          pattern: w.pattern,
          wears: w.wears,
          formality: w.formality,
          estimatedPricePkr: w.estimatedPricePkr,
        }));

        const aiWrapped = await callDualAiJson<WardrobeInsightsResponse>({
          groqKey,
          geminiKey,
          groqModel: TEXT_MODEL,
          systemPrompt: `You are Aura Bliss Wardrobe Strategist. Audit the user's digital closet and return STRICT JSON:
{
  "wardrobePersonality": "string (3-5 words)",
  "versatilityScore": number (55-98),
  "summary": "string (2 sentences)",
  "gaps": [
    {
      "title": "string (specific garment to add)",
      "category": "Tops" | "Bottoms" | "Eastern & Kurtis" | "Dresses" | "Outerwear" | "Footwear" | "Accessories",
      "reason": "string (1 sentence)",
      "priority": "High" | "Medium",
      "suggestedSearchTag": "string (1 keyword)"
    }
  ],
  "stylingStrengths": ["string", "string", "string"]
}`,
          userText: `Audit this wardrobe (${wardrobe.length} items): ${JSON.stringify(compact)}`,
        });

        const aiResult = aiWrapped?.data;
        if (aiWrapped && aiResult && aiResult.summary) {
          return NextResponse.json({
            ...aiResult,
            gaps: Array.isArray(aiResult.gaps) ? aiResult.gaps.slice(0, 3) : [],
            stylingStrengths: Array.isArray(aiResult.stylingStrengths)
              ? aiResult.stylingStrengths.slice(0, 3)
              : [],
            source: "ai",
            provider: aiWrapped.provider,
          });
        }
      }

      return NextResponse.json(fallbackWardrobeInsights(wardrobe));
    }

    return NextResponse.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process Aura AI request right now." },
      { status: 500 }
    );
  }
}
