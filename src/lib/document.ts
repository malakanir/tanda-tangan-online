import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import { dataUrlToBlob, downloadBlob, loadImage } from './canvas';

export type DocumentErrorCode = 'password' | 'read' | 'unsupported';

export class DocumentLoadError extends Error {
  code: DocumentErrorCode;
  constructor(code: DocumentErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'DocumentLoadError';
    this.code = code;
  }
}

export interface LoadedPage {
  index: number;
  /** Width/height at scale 1 (points) for PDF pages, or natural pixels for images. */
  width: number;
  height: number;
  pdfPage?: PDFPageProxy;
}

export interface LoadedDocument {
  kind: 'pdf' | 'image';
  name: string;
  size: number;
  pages: LoadedPage[];
  pdfDoc?: PDFDocumentProxy;
  /** Untouched original PDF bytes, kept so signing can edit the real document. */
  sourceBytes?: Uint8Array;
  /** True when the PDF's owner password restricts copying or editing. */
  restricted?: boolean;
  imageBitmap?: ImageBitmap;
  destroy: () => void;
}

export interface PlacementForExport {
  id: string;
  kind: 'image' | 'text';
  x: number;
  y: number;
  w: number;
  h: number;
  dataUrl?: string;
  text?: string;
  /** Font size as a fraction of the page width. */
  fontSizeW?: number;
  /** Clockwise rotation in degrees around the placement's center. */
  rotation?: number;
}

export type ExportFormat = 'pdf' | 'png' | 'jpeg';

const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;

async function getPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(
      ([lib, worker]) => {
        lib.GlobalWorkerOptions.workerSrc = worker.default;
        return lib;
      },
    );
  }
  return pdfjsPromise;
}

export function isSupportedFile(file: File): boolean {
  const type = (file.type || '').toLowerCase();
  return (
    type === 'application/pdf' ||
    type.startsWith('image/') ||
    /\.pdf$/i.test(file.name) ||
    IMAGE_EXTENSIONS.test(file.name)
  );
}

export async function loadDocument(file: File): Promise<LoadedDocument> {
  const type = (file.type || '').toLowerCase();
  const looksPdf = type === 'application/pdf' || /\.pdf$/i.test(file.name);
  const looksImage =
    type === 'image/jpeg' || type === 'image/png' || type === 'image/webp' || IMAGE_EXTENSIONS.test(file.name);
  if (!looksPdf && !looksImage) throw new DocumentLoadError('unsupported');
  if (looksPdf) return loadPdf(file);
  return loadImageDocument(file);
}

async function loadPdf(file: File): Promise<LoadedDocument> {
  const pdfjs = await getPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  // pdf.js may transfer its input buffer to the worker, so keep a separate copy
  // for pdf-lib. It is only used when the document can be edited directly.
  const sourceBytes = data.slice();
  let pdfDoc: PDFDocumentProxy;
  const loadingTask = pdfjs.getDocument({
    data,
    cMapUrl: `${import.meta.env.BASE_URL}pdfjs/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${import.meta.env.BASE_URL}pdfjs/standard_fonts/`,
    wasmUrl: `${import.meta.env.BASE_URL}pdfjs/wasm/`,
    iccUrl: `${import.meta.env.BASE_URL}pdfjs/iccs/`,
  });
  try {
    pdfDoc = await loadingTask.promise;
  } catch (error) {
    void loadingTask.destroy().catch(() => undefined);
    const name = (error as { name?: string })?.name ?? '';
    if (name === 'PasswordException') throw new DocumentLoadError('password');
    throw new DocumentLoadError('read', (error as Error)?.message);
  }
  const pages: LoadedPage[] = [];
  try {
    for (let i = 1; i <= pdfDoc.numPages; i += 1) {
      const pdfPage = await pdfDoc.getPage(i);
      const viewport = pdfPage.getViewport({ scale: 1 });
      pages.push({ index: i - 1, width: viewport.width, height: viewport.height, pdfPage });
    }
  } catch {
    await loadingTask.destroy().catch(() => undefined);
    throw new DocumentLoadError('read');
  }
  let restricted = false;
  try {
    const permissions = await pdfDoc.getPermissions();
    // PDF permission flags: bit 4 (value 8) = modify, bit 5 (value 16) = copy.
    if (permissions) restricted = !(permissions.has(8) && permissions.has(16));
  } catch {
    /* ignore */
  }
  return {
    kind: 'pdf',
    name: file.name,
    size: file.size,
    pages,
    pdfDoc,
    sourceBytes: restricted ? undefined : sourceBytes,
    restricted,
    destroy: () => {
      void loadingTask.destroy().catch(() => undefined);
    },
  };
}

