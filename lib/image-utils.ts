import type { GarmentSilhouette, PatternType, WardrobeCategory } from "./types";

export interface CompressedImageResult {
  dataUrl: string;
  sizeKb: number;
  width: number;
  height: number;
}

/**
 * Compresses any uploaded photo on an offscreen <canvas> to max 1100px
 * width/height JPEG (starting at quality 0.82) and ensures output < 400 KB.
 */
export async function compressImageFile(
  file: File | Blob,
  maxDimension = 1100,
  maxBytes = 400 * 1024
): Promise<CompressedImageResult> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode uploaded image."));
      el.src = imageUrl;
    });

    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;

    if (targetW > maxDimension || targetH > maxDimension) {
      const ratio = Math.min(maxDimension / targetW, maxDimension / targetH);
      targetW = Math.max(1, Math.round(targetW * ratio));
      targetH = Math.max(1, Math.round(targetH * ratio));
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable.");
    }

    let quality = 0.82;
    let dataUrl = "";
    let scale = 1;

    for (let attempt = 0; attempt < 6; attempt++) {
      const w = Math.max(1, Math.round(targetW * scale));
      const h = Math.max(1, Math.round(targetH * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.fillStyle = "#FAF8F5";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      dataUrl = canvas.toDataURL("image/jpeg", quality);
      const approxBytes = Math.ceil((dataUrl.length - "data:image/jpeg;base64,".length) * 0.75);
      if (approxBytes <= maxBytes) {
        return {
          dataUrl,
          sizeKb: Math.round(approxBytes / 1024),
          width: w,
          height: h,
        };
      }
      quality = Math.max(0.5, quality - 0.1);
      if (attempt >= 2) {
        scale *= 0.85;
      }
    }

    const finalBytes = Math.ceil((dataUrl.length - "data:image/jpeg;base64,".length) * 0.75);
    return {
      dataUrl,
      sizeKb: Math.round(finalBytes / 1024),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export function inferSilhouette(
  category: WardrobeCategory,
  name = ""
): GarmentSilhouette {
  const lower = name.toLowerCase();
  if (lower.includes("anarkali") || lower.includes("lehenga") || lower.includes("pishwas")) {
    return "anarkali";
  }
  if (lower.includes("kurti") || lower.includes("kurta") || lower.includes("kameez") || category === "Eastern & Kurtis") {
    return "kurti";
  }
  if (lower.includes("skirt")) return "skirt";
  if (lower.includes("trench") || lower.includes("coat")) return "trench";
  if (lower.includes("khussa") || lower.includes("jutti") || lower.includes("loafer")) return "khussa";
  if (lower.includes("dupatta") || lower.includes("shawl") || lower.includes("scarf")) return "dupatta";
  if (lower.includes("bag") || lower.includes("tote") || lower.includes("clutch")) return "handbag";

  switch (category) {
    case "Tops":
      return "blouse";
    case "Bottoms":
      return "trousers";
    case "Dresses":
      return "dress";
    case "Outerwear":
      return "blazer";
    case "Footwear":
      return "heels";
    case "Accessories":
      return "handbag";
    default:
      return "blouse";
  }
}

function buildPatternDefs(
  id: string,
  primaryHex: string,
  secondaryHex: string,
  pattern: PatternType
): { defs: string; fill: string; overlay: string } {
  const sec = secondaryHex || "#C5A059";
  if (pattern === "Striped") {
    return {
      defs: `<pattern id="pat-${id}" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
        <rect width="18" height="18" fill="${primaryHex}"/>
        <rect x="0" width="4" height="18" fill="${sec}" opacity="0.45"/>
      </pattern>`,
      fill: `url(#pat-${id})`,
      overlay: "",
    };
  }
  if (pattern === "Checkered") {
    return {
      defs: `<pattern id="pat-${id}" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill="${primaryHex}"/>
        <rect width="22" height="4" fill="${sec}" opacity="0.32"/>
        <rect width="4" height="22" fill="${sec}" opacity="0.32"/>
      </pattern>`,
      fill: `url(#pat-${id})`,
      overlay: "",
    };
  }
  if (pattern === "Floral") {
    return {
      defs: `<pattern id="pat-${id}" width="44" height="44" patternUnits="userSpaceOnUse">
        <rect width="44" height="44" fill="${primaryHex}"/>
        <circle cx="14" cy="14" r="4" fill="${sec}" opacity="0.45"/>
        <circle cx="19" cy="14" r="3" fill="#FAF8F5" opacity="0.55"/>
        <circle cx="14" cy="19" r="3" fill="${sec}" opacity="0.35"/>
        <circle cx="32" cy="30" r="4" fill="${sec}" opacity="0.4"/>
        <circle cx="36" cy="27" r="2.5" fill="#FAF8F5" opacity="0.5"/>
      </pattern>`,
      fill: `url(#pat-${id})`,
      overlay: "",
    };
  }
  if (pattern === "Printed") {
    return {
      defs: `<pattern id="pat-${id}" width="32" height="32" patternUnits="userSpaceOnUse">
        <rect width="32" height="32" fill="${primaryHex}"/>
        <path d="M16 4 L24 16 L16 28 L8 16 Z" fill="none" stroke="${sec}" stroke-width="1.5" opacity="0.48"/>
        <circle cx="16" cy="16" r="2.5" fill="${sec}" opacity="0.45"/>
      </pattern>`,
      fill: `url(#pat-${id})`,
      overlay: "",
    };
  }
  if (pattern === "Embroidered") {
    return {
      defs: `<linearGradient id="pat-${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${primaryHex}"/>
        <stop offset="100%" stop-color="${primaryHex}" stop-opacity="0.92"/>
      </linearGradient>`,
      fill: `url(#pat-${id})`,
      overlay: `<path d="M126 112 Q160 132 194 112 M132 124 Q160 144 188 124 M110 315 L210 315 M114 323 L206 323" stroke="${sec}" stroke-width="2.5" fill="none" stroke-dasharray="4 3" opacity="0.88"/>
      <circle cx="160" cy="128" r="3.5" fill="${sec}" opacity="0.9"/>
      <circle cx="142" cy="122" r="2.5" fill="${sec}" opacity="0.8"/>
      <circle cx="178" cy="122" r="2.5" fill="${sec}" opacity="0.8"/>`,
    };
  }

  return {
    defs: `<linearGradient id="pat-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${primaryHex}"/>
      <stop offset="100%" stop-color="${primaryHex}" stop-opacity="0.88"/>
    </linearGradient>`,
    fill: `url(#pat-${id})`,
    overlay: "",
  };
}

/**
 * Creates a crisp, luxury fashion-editorial transparent SVG garment illustration
 * encoded as a data URL so it looks great in cards and overlays cleanly in Virtual Try-On.
 */
export function generateSvgGarmentDataUrl(params: {
  id: string;
  name: string;
  category: WardrobeCategory;
  primaryHex: string;
  secondaryHex?: string;
  pattern: PatternType;
  silhouette?: GarmentSilhouette;
}): string {
  const silhouette = params.silhouette || inferSilhouette(params.category, params.name);
  const safeId = params.id.replace(/[^a-zA-Z0-9]/g, "") || "garment";
  const sec = params.secondaryHex || "#C5A059";
  const { defs, fill, overlay } = buildPatternDefs(
    safeId,
    params.primaryHex,
    sec,
    params.pattern
  );

  let bodySvg = "";

  switch (silhouette) {
    case "kurti":
      bodySvg = `
        <path d="M112 72 L134 62 Q160 76 186 62 L208 72 L248 168 L224 180 L204 122 L208 326 L112 326 L116 122 L96 180 L72 168 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.22" stroke-width="2" stroke-linejoin="round"/>
        <path d="M138 64 L160 112 L182 64" fill="none" stroke="${sec}" stroke-width="2.5"/>
        <path d="M160 112 L160 158" stroke="${sec}" stroke-width="2" stroke-linecap="round"/>
        <path d="M112 318 L208 318" stroke="${sec}" stroke-width="3" opacity="0.8"/>
        ${overlay}
      `;
      break;

    case "anarkali":
      bodySvg = `
        <path d="M118 68 L138 58 Q160 74 182 58 L202 68 L244 166 L220 176 L198 124 L244 348 Q160 364 76 348 L122 124 L100 176 L76 166 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.22" stroke-width="2" stroke-linejoin="round"/>
        <path d="M124 168 Q160 178 196 168" fill="none" stroke="${sec}" stroke-width="3"/>
        <path d="M84 338 Q160 354 236 338" fill="none" stroke="${sec}" stroke-width="4" opacity="0.85"/>
        ${overlay}
      `;
      break;

    case "blouse":
      bodySvg = `
        <path d="M110 76 L136 64 Q160 80 184 64 L210 76 L246 154 L220 166 L202 120 L204 258 Q160 266 116 258 L118 120 L100 166 L74 154 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.22" stroke-width="2" stroke-linejoin="round"/>
        <path d="M136 64 L160 98 L184 64" fill="none" stroke="${sec}" stroke-width="2"/>
        <line x1="160" y1="98" x2="160" y2="252" stroke="#18181B" stroke-opacity="0.16" stroke-width="1.5"/>
        ${overlay}
      `;
      break;

    case "blazer":
      bodySvg = `
        <path d="M104 72 L134 60 L160 112 L186 60 L216 72 L250 188 L222 196 L204 126 L210 278 L166 278 L160 166 L154 278 L110 278 L116 126 L98 196 L70 188 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.25" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="134,60 158,128 134,142 122,94" fill="${sec}" opacity="0.35"/>
        <polygon points="186,60 162,128 186,142 198,94" fill="${sec}" opacity="0.35"/>
        <circle cx="152" cy="184" r="3.5" fill="${sec}"/>
        <circle cx="152" cy="212" r="3.5" fill="${sec}"/>
      `;
      break;

    case "trench":
      bodySvg = `
        <path d="M104 66 L134 56 L160 108 L186 56 L216 66 L252 198 L224 206 L204 128 L222 344 L98 344 L116 128 L96 206 L68 198 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.25" stroke-width="2" stroke-linejoin="round"/>
        <rect x="110" y="182" width="100" height="12" rx="4" fill="${sec}" opacity="0.72"/>
        <rect x="152" y="179" width="16" height="18" rx="3" fill="none" stroke="#18181B" stroke-width="2"/>
      `;
      break;

    case "trousers":
      bodySvg = `
        <path d="M114 68 L206 68 L222 346 L172 346 L160 164 L148 346 L98 346 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.22" stroke-width="2" stroke-linejoin="round"/>
        <rect x="114" y="68" width="92" height="16" fill="${sec}" opacity="0.35"/>
        <line x1="160" y1="84" x2="160" y2="142" stroke="#18181B" stroke-opacity="0.22" stroke-width="1.5"/>
      `;
      break;

    case "skirt":
      bodySvg = `
        <path d="M124 78 L196 78 L238 334 Q160 350 82 334 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.22" stroke-width="2" stroke-linejoin="round"/>
        <rect x="124" y="78" width="72" height="14" fill="${sec}" opacity="0.5"/>
        <line x1="145" y1="92" x2="122" y2="338" stroke="#18181B" stroke-opacity="0.14" stroke-width="1.5"/>
        <line x1="160" y1="92" x2="160" y2="342" stroke="#18181B" stroke-opacity="0.14" stroke-width="1.5"/>
        <line x1="175" y1="92" x2="198" y2="338" stroke="#18181B" stroke-opacity="0.14" stroke-width="1.5"/>
      `;
      break;

    case "dress":
      bodySvg = `
        <path d="M126 66 L142 66 L160 98 L178 66 L194 66 L204 126 L192 174 L238 342 Q160 358 82 342 L128 174 L116 126 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.22" stroke-width="2" stroke-linejoin="round"/>
        <path d="M128 174 Q160 184 192 174" fill="none" stroke="${sec}" stroke-width="4" opacity="0.8"/>
        ${overlay}
      `;
      break;

    case "heels":
      bodySvg = `
        <g transform="translate(0, 20)">
          <path d="M74 228 Q112 232 142 188 L156 196 Q132 246 84 248 L74 248 Z"
            fill="${fill}" stroke="#18181B" stroke-opacity="0.28" stroke-width="2"/>
          <rect x="76" y="246" width="8" height="44" rx="2" fill="${sec}"/>
          <path d="M116 218 L142 192 L152 198 L138 228 Z" fill="${sec}" opacity="0.7"/>
          <path d="M168 238 Q206 242 236 198 L250 206 Q226 256 178 258 L168 258 Z"
            fill="${fill}" stroke="#18181B" stroke-opacity="0.28" stroke-width="2"/>
          <rect x="170" y="256" width="8" height="44" rx="2" fill="${sec}"/>
        </g>
      `;
      break;

    case "khussa":
      bodySvg = `
        <g transform="translate(0, 15)">
          <path d="M68 224 Q108 232 146 218 Q156 238 142 248 Q104 256 64 242 Q56 232 68 224 Z"
            fill="${fill}" stroke="#18181B" stroke-opacity="0.25" stroke-width="2"/>
          <path d="M78 234 Q106 242 136 230" fill="none" stroke="${sec}" stroke-width="3" stroke-dasharray="3 3"/>
          <path d="M168 236 Q208 244 246 230 Q256 250 242 260 Q204 268 164 254 Q156 244 168 236 Z"
            fill="${fill}" stroke="#18181B" stroke-opacity="0.25" stroke-width="2"/>
          <path d="M178 246 Q206 254 236 242" fill="none" stroke="${sec}" stroke-width="3" stroke-dasharray="3 3"/>
        </g>
      `;
      break;

    case "dupatta":
      bodySvg = `
        <path d="M84 90 Q160 64 236 96 L252 294 Q188 320 128 286 Q96 268 72 296 Z"
          fill="${fill}" fill-opacity="0.86" stroke="#18181B" stroke-opacity="0.22" stroke-width="2"/>
        <path d="M84 96 Q160 72 236 102" fill="none" stroke="${sec}" stroke-width="4" opacity="0.85"/>
        <path d="M76 286 Q130 264 248 286" fill="none" stroke="${sec}" stroke-width="4" opacity="0.85"/>
        ${overlay}
      `;
      break;

    case "handbag":
      bodySvg = `
        <path d="M126 146 C126 98, 194 98, 194 146" fill="none" stroke="${sec}" stroke-width="7" stroke-linecap="round"/>
        <path d="M90 146 L230 146 L242 292 Q242 304 230 304 L90 304 Q78 304 78 292 Z"
          fill="${fill}" stroke="#18181B" stroke-opacity="0.25" stroke-width="2"/>
        <path d="M90 146 L160 202 L230 146" fill="none" stroke="${sec}" stroke-width="2.5" opacity="0.8"/>
        <circle cx="160" cy="204" r="7" fill="${sec}"/>
      `;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400" width="320" height="400">
    <defs>${defs}</defs>
    ${bodySvg}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
