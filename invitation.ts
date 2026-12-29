import baseUrl from "../assets/heroes-base.jpg";
import webUrl from "../assets/hero-red.jpg";
import goldUrl from "../assets/hero-gold.jpg";
import capeUrl from "../assets/hero-cape.jpg";

/* ————— Canvas design space ————— */
export const W = 1438;
export const H = 2700;

/* ————— Settings ————— */
export type ThemeId = "mix" | "web" | "cape" | "gold";
export type FrameId = "gold" | "comic" | "dots" | "none";

export interface Settings {
  theme: ThemeId;
  showChars: boolean;
  charSize: number; // 60–140 %
  saturation: number; // 40–170 %
  brightness: number; // 70–130 %
  purity: number; // 0–80 %
  glow: number; // 0–100 %
  confetti: number; // 0–280
  confettiSize: number; // 8–24 px
  sparkles: number; // 0–70
  frame: FrameId;
  motion: boolean;
  guides: boolean;
  seed: number;
}

export const DEFAULTS: Settings = {
  theme: "mix",
  showChars: true,
  charSize: 100,
  saturation: 108,
  brightness: 100,
  purity: 22,
  glow: 55,
  confetti: 150,
  confettiSize: 13,
  sparkles: 28,
  frame: "gold",
  motion: true,
  guides: false,
  seed: 20240615,
};

export interface Theme {
  label: string;
  dots: [string, string, string];
  palette: string[];
  glow: [string, string, string, string];
  wash: [string, string];
}

export const THEMES: Record<ThemeId, Theme> = {
  mix: {
    label: "مزيج الأبطال",
    dots: ["#e62429", "#1b5bd7", "#f5b62e"],
    palette: ["#e62429", "#ff5a5f", "#1b5bd7", "#4e8df7", "#f5b62e", "#ffd873", "#fff3d6"],
    glow: ["#e62429", "#f5b62e", "#1b5bd7", "#f5b62e"],
    wash: ["#e62429", "#1b5bd7"],
  },
  web: {
    label: "سبايدرمان",
    dots: ["#e62429", "#b01324", "#1b5bd7"],
    palette: ["#e62429", "#b01324", "#ff6b6e", "#1b5bd7", "#0e3e9c", "#8fb7ff", "#ffffff"],
    glow: ["#e62429", "#1b5bd7", "#e62429", "#1b5bd7"],
    wash: ["#e62429", "#0e3e9c"],
  },
  cape: {
    label: "سوبرمان",
    dots: ["#1b5bd7", "#0e3e9c", "#e62429"],
    palette: ["#1b5bd7", "#0e3e9c", "#4e8df7", "#8fb7ff", "#e62429", "#ff6b6e", "#ffd873"],
    glow: ["#1b5bd7", "#4e8df7", "#e62429", "#1b5bd7"],
    wash: ["#1b5bd7", "#e62429"],
  },
  gold: {
    label: "آيرون مان",
    dots: ["#f5b62e", "#e62429", "#b01324"],
    palette: ["#f5b62e", "#ffd873", "#ff9d2e", "#e62429", "#b01324", "#fff3d6", "#ffffff"],
    glow: ["#f5b62e", "#e62429", "#f5b62e", "#ff9d2e"],
    wash: ["#f5b62e", "#b01324"],
  },
};

/* ————— Seeded randomness ————— */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Particle {
  x: number;
  y: number;
  sizeMul: number;
  rot: number;
  vr: number;
  shape: number; // 0 rect, 1 circle, 2 triangle, 3 star, 4 ribbon
  color: number;
  phase: number;
  speed: number;
  sway: number;
}