async function loadImageDocument(file: File): Promise<LoadedDocument> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new DocumentLoadError('read');
  }
  if (!bitmap.width || !bitmap.height) {
    bitmap.close();
    throw new DocumentLoadError('read');
  }
  return {
    kind: 'image',
    name: file.name,
    size: file.size,
    pages: [{ index: 0, width: bitmap.width, height: bitmap.height }],
    imageBitmap: bitmap,
    destroy: () => bitmap.close(),
  };
}

function fillWhite(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/** Render a page's base content (no placements) at the requested pixel dimensions. */
export async function renderPageBase(
  doc: LoadedDocument,
  page: LoadedPage,
  targetWidthPx: number,
  targetHeightPx: number,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(targetWidthPx));
  canvas.height = Math.max(1, Math.round(targetHeightPx));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  fillWhite(ctx, canvas.width, canvas.height);
  if (doc.kind === 'pdf' && page.pdfPage) {
    const scale = canvas.width / page.width;
    const viewport = page.pdfPage.getViewport({ scale });
    canvas.height = Math.max(1, Math.round(viewport.height));
    const renderTask = page.pdfPage.render({
      canvas,
      canvasContext: ctx,
      viewport,
      background: '#ffffff',
    });
    await renderTask.promise;
    return canvas;
  }
  if (doc.imageBitmap) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(doc.imageBitmap, 0, 0, canvas.width, canvas.height);
    return canvas;
  }
  throw new Error('Page has no renderable content');
}

/** PDF page width/height in points for export. Images are fitted to an A4-like page. */
export function pagePoints(doc: LoadedDocument, page: LoadedPage): { width: number; height: number } {
  if (doc.kind === 'pdf') return { width: page.width, height: page.height };
  const aspect = page.width / page.height;
  if (aspect >= 1) return { width: 841.89, height: 841.89 / aspect };
  return { width: 595.28, height: 595.28 / aspect };
}

export function exportPixelSize(doc: LoadedDocument, page: LoadedPage): { width: number; height: number } {
  const points = pagePoints(doc, page);
  if (doc.kind === 'image') {
    const maxDim = 2400;
    const scale = Math.min(1, maxDim / Math.max(page.width, page.height));
    return { width: Math.max(1, Math.round(page.width * scale)), height: Math.max(1, Math.round(page.height * scale)) };
  }
  const maxDim = 2600;
  const scale = Math.max(0.5, Math.min(2, maxDim / Math.max(points.width, points.height)));
  return {
    width: Math.max(1, Math.round(points.width * scale)),
    height: Math.max(1, Math.round(points.height * scale)),
  };
}

async function drawPlacements(
  ctx: CanvasRenderingContext2D,
  placements: PlacementForExport[],
  width: number,
  height: number,
  imageCache: Map<string, HTMLImageElement>,
) {
  for (const placement of placements) {
    if (placement.kind === 'image' && placement.dataUrl) {
      let img = imageCache.get(placement.dataUrl);
      if (!img) {
        img = await loadImage(placement.dataUrl);
        imageCache.set(placement.dataUrl, img);
      }
      const w = placement.w * width;
      const h = placement.h * height;
      ctx.save();
      ctx.translate(placement.x * width + w / 2, placement.y * height + h / 2);
      ctx.rotate(((placement.rotation ?? 0) * Math.PI) / 180);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
    } else if (placement.kind === 'text') {
      const fontSize = Math.max(6, (placement.fontSizeW ?? 0.026) * width);
      const w = placement.w * width;
      const h = placement.h * height;
      ctx.save();
      ctx.translate(placement.x * width + w / 2, placement.y * height + h / 2);
      ctx.rotate(((placement.rotation ?? 0) * Math.PI) / 180);
      ctx.font = `500 ${fontSize}px Inter, system-ui, -apple-system, "Segoe UI", sans-serif`;
      ctx.fillStyle = '#0a0a0a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(placement.text ?? '', 0, 0);
      ctx.restore();
    }
  }
}

