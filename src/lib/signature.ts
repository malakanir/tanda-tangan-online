import { clamp, cropTransparent, hexToRgb } from './canvas';

export interface SignatureResult {
  dataUrl: string;
  width: number;
  height: number;
  source?: string;
}

export interface DrawStroke {
  color: string;
  /** Pen width relative to the pad's CSS width. */
  widthNorm: number;
  /** Points in 0..1 coordinates relative to the pad. */
  points: { x: number; y: number }[];
}

export interface InkPreset {
  key: 'black' | 'blue' | 'navy';
  color: string;
}

export const INK_PRESETS: InkPreset[] = [
  { key: 'black', color: '#141414' },
  { key: 'blue', color: '#1f45b8' },
  { key: 'navy', color: '#10296b' },
];

export interface HandwritingFont {
  id: string;
  label: string;
  family: string;
  cssVar: string;
}

export const HANDWRITING_FONTS: HandwritingFont[] = [
  { id: 'great-vibes', label: 'Great Vibes', family: '"Great Vibes", cursive', cssVar: '--font-great-vibes' },
  { id: 'allura', label: 'Allura', family: '"Allura", cursive', cssVar: '--font-allura' },
  { id: 'sacramento', label: 'Sacramento', family: '"Sacramento", cursive', cssVar: '--font-sacramento' },
  {
    id: 'mrs-saint-delafield',
    label: 'Mrs Saint Delafield',
    family: '"Mrs Saint Delafield", cursive',
    cssVar: '--font-mrs-saint-delafield',
  },
  {
    id: 'homemade-apple',
    label: 'Homemade Apple',
    family: '"Homemade Apple", cursive',
    cssVar: '--font-homemade-apple',
  },
];

const MAX_SIGNATURE_DIM = 1400;