/* Confetti lives only in the outer bands so the middle stays empty. */
export function makeParticles(seed: number, count: number): Particle[] {
  const rnd = mulberry32(seed);
  const out: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const band = rnd();
    let x: number, y: number;
    if (band < 0.34) {
      x = 40 + rnd() * (W - 80);
      y = 46 + rnd() * 590;
    } else if (band < 0.68) {
      x = 40 + rnd() * (W - 80);
      y = 2064 + rnd() * 590;
    } else if (band < 0.84) {
      x = 34 + rnd() * 200;
      y = 660 + rnd() * 1380;
    } else {
      x = W - 234 + rnd() * 200;
      y = 660 + rnd() * 1380;
    }
    out.push({
      x,
      y,
      sizeMul: 0.6 + rnd(),
      rot: rnd() * Math.PI * 2,
      vr: (rnd() - 0.5) * 1.3,
      shape: Math.floor(rnd() * 5),
      color: Math.floor(rnd() * 7),
      phase: rnd() * Math.PI * 2,
      speed: 0.35 + rnd() * 0.75,
      sway: 6 + rnd() * 13,
    });
  }
  return out;
}

export interface Sparkle {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  faint: boolean;
  color: number;
}

export function makeSparkles(seed: number): Sparkle[] {
  const rnd = mulberry32(seed ^ 0x9e3779b9);
  const out: Sparkle[] = [];
  for (let i = 0; i < 70; i++) {
    const faint = rnd() < 0.18;
    let x: number, y: number;
    if (faint) {
      x = 320 + rnd() * (W - 640);
      y = 760 + rnd() * 1180;
    } else if (rnd() < 0.5) {
      x = 30 + rnd() * (W - 60);
      y = rnd() < 0.5 ? 40 + rnd() * 600 : 2060 + rnd() * 600;
    } else {
      x = rnd() < 0.5 ? 30 + rnd() * 230 : W - 260 + rnd() * 230;
      y = 300 + rnd() * 2100;
    }
    out.push({
      x,
      y,
      r: 7 + rnd() * 15,
      phase: rnd() * Math.PI * 2,
      speed: 0.8 + rnd() * 1.6,
      faint,
      color: Math.floor(rnd() * 7),
    });
  }
  return out;
}

/* ————— Image loading & background removal ————— */
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image failed: " + url.slice(0, 40)));
    img.src = url;
  });
}

function toCanvas(img: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  return { c, ctx };
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* Chroma-key the green screen, with de-spill on the edges. */
function keyGreen(img: HTMLImageElement): HTMLCanvasElement {
  const { c, ctx } = toCanvas(img);
  const data = ctx.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const mx = Math.max(r, b);
    const greenness = g - mx;
    if (greenness > 5) {
      const a = 1 - clamp01((greenness - 15) / 50);
      d[i + 3] = Math.round(d[i + 3] * a);
      d[i + 1] = Math.min(g, mx + 12);
    }
  }
  ctx.putImageData(data, 0, 0);
  return c;
}

/* Flood-fill the smooth navy studio backdrop from the borders only,
   so similarly-dark blues inside the costume are preserved. */