/** Render a page with placements flattened onto it. */
export async function renderFlattenedPage(
  doc: LoadedDocument,
  page: LoadedPage,
  placements: PlacementForExport[],
  imageCache: Map<string, HTMLImageElement>,
): Promise<HTMLCanvasElement> {
  const px = exportPixelSize(doc, page);
  const canvas = await renderPageBase(doc, page, px.width, px.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  try {
    await document.fonts.ready;
  } catch {
    /* ignore */
  }
  await drawPlacements(ctx, placements, canvas.width, canvas.height, imageCache);
  return canvas;
}

export interface ExportResult {
  blob: Blob;
  filename: string;
  pages: number;
  format: ExportFormat;
}

function baseName(filename: string): string {
  return filename.replace(/\.[^.]+$/, '') || 'dokumen';
}

function canvasToBytes(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error('Canvas could not be exported'));
          return;
        }
        resolve(new Uint8Array(await blob.arrayBuffer()));
      },
      type,
      quality,
    );
  });
}

/**
 * Sign a PDF by editing the original file: pages keep their vector text and
 * images, and only the placed signatures and text are added on top.
 * Returns null when the document cannot be edited safely (for example rotated
 * pages or an unsupported structure), so the caller can fall back to
 * flattening the pages into an image-based PDF.
 */
