import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Download,
  FileText,
  LoaderCircle,
  RotateCw,
  Trash2,
  Type,
  UserRound,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Locale, Strings } from '../i18n';
import { clamp } from '../lib/canvas';
import {
  DocumentLoadError,
  downloadBlob,
  exportDocument,
  loadDocument,
  renderPageBase,
  type ExportFormat,
  type LoadedDocument,
  type LoadedPage,
  type PlacementForExport,
} from '../lib/document';
import type { SignatureResult } from '../lib/signature';

type ToastTone = 'success' | 'error';

interface Placement extends PlacementForExport {
  page: number;
  rotation: number;
}

interface DocumentSignerProps {
  t: Strings;
  locale: Locale;
  file: File;
  asset: SignatureResult | null;
  name: string;
  onReplaceFile: () => void;
  onClose: () => void;
  onToast: (tone: ToastTone, message: string) => void;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready' };

const MIN_SIZE = 0.02;

function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

let measureCtx: CanvasRenderingContext2D | null = null;

function textWidthFrac(text: string, fontSizeW: number): number {
  if (!measureCtx) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    measureCtx = canvas.getContext('2d');
  }
  if (measureCtx) {
    const base = 100;
    measureCtx.font = `500 ${base}px Inter, system-ui, -apple-system, "Segoe UI", sans-serif`;
    const width = measureCtx.measureText(text || ' ').width;
    return clamp((width / base) * fontSizeW * 1.04, 0.012, 1);
  }
  return clamp((text || ' ').length * fontSizeW * 0.56, 0.012, 1);
}

function pageAspectOf(doc: LoadedDocument, page: number): number {
  const p = doc.pages[page];
  return p && p.height > 0 ? p.width / p.height : 1 / Math.SQRT2;
}

function makeImagePlacement(doc: LoadedDocument, page: number, asset: SignatureResult, centerY: number): Placement {
  const aspect = pageAspectOf(doc, page);
  const imgAspect = asset.width > 0 && asset.height > 0 ? asset.width / asset.height : 3;
  const w = 0.3;
  const h = clamp((w * aspect) / imgAspect, 0.02, 1);
  return {
    id: newId(),
    page,
    kind: 'image',
    x: clamp(0.5 - w / 2, 0, 1 - w),
    y: clamp(centerY - h / 2, 0, 1 - h),
    w,
    h,
    rotation: 0,
    dataUrl: asset.dataUrl,
  };
}

function makeTextPlacement(
  doc: LoadedDocument,
  page: number,
  text: string,
  fontSizeW: number,
  anchor: Placement | null,
): Placement {
  const aspect = pageAspectOf(doc, page);
  const h = clamp(fontSizeW * 1.45 * aspect, 0.008, 1);
  const w = textWidthFrac(text, fontSizeW);
  let x = clamp(0.5 - w / 2, 0, 1 - w);
  let y = clamp(0.78 - h / 2, 0, 1 - h);
  if (anchor && anchor.page === page) {
    y = clamp(anchor.y + anchor.h + h * 0.35, 0, 1 - h);
    x = clamp(anchor.x + anchor.w / 2 - w / 2, 0, 1 - w);
  }
  return {
    id: newId(),
    page,
    kind: 'text',
    x,
    y,
    w,
    h,
    rotation: 0,
    text,
    fontSizeW,
  };
}

/* ------------------------------------------------------------------ */
/* One rendered page with overlays                                     */
/* ------------------------------------------------------------------ */

