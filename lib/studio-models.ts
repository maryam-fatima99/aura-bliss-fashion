export interface StudioModelTemplate {
  id: string;
  name: string;
  subtitle: string;
  dataUrl: string;
}

function buildStudioSvg(params: {
  bgTop: string;
  bgBottom: string;
  skinTone: string;
  hairColor: string;
  pose: "editorial" | "classic" | "festive";
}): string {
  const { bgTop, bgBottom, skinTone, hairColor, pose } = params;
  const poseArmLeft =
    pose === "editorial"
      ? "M196 156 L162 246 L190 278"
      : pose === "festive"
        ? "M196 156 L154 226 L186 244"
        : "M196 156 L176 266 L184 294";

  const poseArmRight =
    pose === "editorial"
      ? "M304 156 L334 246 L312 290"
      : pose === "festive"
        ? "M304 156 L342 232 L316 260"
        : "M304 156 L324 266 L316 294";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 660" width="500" height="660">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBottom}"/>
      </linearGradient>
      <radialGradient id="floor" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#18181B" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#18181B" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="500" height="660" fill="url(#bg)"/>
    <rect x="24" y="24" width="452" height="612" fill="none" stroke="#C5A059" stroke-opacity="0.28" stroke-width="1"/>
    <ellipse cx="250" cy="604" rx="115" ry="18" fill="url(#floor)"/>

    <!-- Editorial Silhouette -->
    <g>
      <!-- Hair back -->
      <path d="M214 96 Q250 54 286 96 L294 166 Q250 178 206 166 Z" fill="${hairColor}"/>
      <!-- Neck -->
      <rect x="237" y="118" width="26" height="32" rx="8" fill="${skinTone}"/>
      <!-- Head -->
      <ellipse cx="250" cy="96" rx="25" ry="31" fill="${skinTone}"/>
      <!-- Hair front -->
      <path d="M224 88 Q250 62 276 88 Q266 74 250 76 Q234 74 224 88 Z" fill="${hairColor}"/>
      <!-- Shoulders & Base Studio Mannequin Slip -->
      <path d="M196 154 Q224 142 250 144 Q276 142 304 154 L294 254 L312 372 L188 372 L206 254 Z"
        fill="#ECE6DD" stroke="#D5CBBF" stroke-width="1.5"/>
      <!-- Arms -->
      <path d="${poseArmLeft}" fill="none" stroke="${skinTone}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${poseArmRight}" fill="none" stroke="${skinTone}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Legs -->
      <path d="M214 372 L212 588" stroke="${skinTone}" stroke-width="24" stroke-linecap="round"/>
      <path d="M286 372 L288 588" stroke="${skinTone}" stroke-width="24" stroke-linecap="round"/>
      <!-- Minimal studio heels -->
      <path d="M198 588 L226 588 L222 602 L202 602 Z" fill="#18181B"/>
      <path d="M274 588 L302 588 L298 602 L278 602 Z" fill="#18181B"/>
    </g>

    <text x="250" y="54" text-anchor="middle" font-family="Georgia, serif" font-size="11" letter-spacing="4" fill="#8C7A6B">AURA BLISS ATELIER STUDIO</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const STUDIO_MODEL_TEMPLATES: StudioModelTemplate[] = [
  {
    id: "studio-editorial",
    name: "Atelier Editorial Pose",
    subtitle: "Warm alabaster studio backdrop",
    dataUrl: buildStudioSvg({
      bgTop: "#F8F4EE",
      bgBottom: "#EAE2D6",
      skinTone: "#E4B99B",
      hairColor: "#261E1B",
      pose: "editorial",
    }),
  },
  {
    id: "studio-classic",
    name: "Classic Standing Frame",
    subtitle: "Neutral ivory daylight frame",
    dataUrl: buildStudioSvg({
      bgTop: "#FBF9F6",
      bgBottom: "#EFE9E0",
      skinTone: "#D9A886",
      hairColor: "#1B1817",
      pose: "classic",
    }),
  },
  {
    id: "studio-festive",
    name: "Rose Champagne Backdrop",
    subtitle: "Soft blush festive lighting",
    dataUrl: buildStudioSvg({
      bgTop: "#FAF2F3",
      bgBottom: "#EFE0E2",
      skinTone: "#ECC4A8",
      hairColor: "#31231E",
      pose: "festive",
    }),
  },
];