async function exportEditedPdf(
  doc: LoadedDocument,
  placementsByPage: Map<number, PlacementForExport[]>,
  suffix: string,
  onProgress?: (done: number, total: number) => void,
): Promise<ExportResult | null> {
  if (!doc.sourceBytes || doc.kind !== 'pdf') return null;
  if (doc.pages.some((p) => (p.pdfPage?.rotate ?? 0) % 360 !== 0)) return null;
  try {
    const { PDFDocument, StandardFonts, degrees, rgb } = await import('pdf-lib');
    const pdf = await PDFDocument.load(doc.sourceBytes, { ignoreEncryption: true });
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const embedded = new Map<string, Awaited<ReturnType<typeof pdf.embedPng>>>();
    const total = doc.pages.length;
    for (let i = 0; i < total; i += 1) {
      const page = pdf.getPage(i);
      const pageW = page.getWidth();
      const pageH = page.getHeight();
      for (const p of placementsByPage.get(i) ?? []) {
        const w = p.w * pageW;
        const h = p.h * pageH;
        const cx = p.x * pageW + w / 2;
        const cy = pageH - (p.y * pageH + h / 2);
        const rad = (-(p.rotation ?? 0) * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        if (p.kind === 'image' && p.dataUrl) {
          let img = embedded.get(p.dataUrl);
          if (!img) {
            const bytes = new Uint8Array(await dataUrlToBlob(p.dataUrl).arrayBuffer());
            img = await pdf.embedPng(bytes);
            embedded.set(p.dataUrl, img);
          }
          // pdf-lib rotates around the drawing origin, so shift the origin to
          // keep the image centred on the placement's centre point.
          const x = cx - (w / 2) * cos + (h / 2) * sin;
          const y = cy - (w / 2) * sin - (h / 2) * cos;
          page.drawImage(img, { x, y, width: w, height: h, rotate: degrees(-(p.rotation ?? 0)) });
        } else if (p.kind === 'text') {
          const size = Math.max(6, (p.fontSizeW ?? 0.026) * pageW);
          const text = p.text ?? '';
          const tw = font.widthOfTextAtSize(text, size);
          const base = size * 0.35;
          const x = cx - (tw / 2) * cos + base * sin;
          const y = cy - (tw / 2) * sin - base * cos;
          page.drawText(text, {
            x,
            y,
            size,
            font,
            color: rgb(0.04, 0.04, 0.04),
            rotate: degrees(-(p.rotation ?? 0)),
          });
        }
      }
      onProgress?.(i + 1, total);
    }
    const bytes = await pdf.save();
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    return {
      blob: new Blob([copy.buffer], { type: 'application/pdf' }),
      filename: `${baseName(doc.name)}-${suffix}.pdf`,
      pages: total,
      format: 'pdf',
    };
  } catch {
    return null;
  }
}

export async function exportDocument(
  doc: LoadedDocument,
  placementsByPage: Map<number, PlacementForExport[]>,
  format: ExportFormat,
  suffix: string,
  onProgress?: (done: number, total: number) => void,
): Promise<ExportResult> {
  const total = doc.pages.length;
  const base = baseName(doc.name);
  const imageCache = new Map<string, HTMLImageElement>();
  if (format === 'pdf') {
    const edited = await exportEditedPdf(doc, placementsByPage, suffix, onProgress);
    if (edited) return edited;
    const { PDFDocument } = await import('pdf-lib');
    const pdf = await PDFDocument.create();
    pdf.setCreator('Tanda Tangan Online');
    pdf.setProducer('Tanda Tangan Online');
    pdf.setTitle(base);
    for (let i = 0; i < total; i += 1) {
      const page = doc.pages[i];
      const canvas = await renderFlattenedPage(doc, page, placementsByPage.get(page.index) ?? [], imageCache);
      const jpegBytes = await canvasToBytes(canvas, 'image/jpeg', 0.93);
      const embedded = await pdf.embedJpg(jpegBytes);
      const points = pagePoints(doc, page);
      const pdfPage = pdf.addPage([points.width, points.height]);
      pdfPage.drawImage(embedded, { x: 0, y: 0, width: points.width, height: points.height });
      canvas.width = 0;
      canvas.height = 0;
      onProgress?.(i + 1, total);
    }
    const bytes = await pdf.save();
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    return {
      blob: new Blob([copy.buffer], { type: 'application/pdf' }),
      filename: `${base}-${suffix}.pdf`,
      pages: total,
      format,
    };
  }

  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const ext = format === 'jpeg' ? 'jpg' : 'png';
  const pageBlobs: Blob[] = [];
  const pageCanvases: HTMLCanvasElement[] = [];
  for (let i = 0; i < total; i += 1) {
    const page = doc.pages[i];
    const canvas = await renderFlattenedPage(doc, page, placementsByPage.get(page.index) ?? [], imageCache);
    pageCanvases.push(canvas);
  }
  for (let i = 0; i < total; i += 1) {
    const blob = await new Promise<Blob>((resolve, reject) => {
      pageCanvases[i].toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Canvas could not be exported'))),
        mime,
        format === 'jpeg' ? 0.92 : undefined,
      );
    });
    pageBlobs.push(blob);
    pageCanvases[i].width = 0;
    pageCanvases[i].height = 0;
    onProgress?.(i + 1, total);
  }
  if (total === 1) {
    return { blob: pageBlobs[0], filename: `${base}-${suffix}.${ext}`, pages: 1, format };
  }
  const { zipSync } = await import('fflate');
  const entries: Record<string, Uint8Array> = {};
  for (let i = 0; i < total; i += 1) {
    entries[`${base}-${i + 1}.${ext}`] = new Uint8Array(await pageBlobs[i].arrayBuffer());
  }
  const zipped = zipSync(entries, { level: 0 });
  const copy = new Uint8Array(zipped.length);
  copy.set(zipped);
  return {
    blob: new Blob([copy.buffer], { type: 'application/zip' }),
    filename: `${base}-${suffix}.zip`,
    pages: total,
    format,
  };
}

export { dataUrlToBlob, downloadBlob };