function keyNavy(img: HTMLImageElement): HTMLCanvasElement {
  const { c, ctx } = toCanvas(img);
  const w = c.width, h = c.height;
  const data = ctx.getImageData(0, 0, w, h);
  const d = data.data;
  const cornerIdx = [
    8 * w + 8,
    8 * w + (w - 9),
    (h - 9) * w + 8,
    (h - 9) * w + (w - 9),
  ];
  let sr = 0, sg = 0, sb = 0;
  for (const ci of cornerIdx) {
    sr += d[ci * 4];
    sg += d[ci * 4 + 1];
    sb += d[ci * 4 + 2];
  }
  sr /= 4; sg /= 4; sb /= 4;
  const T0 = 40, T1 = 76;
  const dist = (i: number) => {
    const dr = d[i] - sr, dg = d[i + 1] - sg, db = d[i + 2] - sb;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qh = 0, qt = 0;
  const tryPush = (p: number) => {
    if (visited[p]) return;
    const i = p * 4;
    if (d[i + 2] < d[i] - 14) return; // navy is blue-dominant; never eat warm hair/skin
    const dd = dist(i);
    if (dd >= T1) return;
    visited[p] = 1;
    const a = clamp01((dd - T0) / (T1 - T0));
    d[i + 3] = Math.round(d[i + 3] * a);
    queue[qt++] = p;
  };
  for (let x = 0; x < w; x++) {
    tryPush(x);
    tryPush((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    tryPush(y * w);
    tryPush(y * w + w - 1);
  }
  while (qh < qt) {
    const p = queue[qh++];
    const x = p % w;
    if (x > 0) tryPush(p - 1);
    if (x < w - 1) tryPush(p + 1);
    if (p >= w) tryPush(p - w);
    if (p < w * (h - 1)) tryPush(p + w);
  }
  ctx.putImageData(data, 0, 0);
  return c;
}

export interface CharPlacement {
  cx: number;
  cy: number;
  w: number;
  rot: number;
  bobAmp: number;
  bobSpeed: number;
  phase: number;
  glowIdx: number;
}

export const PLACEMENTS: CharPlacement[] = [
  // Spider-style kid crouching over the top-left balloons
  { cx: 282, cy: 462, w: 474, rot: -0.045, bobAmp: 6, bobSpeed: 0.9, phase: 0.4, glowIdx: 0 },
  // Gold robot hovering over the top-right balloons
  { cx: 1206, cy: 428, w: 372, rot: 0.05, bobAmp: 11, bobSpeed: 1.25, phase: 2.1, glowIdx: 1 },
  // Caped kid flying above the bottom-right trophies
  { cx: 1198, cy: 1972, w: 382, rot: 0.09, bobAmp: 9, bobSpeed: 1.05, phase: 4.2, glowIdx: 2 },
];

export interface Assets {
  base: HTMLImageElement;
  chars: (HTMLCanvasElement | null)[];
}

let assetsPromise: Promise<Assets> | null = null;

export function retryAssets() {
  assetsPromise = null;
}

export function loadAssets(onStep?: (done: number, total: number) => void): Promise<Assets> {
  if (assetsPromise) return assetsPromise;
  assetsPromise = (async () => {
    let done = 0;
    const step = () => onStep?.(++done, 4);
    const base = await loadImage(baseUrl);
    step();
    const chars: (HTMLCanvasElement | null)[] = [];
    const jobs: [string, (i: HTMLImageElement) => HTMLCanvasElement][] = [
      [webUrl, keyNavy],
      [goldUrl, keyGreen],
      [capeUrl, keyGreen],
    ];
    for (const [url, keyer] of jobs) {
      try {
        const img = await loadImage(url);
        chars.push(keyer(img));
      } catch {
        chars.push(null);
      }
      step();
    }
    return { base, chars };
  })();
  return assetsPromise;
}

/* ————— Drawing helpers ————— */
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function starPath(ctx: CanvasRenderingContext2D, r: number, points = 5, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (i * Math.PI) / points - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
}

function hexA(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/* ————— The scene ————— */
export function drawScene(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  s: Settings,
  assets: Assets | null,
  parts: Particle[],
  sparks: Sparkle[],
  t: number,
  guides: boolean
) {
  const k = cw / W;
  const theme = THEMES[s.theme];
  ctx.save();
  ctx.setTransform(k, 0, 0, (ch / H), 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const filter = `saturate(${s.saturation}%) brightness(${s.brightness}%)`;

  /* 1 — base artwork (or graceful gradient fallback) */
  if (assets) {
    const img = assets.base;
    const sc = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const dw = img.naturalWidth * sc;
    const dh = img.naturalHeight * sc;
    try { ctx.filter = filter; } catch { /* older engines */ }
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.filter = "none";
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1d3175");
    g.addColorStop(0.5, "#12245e");
    g.addColorStop(1, "#0a1230");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  /* 2 — theme wash */
  ctx.globalCompositeOperation = "screen";
  let wg = ctx.createLinearGradient(0, 0, 0, 560);
  wg.addColorStop(0, hexA(theme.wash[0], 0.1));
  wg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, W, 560);
  wg = ctx.createLinearGradient(0, H, 0, H - 560);
  wg.addColorStop(0, hexA(theme.wash[1], 0.1));
  wg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = wg;
  ctx.fillRect(0, H - 560, W, 560);

  /* 3 — corner glows */
  const glowA = (s.glow / 100) * 0.5;
  if (glowA > 0.003) {
    const corners: [number, number][] = [
      [90, 110],
      [W - 90, 110],
      [90, H - 110],
      [W - 90, H - 110],
    ];
    corners.forEach(([cx, cy], i) => {
      const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 640);
      g.addColorStop(0, hexA(theme.glow[i], glowA));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - 640, cy - 640, 1280, 1280);
    });
  }
  ctx.globalCompositeOperation = "source-over";

  /* 4 — hero characters */
  if (assets && s.showChars) {
    const sizeMul = s.charSize / 100;
    assets.chars.forEach((cc, i) => {
      if (!cc) return;
      const p = PLACEMENTS[i];
      const cw2 = p.w * sizeMul;
      const chh = (cw2 * cc.height) / cc.width;
      const bob = Math.sin(t * p.bobSpeed + p.phase) * p.bobAmp;
      const sway = Math.sin(t * p.bobSpeed * 0.6 + p.phase) * 0.012;

      // hero aura
      ctx.globalCompositeOperation = "screen";
      const aura = ctx.createRadialGradient(p.cx, p.cy + bob, 10, p.cx, p.cy + bob, cw2 * 0.78);
      aura.addColorStop(0, hexA(theme.glow[p.glowIdx], 0.26 * (s.glow / 100) + 0.08));
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.fillRect(p.cx - cw2, p.cy + bob - cw2, cw2 * 2, cw2 * 2);
      ctx.globalCompositeOperation = "source-over";

      ctx.save();
      ctx.translate(p.cx, p.cy + bob);
      ctx.rotate(p.rot + sway);
      try { ctx.filter = filter; } catch { /* noop */ }
      ctx.shadowColor = "rgba(4,8,24,0.55)";
      ctx.shadowBlur = 30 * k;
      ctx.shadowOffsetY = 16 * k;
      ctx.drawImage(cc, -cw2 / 2, -chh / 2, cw2, chh);
      ctx.restore();
      ctx.filter = "none";
    });
  }

  /* 5 — confetti along the edges */
  for (const p of parts) {
    const px = p.x + Math.sin(t * p.speed + p.phase) * p.sway;
    const py = p.y + Math.cos(t * p.speed * 0.8 + p.phase) * p.sway * 0.6;
    const sz = s.confettiSize * p.sizeMul;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(p.rot + t * p.vr);
    ctx.fillStyle = theme.palette[p.color];
    ctx.globalAlpha = 0.92;
    switch (p.shape) {
      case 0:
        ctx.fillRect(-sz / 2, -sz * 0.31, sz, sz * 0.62);
        break;
      case 1:
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.42, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 2:
        ctx.beginPath();
        ctx.moveTo(0, -sz * 0.55);
        ctx.lineTo(sz * 0.5, sz * 0.42);
        ctx.lineTo(-sz * 0.5, sz * 0.42);
        ctx.closePath();
        ctx.fill();
        break;
      case 3:
        starPath(ctx, sz * 0.62);
        ctx.fill();
        break;
      default:
        ctx.fillRect(-sz * 0.14, -sz * 0.75, sz * 0.28, sz * 1.5);
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  /* 6 — twinkling sparkles */
  ctx.globalCompositeOperation = "screen";
  const sparkColors = ["#ffe9b0", "#ffffff", theme.palette[0], theme.palette[2], "#ffd873", "#ffffff", theme.palette[4]];
  for (let i = 0; i < Math.min(s.sparkles, sparks.length); i++) {
    const sp = sparks[i];
    const tw = 0.5 + 0.5 * Math.sin(t * sp.speed + sp.phase);
    const a = (sp.faint ? 0.22 : 0.85) * (0.3 + 0.7 * tw);
    const r = sp.r * (0.8 + 0.35 * tw);
    const col = sparkColors[sp.color];
    const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r * 1.6);
    g.addColorStop(0, hexA(col, a));
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(sp.x - r * 1.6, sp.y - r * 1.6, r * 3.2, r * 3.2);
    ctx.strokeStyle = hexA(col, a * 0.9);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sp.x - r, sp.y);
    ctx.lineTo(sp.x + r, sp.y);
    ctx.moveTo(sp.x, sp.y - r);
    ctx.lineTo(sp.x, sp.y + r);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";

  /* 7 — keep the middle clean for invitation text */
  const pa = (s.purity / 100) * 0.78;
  if (pa > 0.004) {
    ctx.save();
    ctx.translate(W / 2, 1330);
    ctx.scale(1, 1.5);
    const g = ctx.createRadialGradient(0, 0, 140, 0, 0, 760);
    g.addColorStop(0, `rgba(8,20,58,${pa})`);
    g.addColorStop(0.62, `rgba(8,20,58,${pa * 0.55})`);
    g.addColorStop(1, "rgba(8,20,58,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-W, -900, W * 2, 1800);
    ctx.restore();
  }

  /* 8 — decorative frame */
  drawFrame(ctx, s.frame);

  /* 9 — safe-area guides (preview only, never exported) */
  if (guides) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 16]);
    rr(ctx, 260, 700, W - 520, 1300, 26);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "600 44px Tajawal, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("منطقة نص الدعوة", W / 2, 676);
    ctx.restore();
  }

  ctx.restore();
}

function drawFrame(ctx: CanvasRenderingContext2D, frame: FrameId) {
  if (frame === "none") return;
  ctx.save();
  if (frame === "gold") {
    ctx.strokeStyle = "rgba(245,182,46,0.95)";
    ctx.lineWidth = 6;
    rr(ctx, 26, 26, W - 52, H - 52, 36);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,223,138,0.65)";
    ctx.lineWidth = 2.5;
    rr(ctx, 48, 48, W - 96, H - 96, 26);
    ctx.stroke();
    ctx.fillStyle = "#f5b62e";
    const pts: [number, number][] = [
      [26, 26],
      [W - 26, 26],
      [26, H - 26],
      [W - 26, H - 26],
    ];
    for (const [x, y] of pts) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-11, -11, 22, 22);
      ctx.restore();
    }
  } else if (frame === "comic") {
    ctx.strokeStyle = "#e62429";
    ctx.lineWidth = 15;
    rr(ctx, 24, 24, W - 48, H - 48, 32);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,243,214,0.85)";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([28, 18]);
    rr(ctx, 50, 50, W - 100, H - 100, 22);
    ctx.stroke();
    ctx.setLineDash([]);
    const pts: [number, number][] = [
      [24, 24],
      [W - 24, 24],
      [24, H - 24],
      [W - 24, H - 24],
    ];
    for (const [x, y] of pts) {
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#e62429";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#f5b62e";
      ctx.stroke();
    }
  } else {
    // dotted gold
    ctx.strokeStyle = "rgba(245,182,46,0.95)";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.setLineDash([0.1, 46]);
    rr(ctx, 34, 34, W - 68, H - 68, 30);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(245,182,46,0.35)";
    ctx.lineWidth = 2;
    rr(ctx, 56, 56, W - 112, H - 112, 22);
    ctx.stroke();
  }
  ctx.restore();
}

/* ————— Export ————— */
export function exportImage(
  s: Settings,
  assets: Assets | null,
  parts: Particle[],
  sparks: Sparkle[],
  t: number,
  type: "png" | "jpeg"
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d")!;
    if (type === "jpeg") {
      ctx.fillStyle = "#0a1230";
      ctx.fillRect(0, 0, W, H);
    }
    drawScene(ctx, W, H, s, assets, parts, sparks, t, false);
    c.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
      type === "png" ? "image/png" : "image/jpeg",
      0.93
    );
  });
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}