function traceStroke(ctx: CanvasRenderingContext2D, points: { x: number; y: number }[], lineWidth: number, color: string) {
  if (points.length === 0) return;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(points[0].x, points[0].y, lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 2) {
    ctx.lineTo(points[1].x, points[1].y);
  } else {
    for (let i = 1; i < points.length - 1; i += 1) {
      const midX = (points[i].x + points[i + 1].x) / 2;
      const midY = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
  }
  ctx.stroke();
}

/** Render drawn strokes to a transparent, cropped signature canvas. */
export function renderDrawSignature(strokes: DrawStroke[], padAspect: number): HTMLCanvasElement | null {
  if (strokes.length === 0) return null;
  const outW = 1280;
  const outH = Math.max(160, Math.round(outW / clamp(padAspect, 0.4, 6)));
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  for (const stroke of strokes) {
    const pts = stroke.points.map((p) => ({ x: p.x * outW, y: p.y * outH }));
    traceStroke(ctx, pts, Math.max(1.5, stroke.widthNorm * outW), stroke.color);
  }
  return cropTransparent(canvas, 0.05, 10);
}

export function renderDrawPreview(
  ctx: CanvasRenderingContext2D,
  strokes: DrawStroke[],
  width: number,
  height: number,
  cssWidth: number,
) {
  ctx.clearRect(0, 0, width, height);
  for (const stroke of strokes) {
    const pts = stroke.points.map((p) => ({ x: p.x * width, y: p.y * height }));
    // A stroke's normalized width is relative to the pad's CSS width.
    const lw = Math.max(1.2, stroke.widthNorm * cssWidth);
    traceStroke(ctx, pts, lw, stroke.color);
  }
}

/** Render typed text in a handwriting font to a transparent, cropped canvas. */
export async function renderTypedSignature(
  name: string,
  family: string,
  color: string,
): Promise<HTMLCanvasElement | null> {
  const text = name.replace(/\s+/g, ' ').trim();
  if (!text) return null;
  try {
    await document.fonts.load(`200px ${family}`, text);
  } catch {
    /* fall back to whatever is available */
  }
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) return null;
  const base = 200;
  mctx.font = `${base}px ${family}`;
  const m0 = mctx.measureText(text);
  const glyphW0 = Math.max(m0.width, m0.actualBoundingBoxLeft + m0.actualBoundingBoxRight) || base;
  const glyphH0 =
    (m0.actualBoundingBoxAscent || base * 0.75) + (m0.actualBoundingBoxDescent || base * 0.25);
  const targetW = 1120;
  const targetH = 360;
  // Upscale short names a little, and scale long names down to fit.
  const scale = clamp(Math.min(targetW / glyphW0, targetH / glyphH0), 0.2, 1.6);
  const fontSize = base * scale;
  mctx.font = `${fontSize}px ${family}`;
  const m = mctx.measureText(text);
  const ascent = m.actualBoundingBoxAscent || fontSize * 0.75;
  const descent = m.actualBoundingBoxDescent || fontSize * 0.25;
  const left = Math.max(0, m.actualBoundingBoxLeft);
  const right = m.actualBoundingBoxRight;
  const glyphW = Math.max(m.width, left + right);
  const glyphH = ascent + descent;
  const pad = Math.max(16, Math.round(fontSize * 0.1));
  const width = Math.min(MAX_SIGNATURE_DIM, Math.ceil(glyphW + pad * 2));
  const height = Math.ceil(glyphH + pad * 2);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.font = `${fontSize}px ${family}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  // Align the left edge of the glyph bounds and the top of the ascender at the padding.
  const drawX = pad + m.actualBoundingBoxLeft;
  const drawY = pad + ascent;
  ctx.fillText(text, drawX, drawY);
  return cropTransparent(canvas, 0.04, 10);
}

export interface PhotoProcessOptions {
  /** 0-100 sensitivity. Higher catches fainter ink and more shadows. */
  sensitivity: number;
  inkMode: 'color' | 'original';
  inkColor: string;
  maxDim?: number;
}

export interface PhotoProcessResult {
  canvas: HTMLCanvasElement | null;
  inkPixels: number;
}

/** Remove the paper background from a photographed signature. */
export function processPhoto(
  source: CanvasImageSource & { width?: number; height?: number },
  sourceWidth: number,
  sourceHeight: number,
  options: PhotoProcessOptions,
): PhotoProcessResult {
  const maxDim = options.maxDim ?? 1400;
  const scale = Math.min(1, maxDim / Math.max(sourceWidth, sourceHeight));
  const workW = Math.max(1, Math.round(sourceWidth * scale));
  const workH = Math.max(1, Math.round(sourceHeight * scale));
  const work = document.createElement('canvas');
  work.width = workW;
  work.height = workH;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  if (!wctx) return { canvas: null, inkPixels: 0 };
  wctx.fillStyle = '#ffffff';
  wctx.fillRect(0, 0, workW, workH);
  wctx.drawImage(source, 0, 0, workW, workH);
  let image: ImageData;
  try {
    image = wctx.getImageData(0, 0, workW, workH);
  } catch {
    return { canvas: null, inkPixels: 0 };
  }
  const data = image.data;
  const [ir, ig, ib] = hexToRgb(options.inkColor);
  // Map sensitivity 0..100 to a luminance cutoff from 100 (strict) to 232 (lenient).
  const cutoff = 100 + (clamp(options.sensitivity, 0, 100) / 100) * 132;
  const softness = 36;
  let inkPixels = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum >= cutoff) {
      data[i + 3] = 0;
      continue;
    }
    let alpha = (cutoff - lum) / softness;
    alpha = alpha > 1 ? 1 : alpha < 0 ? 0 : alpha;
    // Anything very close to the cutoff is paper noise, not ink.
    if (alpha < 0.08) {
      data[i + 3] = 0;
      continue;
    }
    data[i + 3] = Math.round(alpha * 255);
    if (options.inkMode === 'color') {
      data[i] = ir;
      data[i + 1] = ig;
      data[i + 2] = ib;
    }
    if (alpha > 0.35) inkPixels += 1;
  }
  wctx.putImageData(image, 0, 0);
  if (inkPixels < 12) return { canvas: null, inkPixels };
  return { canvas: cropTransparent(work, 0.06, 12), inkPixels };
}

export async function canvasToSignatureResult(
  canvas: HTMLCanvasElement | null,
  source?: string,
): Promise<SignatureResult | null> {
  if (!canvas) return null;
  const dataUrl = canvas.toDataURL('image/png');
  return { dataUrl, width: canvas.width, height: canvas.height, source };
}