function DocPage({
  doc,
  page,
  index,
  placements,
  selectedId,
  onSelect,
  onChange,
  onRemove,
  onEveryPage,
  onRequestEditText,
  onEditText,
  t,
}: {
  doc: LoadedDocument;
  page: LoadedPage;
  index: number;
  placements: Placement[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (id: string, patch: Partial<Placement>) => void;
  onRemove: (id: string) => void;
  onEveryPage: (id: string) => void;
  onRequestEditText: (id: string) => void;
  onEditText: (id: string, text: string) => void;
  t: Strings;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(index === 0);
  const [rendered, setRendered] = useState(false);
  const lastRender = useRef(0);

  const aspect = page.width / page.height;

  // Lazily start rendering pages as they approach the viewport.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '900px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setWidth(w);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near || width === 0) return;
    if (rendered && Math.abs(width - lastRender.current) < 12) return;
    let cancelled = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const timer = window.setTimeout(() => {
      const pxW = Math.round(width * dpr);
      const pxH = Math.max(1, Math.round((width / Math.max(0.0001, aspect)) * dpr));
      renderPageBase(doc, page, pxW, pxH)
        .then((base) => {
          if (cancelled) {
            base.width = 0;
            base.height = 0;
            return;
          }
          const host = hostRef.current;
          if (!host) return;
          base.className = 'doc-page-canvas';
          host.replaceChildren(base);
          lastRender.current = width;
          setRendered(true);
        })
        .catch(() => {
          /* keep the placeholder */
        });
    }, rendered ? 140 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [near, width, doc, page, aspect, rendered]);

  useEffect(
    () => () => {
      hostRef.current?.replaceChildren();
    },
    [],
  );

  const style = { aspectRatio: `${page.width} / ${page.height}`, '--page-w': `${width}px` } as CSSProperties;

  return (
    <div
      ref={wrapRef}
      className="doc-page"
      data-page={index}
      style={style}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget || (event.target as HTMLElement).classList.contains('doc-overlay')) {
          onSelect(null);
        }
      }}
    >
      <div ref={hostRef} className="doc-page-host" aria-hidden="true" />
      {!rendered && (
        <div className="doc-page-skeleton" aria-hidden="true">
          <LoaderCircle size={22} className="spin" />
        </div>
      )}
      <div className="doc-overlay">
        {placements
          .filter((p) => p.page === index)
          .map((p) => (
            <PlacementBox
              key={p.id}
              placement={p}
              selected={selectedId === p.id}
              pageWidth={width}
              onSelect={onSelect}
              onChange={onChange}
              onRemove={onRemove}
              onEveryPage={onEveryPage}
              onRequestEditText={onRequestEditText}
              onEditText={onEditText}
              canEveryPage={doc.pages.length > 1}
              t={t}
            />
          ))}
      </div>
    </div>
  );
}

function PlacementBox({
  placement: p,
  selected,
  pageWidth,
  onSelect,
  onChange,
  onRemove,
  onEveryPage,
  onRequestEditText,
  onEditText,
  canEveryPage,
  t,
}: {
  placement: Placement;
  selected: boolean;
  pageWidth: number;
  onSelect: (id: string | null) => void;
  onChange: (id: string, patch: Partial<Placement>) => void;
  onRemove: (id: string) => void;
  onEveryPage: (id: string) => void;
  onRequestEditText: (id: string) => void;
  onEditText: (id: string, text: string) => void;
  canEveryPage: boolean;
  t: Strings;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    pageW: number;
    pageH: number;
  } | null>(null);
  const resizeRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    originW: number;
    originH: number;
    originFont: number;
    pageW: number;
    pageH: number;
  } | null>(null);
  const rotateRef = useRef<{
    pointerId: number;
    cx: number;
    cy: number;
    startAngle: number;
    originRotation: number;
  } | null>(null);

  const pageRect = () => boxRef.current?.closest('.doc-page')?.getBoundingClientRect() ?? null;

  const onBoxPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('[data-handle]')) return;
    event.stopPropagation();
    event.preventDefault();
    onSelect(p.id);
    boxRef.current?.focus({ preventScroll: true });
    const rect = pageRect();
    if (!rect) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: p.x,
      originY: p.y,
      pageW: rect.width,
      pageH: rect.height,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onBoxPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = (event.clientX - drag.startX) / Math.max(1, drag.pageW);
    const dy = (event.clientY - drag.startY) / Math.max(1, drag.pageH);
    onChange(p.id, {
      x: clamp(drag.originX + dx, 0, 1 - p.w),
      y: clamp(drag.originY + dy, 0, 1 - p.h),
    });
  };

  const endBoxDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onResizeDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.preventDefault();
    onSelect(p.id);
    const rect = pageRect();
    if (!rect) return;
    resizeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: p.x,
      originY: p.y,
      originW: p.w,
      originH: p.h,
      originFont: p.fontSizeW ?? 0.026,
      pageW: rect.width,
      pageH: rect.height,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onResizeMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const r = resizeRef.current;
    if (!r || r.pointerId !== event.pointerId) return;
    const dx = (event.clientX - r.startX) / Math.max(1, r.pageW);
    const dy = (event.clientY - r.startY) / Math.max(1, r.pageH);
    if (p.kind === 'image') {
      const ratio = r.originH / Math.max(0.0001, r.originW);
      const minW = Math.max(MIN_SIZE, MIN_SIZE / Math.max(0.0001, ratio));
      const maxW = Math.min(1 - r.originX, (1 - r.originY) / Math.max(0.0001, ratio));
      const w = clamp(Math.max(r.originW + dx, r.originW + dy * ratio), minW, Math.max(minW, maxW));
      onChange(p.id, { w, h: w * ratio });
    } else {
      const scale = clamp((r.originH + dy) / Math.max(0.0001, r.originH), 0.3, 6);
      const h = clamp(r.originH * scale, 0.006, 1 - r.originY);
      const w = clamp(r.originW * scale, MIN_SIZE, 1 - r.originX);
      onChange(p.id, { w, h, fontSizeW: clamp(r.originFont * scale, 0.006, 0.4) });
    }
  };

  const endResize = (event: React.PointerEvent<HTMLDivElement>) => {
    if (resizeRef.current?.pointerId !== event.pointerId) return;
    resizeRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onRotateDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.preventDefault();
    onSelect(p.id);
    const rect = pageRect();
    if (!rect) return;
    const cx = rect.left + (p.x + p.w / 2) * rect.width;
    const cy = rect.top + (p.y + p.h / 2) * rect.height;
    rotateRef.current = {
      pointerId: event.pointerId,
      cx,
      cy,
      startAngle: (Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI,
      originRotation: p.rotation ?? 0,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onRotateMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const r = rotateRef.current;
    if (!r || r.pointerId !== event.pointerId) return;
    const angle = (Math.atan2(event.clientY - r.cy, event.clientX - r.cx) * 180) / Math.PI;
    let next = r.originRotation + (angle - r.startAngle);
    next = ((((next + 180) % 360) + 360) % 360) - 180;
    if (event.shiftKey) next = Math.round(next / 15) * 15;
    onChange(p.id, { rotation: Math.round(next * 10) / 10 });
  };

  const endRotate = (event: React.PointerEvent<HTMLDivElement>) => {
    if (rotateRef.current?.pointerId !== event.pointerId) return;
    rotateRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const key = event.key;
    const big = event.shiftKey;
    const step = big ? 0.02 : 0.005;
    const setPos = (x: number, y: number) => onChange(p.id, { x: clamp(x, 0, 1 - p.w), y: clamp(y, 0, 1 - p.h) });
    const scale = (factor: number) => {
      const w = clamp(p.w * factor, MIN_SIZE, Math.min(1, 1 - p.x));
      const h = clamp(p.h * factor, 0.006, 1 - p.y);
      if (p.kind === 'text') {
        onChange(p.id, { w, h, fontSizeW: clamp((p.fontSizeW ?? 0.026) * factor, 0.006, 0.4) });
      } else {
        onChange(p.id, { w, h });
      }
    };
    switch (key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        onSelect(p.id);
        break;
      case 'Escape':
        event.preventDefault();
        onSelect(null);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        setPos(p.x - step, p.y);
        break;
      case 'ArrowRight':
        event.preventDefault();
        setPos(p.x + step, p.y);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setPos(p.x, p.y - step);
        break;
      case 'ArrowDown':
        event.preventDefault();
        setPos(p.x, p.y + step);
        break;
      case '+':
      case '=':
        event.preventDefault();
        scale(1.06);
        break;
      case '-':
      case '_':
        event.preventDefault();
        scale(1 / 1.06);
        break;
      case 'Delete':
      case 'Backspace':
        event.preventDefault();
        onRemove(p.id);
        break;
      case 'r':
      case 'R':
        if (!event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          onChange(p.id, { rotation: ((p.rotation ?? 0) + 15 + 180) % 360 - 180 });
        }
        break;
      default:
        return;
    }
    event.stopPropagation();
  };

  const style: CSSProperties = {
    left: `${p.x * 100}%`,
    top: `${p.y * 100}%`,
    width: `${p.w * 100}%`,
    height: `${p.h * 100}%`,
    transform: `rotate(${p.rotation ?? 0}deg)`,
  };

  return (
    <div
      ref={boxRef}
      className={`placement placement-${p.kind}${selected ? ' is-selected' : ''}`}
      style={style}
      data-placement={p.id}
      data-handle={undefined}
      role="group"
      tabIndex={0}
      aria-label={`${t.placementLabel(p.kind, p.page + 1)}. ${t.placementRole(p.kind)}`}
      aria-describedby="doc-placement-help"
      onPointerDown={onBoxPointerDown}
      onPointerMove={onBoxPointerMove}
      onPointerUp={endBoxDrag}
      onPointerCancel={endBoxDrag}
      onKeyDown={onKeyDown}
      onDoubleClick={(event) => {
        if (p.kind === 'text') {
          event.stopPropagation();
          onSelect(p.id);
          onRequestEditText(p.id);
        }
      }}
    >
      {p.kind === 'image' && p.dataUrl ? (
        <img className="placement-img" src={p.dataUrl} alt="" draggable={false} />
      ) : (
        <div
          className="placement-text"
          style={{ fontSize: `${(p.fontSizeW ?? 0.026) * Math.max(1, pageWidth)}px` }}
        >
          {p.text}
        </div>
      )}

      {selected && (
        <>
          <button
            type="button"
            className="placement-delete"
            data-handle="delete"
            aria-label={t.deletePlacement}
            title={t.deletePlacement}
            tabIndex={-1}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onRemove(p.id);
            }}
          >
            <X size={12} aria-hidden="true" />
          </button>
          <div
            className="placement-rotate"
            data-handle="rotate"
            aria-hidden="true"
            onPointerDown={onRotateDown}
            onPointerMove={onRotateMove}
            onPointerUp={endRotate}
            onPointerCancel={endRotate}
          >
            <RotateCw size={11} />
          </div>
          <div
            className="placement-resize"
            data-handle="resize"
            aria-hidden="true"
            onPointerDown={onResizeDown}
            onPointerMove={onResizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
          />
          {p.kind === 'text' && (
            <button
              type="button"
              className="placement-edit"
              data-handle="edit"
              aria-label={t.editText}
              title={t.editText}
              tabIndex={-1}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(p.id);
                onRequestEditText(p.id);
              }}
            >
              <Type size={11} aria-hidden="true" />
            </button>
          )}
          {canEveryPage && (
            <button
              type="button"
              className="placement-every"
              data-handle="every"
              tabIndex={-1}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onEveryPage(p.id);
              }}
            >
              {t.everyPageShort}
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

export function DocumentSigner({
  t,
  locale,
  file,
  asset,
  name,
  onReplaceFile,
  onClose,
  onToast,
}: DocumentSignerProps) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [doc, setDoc] = useState<LoadedDocument | null>(null);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [currentPage, setCurrentPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [announce, setAnnounce] = useState('');
  const docRef = useRef<LoadedDocument | null>(null);
  const autoPlacedRef = useRef(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  // Load and dispose the document.
  useEffect(() => {
    let cancelled = false;
    autoPlacedRef.current = false;
    setState({ status: 'loading' });
    setDoc(null);
    setPlacements([]);
    setSelectedId(null);
    setZoom(1);
    setCurrentPage(0);
    setBusy(false);
    setProgress(null);
    setMenuOpen(false);
    setAnnounce('');
    loadDocument(file)
      .then((loaded) => {
        if (cancelled) {
          loaded.destroy();
          return;
        }
        docRef.current = loaded;
        setDoc(loaded);
        setState({ status: 'ready' });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const code = error instanceof DocumentLoadError ? error.code : 'read';
        const message =
          code === 'password' ? t.passwordError : code === 'unsupported' ? t.unsupportedError : t.readError;
        setState({ status: 'error', message });
      });
    return () => {
      cancelled = true;
      if (docRef.current) {
        docRef.current.destroy();
        docRef.current = null;
      }
    };
  }, [file, t]);

  const totalPages = doc?.pages.length ?? 0;
  const selected = useMemo(() => placements.find((p) => p.id === selectedId) ?? null, [placements, selectedId]);

  // Auto-place the signature on single-page documents.
  useEffect(() => {
    if (state.status !== 'ready' || !doc || autoPlacedRef.current) return;
    if (doc.kind === 'pdf' && doc.pages.length !== 1) return;
    if (!asset) return;
    autoPlacedRef.current = true;
    const placement = makeImagePlacement(doc, 0, asset, 0.74);
    setPlacements([placement]);
    setSelectedId(placement.id);
    setAnnounce(t.announcePlaced('image', 1));
  }, [state, doc, asset, t]);

  // Track the page nearest the middle of the viewport.
  useEffect(() => {
    if (state.status !== 'ready' || !doc) return;
    let raf = 0;
    const compute = () => {
      raf = 0;
      const nodes = Array.from(document.querySelectorAll<HTMLElement>('.doc-page[data-page]'));
      if (nodes.length === 0) return;
      const pivot = window.innerHeight * 0.55;
      let best = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        const dist = rect.top <= pivot && rect.bottom >= pivot ? 0 : Math.min(Math.abs(rect.top - pivot), Math.abs(rect.bottom - pivot));
        if (dist < bestDist) {
          bestDist = dist;
          best = Number(node.dataset.page ?? 0);
        }
      }
      setCurrentPage(best);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [state, doc]);

  // Close the download-format menu on outside clicks / Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const pageForNew = useCallback(() => clamp(currentPage, 0, Math.max(0, totalPages - 1)), [currentPage, totalPages]);

  const addSignature = useCallback(() => {
    if (!doc) return;
    if (!asset) {
      onToast('error', t.makeFirst);
      return;
    }
    const page = pageForNew();
    const placement = makeImagePlacement(doc, page, asset, 0.58);
    setPlacements((prev) => [...prev, placement]);
    setSelectedId(placement.id);
    setAnnounce(t.announcePlaced('image', page + 1));
    window.requestAnimationFrame(() => {
      document.querySelector(`[data-placement="${placement.id}"]`)?.scrollIntoView({ block: 'nearest' });
      (document.querySelector(`[data-placement="${placement.id}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
    });
  }, [doc, asset, pageForNew, onToast, t]);

  const addText = useCallback(
    (text: string) => {
      if (!doc) return;
      const page = pageForNew();
      // Stack new text under whatever placement is selected on this page (a
      // signature or an earlier line of text) so text never covers it.
      const anchor = placements.find((p) => p.id === selectedId && p.page === page) ?? null;
      const placement = makeTextPlacement(doc, page, text, 0.028, anchor);
      setPlacements((prev) => [...prev, placement]);
      setSelectedId(placement.id);
      setAnnounce(t.announcePlaced('text', page + 1));
      window.requestAnimationFrame(() => {
        document.querySelector(`[data-placement="${placement.id}"]`)?.scrollIntoView({ block: 'nearest' });
        (document.querySelector(`[data-placement="${placement.id}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
      });
    },
    [doc, placements, selectedId, pageForNew, t],
  );

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    [locale],
  );

  const addDate = () => addText(formattedDate);
  const addName = () => addText(name.trim() || t.namePlaceholderDoc);

  const removePlacement = useCallback(
    (id: string) => {
      const index = placements.findIndex((p) => p.id === id);
      const next = placements.filter((p) => p.id !== id);
      setPlacements(next);
      if (selectedId === id) setSelectedId(null);
      setAnnounce(t.announceDeleted);
      const neighbour = next[Math.min(index, next.length - 1)];
      if (neighbour) {
        window.requestAnimationFrame(() => {
          (document.querySelector(`[data-placement="${neighbour.id}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
        });
      }
    },
    [placements, selectedId, t],
  );

  const changePlacement = useCallback((id: string, patch: Partial<Placement>) => {
    setPlacements((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const editText = useCallback((id: string, text: string) => {
    setPlacements((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const w = textWidthFrac(text, p.fontSizeW ?? 0.026);
        return { ...p, text, w: Math.min(w, 1 - p.x) };
      }),
    );
  }, []);

  const applyEveryPage = useCallback(
    (id: string) => {
      if (!doc) return;
      const source = placements.find((p) => p.id === id);
      if (!source || doc.pages.length < 2) return;
      const sameContent = (p: Placement) =>
        p.kind === source.kind &&
        (p.kind === 'image' ? p.dataUrl === source.dataUrl : p.text === source.text) &&
        Math.abs(p.x - source.x) < 0.015 &&
        Math.abs(p.y - source.y) < 0.015;
      const copies: Placement[] = [];
      for (let page = 0; page < doc.pages.length; page += 1) {
        if (page === source.page) continue;
        if (placements.some((p) => p.page === page && sameContent(p))) continue;
        copies.push({ ...source, id: newId(), page });
      }
      if (copies.length > 0) setPlacements((prev) => [...prev, ...copies]);
      const count = doc.pages.length;
      setAnnounce(t.placedEverywhere(count));
      onToast('success', t.placedEverywhere(count));
    },
    [doc, placements, onToast, t],
  );

  const requestEditText = useCallback((_id: string) => {
    window.setTimeout(() => {
      textInputRef.current?.focus();
      textInputRef.current?.select();
    }, 0);
  }, []);

  const runExport = async (format: ExportFormat) => {
    if (!doc || busy || placements.length === 0) return;
    setBusy(true);
    setMenuOpen(false);
    setProgress({ done: 0, total: doc.pages.length });
    try {
      const map = new Map<number, PlacementForExport[]>();
      for (const placement of placements) {
        const list = map.get(placement.page);
        if (list) list.push(placement);
        else map.set(placement.page, [placement]);
      }
      const suffix = locale === 'id' ? 'ditandatangani' : 'signed';
      const result = await exportDocument(doc, map, format, suffix, (done, total) => setProgress({ done, total }));
      downloadBlob(result.blob, result.filename);
      onToast('success', t.exported);
    } catch {
      onToast('error', t.exportError);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const canDownload = !!doc && !busy && placements.length > 0 && state.status === 'ready';

  /* ----------------------------- states ----------------------------- */

  if (state.status === 'error') {
    return (
      <section className="doc-editor doc-editor-error" aria-labelledby="doc-error-title">
        <div className="doc-error-card">
          <div className="doc-error-head">
            <span className="empty-icon" aria-hidden="true">
              <FileText size={18} />
            </span>
            <p id="doc-error-title" className="doc-error-name" title={file.name}>
              {file.name}
            </p>
            <p className="alert alert-destructive" role="alert">
              {state.message}
            </p>
          </div>
          <div className="doc-error-actions">
            <button type="button" className="btn btn-primary" onClick={onReplaceFile}>
              {t.tryAnother}
            </button>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              {t.cancel}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const loading = state.status === 'loading' || !doc;

  return (
    <section className="doc-editor" aria-labelledby="doc-title">
      <div className="doc-toolbar">
        <div className="doc-toolbar-inner">
          <div className="doc-bar">
            <button type="button" className="icon-btn" aria-label={t.closeDocument} title={t.closeDocument} onClick={onClose}>
              <X size={18} aria-hidden="true" />
            </button>
            <div className="doc-file">
              <FileText size={16} aria-hidden="true" className="doc-file-icon" />
              <span id="doc-title" className="doc-name" title={file.name}>
                {file.name}
              </span>
              {doc && <span className="doc-pages-count">{t.pageCount(doc.pages.length)}</span>}
            </div>
            <span className="doc-page-indicator" aria-live="off">
              {doc ? t.pageOf(clamp(currentPage + 1, 1, doc.pages.length), doc.pages.length) : ''}
            </span>
            <div className="doc-bar-spacer" />
            {doc && (
              <div className="zoom-group" role="group" aria-label="Zoom">
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  aria-label={t.zoomOut}
                  title={t.zoomOut}
                  disabled={zoom <= 0.5}
                  onClick={() => setZoom((z) => clamp(Math.round((z - 0.1) * 10) / 10, 0.5, 2))}
                >
                  <ZoomOut size={16} aria-hidden="true" />
                </button>
                <span className="zoom-value" aria-hidden="true">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  aria-label={t.zoomIn}
                  title={t.zoomIn}
                  disabled={zoom >= 2}
                  onClick={() => setZoom((z) => clamp(Math.round((z + 0.1) * 10) / 10, 0.5, 2))}
                >
                  <ZoomIn size={16} aria-hidden="true" />
                </button>
              </div>
            )}
            <button type="button" className="btn btn-outline btn-sm doc-replace" onClick={onReplaceFile}>
              {t.replaceFile}
            </button>

            {doc &&
              (doc.kind === 'pdf' ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!canDownload}
                  onClick={() => void runExport('pdf')}
                >
                  {busy ? (
                    <LoaderCircle size={16} className="spin" aria-hidden="true" />
                  ) : (
                    <Download size={16} aria-hidden="true" />
                  )}
                  {busy ? t.exporting : t.downloadPdf}
                </button>
              ) : (
                <div className="menu-wrap" ref={menuRef}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm doc-download-split"
                    disabled={!canDownload}
                    onClick={() => void runExport('pdf')}
                  >
                    {busy ? (
                      <LoaderCircle size={16} className="spin" aria-hidden="true" />
                    ) : (
                      <Download size={16} aria-hidden="true" />
                    )}
                    {busy ? t.exporting : t.download}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm doc-download-caret"
                    aria-label={t.downloadAs}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    disabled={!canDownload}
                    onClick={() => setMenuOpen((v) => !v)}
                  >
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                  {menuOpen && (
                    <div className="menu-popover menu-popover-right" role="menu" aria-label={t.downloadAs}>
                      <span className="menu-heading">{t.downloadAs}</span>
                      {(['pdf', 'jpeg', 'png'] as ExportFormat[]).map((format) => (
                        <button
                          key={format}
                          type="button"
                          role="menuitem"
                          className="menu-item"
                          onClick={() => void runExport(format)}
                        >
                          {t.formats[format]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </div>

          {doc && (
            <>
              <div className="doc-bar doc-bar-secondary">
                <button type="button" className="btn btn-outline btn-sm" onClick={addSignature} disabled={busy}>
                  <Type size={15} aria-hidden="true" className="rotate-90" />
                  {t.addSignature}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => addText(t.textDefault)} disabled={busy}>
                  <Type size={15} aria-hidden="true" />
                  {t.addText}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={addDate} disabled={busy}>
                  <CalendarDays size={15} aria-hidden="true" />
                  {t.addDate}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={addName} disabled={busy}>
                  <UserRound size={15} aria-hidden="true" />
                  {t.addName}
                </button>

                {selected && (
                  <>
                    <span className="doc-bar-divider" aria-hidden="true" />
                    {selected.kind === 'text' && (
                      <div className="text-edit">
                        <label htmlFor="doc-text-input" className="visually-hidden">
                          {t.editText}
                        </label>
                        <input
                          ref={textInputRef}
                          id="doc-text-input"
                          type="text"
                          className="input input-sm"
                          value={selected.text ?? ''}
                          placeholder={t.textPlaceholder}
                          maxLength={160}
                          onChange={(event) => editText(selected.id, event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === 'Escape') {
                              event.preventDefault();
                              (event.currentTarget as HTMLInputElement).blur();
                              (document.querySelector(`[data-placement="${selected.id}"]`) as HTMLElement | null)?.focus({
                                preventScroll: true,
                              });
                            }
                          }}
                        />
                      </div>
                    )}
                    {totalPages > 1 && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => applyEveryPage(selected.id)}
                        disabled={busy}
                      >
                        {t.everyPage}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline btn-sm btn-icon-text"
                      aria-label={`${t.rotate} 90°`}
                      title={`${t.rotate} 90°`}
                      onClick={() => changePlacement(selected.id, { rotation: (((selected.rotation ?? 0) + 90 + 180) % 360) - 180 })}
                    >
                      <RotateCw size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm btn-danger"
                      onClick={() => removePlacement(selected.id)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      {t.deletePlacement}
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedId(null)}>
                      {t.deselect}
                    </button>
                  </>
                )}
                <span className="visually-hidden" role="status" aria-live="polite">
                  {announce}
                </span>
                <p id="doc-placement-help" className="visually-hidden">
                  {t.placementHelp}
                </p>
              </div>

              {doc.restricted && (
                <div className="alert alert-info doc-restricted" role="status">
                  <strong>{t.restrictedTitle}</strong> {t.restrictedBody}
                </div>
              )}
              {!loading && placements.length === 0 && <p className="doc-empty-hint">{t.emptyPlacements}</p>}
            </>
          )}
        </div>
      </div>

      <div className="doc-scroll">
        {loading ? (
          <div className="doc-loading" role="status" aria-live="polite">
            <LoaderCircle size={22} className="spin" aria-hidden="true" />
            <span>{t.opening}</span>
          </div>
        ) : (
          <div className="doc-pages" style={{ width: `${Math.round(zoom * 100)}%` }}>
            {doc.pages.map((page, index) => (
              <DocPage
                key={`${file.name}-${index}`}
                doc={doc}
                page={page}
                index={index}
                placements={placements}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onChange={changePlacement}
                onRemove={removePlacement}
                onEveryPage={applyEveryPage}
                onRequestEditText={requestEditText}
                onEditText={editText}
                t={t}
              />
            ))}
          </div>
        )}
        {busy && (
          <div className="doc-progress" role="status" aria-live="polite">
            <LoaderCircle size={18} className="spin" aria-hidden="true" />
            <span>
              {t.exporting}
              {progress ? ` (${progress.done + 1 > progress.total ? progress.total : progress.done + 1}/${progress.total})` : ''}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
