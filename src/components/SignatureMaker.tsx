import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Copy,
  Download,
  Eraser,
  FileSignature,
  ImagePlus,
  LoaderCircle,
  PenLine,
  RefreshCw,
  Undo2,
  X,
} from 'lucide-react';
import type { Strings } from '../i18n';
import { clamp, dataUrlToBlob, downloadBlob, loadImage } from '../lib/canvas';
import type { SavedSignature } from '../lib/storage';
import {
  HANDWRITING_FONTS,
  INK_PRESETS,
  canvasToSignatureResult,
  processPhoto,
  renderDrawPreview,
  renderDrawSignature,
  renderTypedSignature,
  type DrawStroke,
  type SignatureResult,
} from '../lib/signature';

type Mode = 'draw' | 'type' | 'photo';
type ToastTone = 'success' | 'error';

const MODES: Mode[] = ['draw', 'type', 'photo'];

function resolveInk(key: string, customHex: string): string {
  if (key === 'custom') return customHex;
  return INK_PRESETS.find((p) => p.key === key)?.color ?? INK_PRESETS[0].color;
}

/* ------------------------------------------------------------------ */
/* Ink swatches                                                        */
/* ------------------------------------------------------------------ */

function Swatches({
  label,
  value,
  onChange,
  names,
  extra,
  custom,
  customLabel,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
  names?: Record<string, string>;
  extra?: { id: string; label: string };
  custom?: { hex: string; onHex: (hex: string) => void };
  customLabel?: string;
}) {
  return (
    <div className="ink-row">
      <span className="control-label" aria-hidden="true">
        {label}
      </span>
      <div className="swatches" role="radiogroup" aria-label={label}>
        {extra && (
          <button
            type="button"
            role="radio"
            aria-checked={value === extra.id}
            className={value === extra.id ? 'swatch-text is-selected' : 'swatch-text'}
            onClick={() => onChange(extra.id)}
          >
            {extra.label}
          </button>
        )}
        {INK_PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            role="radio"
            aria-checked={value === preset.key}
            aria-label={names?.[preset.key] ?? preset.key}
            title={names?.[preset.key] ?? preset.key}
            className={value === preset.key ? 'swatch is-selected' : 'swatch'}
            onClick={() => onChange(preset.key)}
          >
            <span className="swatch-dot" style={{ backgroundColor: preset.color }} aria-hidden="true" />
          </button>
        ))}
        {custom && (
          <label
            className={value === 'custom' ? 'swatch swatch-custom is-selected' : 'swatch swatch-custom'}
            title={customLabel}
            onClick={() => {
              if (value !== 'custom') onChange('custom');
            }}
          >
            <input
              type="color"
              value={custom.hex}
              aria-label={customLabel}
              onChange={(event) => {
                custom.onHex(event.target.value);
                if (value !== 'custom') onChange('custom');
              }}
            />
            <span className="swatch-dot swatch-rainbow" aria-hidden="true" />
          </label>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Draw tab                                                            */
/* ------------------------------------------------------------------ */

function DrawPad({
  t,
  color,
  penWidth,
  onChange,
}: {
  t: Strings;
  color: string;
  penWidth: number;
  onChange: (asset: SignatureResult | null) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const strokesRef = useRef<DrawStroke[]>([]);
  const activeRef = useRef<{ pointerId: number; stroke: DrawStroke } | null>(null);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const rafRef = useRef(0);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const { w, h, dpr } = sizeRef.current;
    if (!canvas || w === 0 || h === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderDrawPreview(ctx, strokesRef.current, w, h, w);
  }, []);

  const scheduleRedraw = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(redraw);
  }, [redraw]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w: rect.width, h: rect.height, dpr };
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      redraw();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [redraw]);

  const commit = useCallback((next: DrawStroke[]) => {
    strokesRef.current = next;
    setStrokes(next);
  }, []);

  // Turn the finished strokes into a transparent signature image.
  useEffect(() => {
    let cancelled = false;
    if (strokes.length === 0) {
      onChange(null);
      return;
    }
    const { w, h } = sizeRef.current;
    const aspect = w > 0 && h > 0 ? w / h : 4;
    const canvas = renderDrawSignature(strokes, aspect);
    void canvasToSignatureResult(canvas, 'draw').then((result) => {
      if (!cancelled) onChange(result);
    });
    return () => {
      cancelled = true;
    };
  }, [strokes, onChange]);

  const pointFrom = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      rect,
      point: {
        x: clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
        y: clamp((event.clientY - rect.top) / Math.max(1, rect.height), 0, 1),
      },
    };
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const { rect, point } = pointFrom(event);
    if (rect.width === 0 || rect.height === 0) return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
    const stroke: DrawStroke = {
      color,
      widthNorm: penWidth / rect.width,
      points: [point],
    };
    activeRef.current = { pointerId: event.pointerId, stroke };
    strokesRef.current = [...strokesRef.current, stroke];
    redraw();
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const active = activeRef.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const { rect, point } = pointFrom(event);
    const points = active.stroke.points;
    const last = points[points.length - 1];
    const dx = (point.x - last.x) * rect.width;
    const dy = (point.y - last.y) * rect.height;
    if (dx * dx + dy * dy < 1.2) return;
    points.push(point);
    scheduleRedraw();
  };

  const finishStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const active = activeRef.current;
    if (!active || active.pointerId !== event.pointerId) return;
    activeRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
    scheduleRedraw();
    commit([...strokesRef.current]);
  };

  const undo = () => {
    if (strokesRef.current.length === 0) return;
    commit(strokesRef.current.slice(0, -1));
  };

  const clear = () => {
    if (strokesRef.current.length === 0) return;
    activeRef.current = null;
    commit([]);
  };

  const empty = strokes.length === 0;

  return (
    <div
      className="pad"
      ref={wrapRef}
      style={{ '--pen-cursor': color } as CSSProperties}
      data-empty={empty ? 'true' : 'false'}
    >
      <canvas
        ref={canvasRef}
        className="pad-canvas"
        role="img"
        aria-label={t.padLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
      />
      {empty && (
        <p className="pad-hint" aria-hidden="true">
          {t.padHint}
        </p>
      )}
      <div className="pad-actions">
        <button type="button" className="pad-btn" aria-label={t.undo} title={t.undo} disabled={empty} onClick={undo}>
          <Undo2 size={16} aria-hidden="true" />
        </button>
        <button type="button" className="pad-btn" aria-label={t.clear} title={t.clear} disabled={empty} onClick={clear}>
          <Eraser size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Type tab                                                            */
/* ------------------------------------------------------------------ */

function TypePad({
  t,
  name,
  onNameChange,
  color,
  fontId,
  onFontChange,
  onChange,
}: {
  t: Strings;
  name: string;
  onNameChange: (value: string) => void;
  color: string;
  fontId: string;
  onFontChange: (id: string) => void;
  onChange: (asset: SignatureResult | null) => void;
}) {
  const font = HANDWRITING_FONTS.find((item) => item.id === fontId) ?? HANDWRITING_FONTS[0];
  const [preview, setPreview] = useState<SignatureResult | null>(null);
  const sample = name.trim() || t.sampleWord;

  useEffect(() => {
    let cancelled = false;
    const text = name.replace(/\s+/g, ' ').trim();
    if (!text) {
      setPreview(null);
      onChange(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void (async () => {
        let canvas: HTMLCanvasElement | null = null;
        try {
          canvas = await renderTypedSignature(text, font.family, color);
        } catch {
          canvas = null;
        }
        const result = await canvasToSignatureResult(canvas, 'type');
        if (cancelled) return;
        setPreview(result);
        onChange(result);
      })();
    }, 140);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [name, font.family, color, onChange]);

  return (
    <div className="type-pad">
      <div className="paper">
        {preview ? (
          <img src={preview.dataUrl} alt={t.padLabel} className="paper-signature" />
        ) : (
          <p className="paper-empty">{t.nameEmpty}</p>
        )}
      </div>

      <div className="field">
        <label htmlFor="maker-name" className="field-label">
          {t.nameLabel}
        </label>
        <input
          id="maker-name"
          type="text"
          className="input"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder={t.namePlaceholder}
          autoComplete="name"
          autoCapitalize="words"
          spellCheck={false}
          maxLength={60}
        />
      </div>

      <div className="font-field">
        <span id="maker-font-label" className="field-label">
          {t.fontLabel}
        </span>
        <div className="font-grid" role="group" aria-labelledby="maker-font-label">
          {HANDWRITING_FONTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="font-option"
              aria-label={item.label}
              title={item.label}
              aria-pressed={item.id === font.id}
              style={{ fontFamily: `var(${item.cssVar})` }}
              onClick={() => onFontChange(item.id)}
            >
              <span>{sample}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Photo tab                                                           */
/* ------------------------------------------------------------------ */

interface PhotoSource {
  img: HTMLImageElement;
  width: number;
  height: number;
  url: string;
}

function PhotoPad({ t, onChange }: { t: Strings; onChange: (asset: SignatureResult | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<PhotoSource | null>(null);
  const [threshold, setThreshold] = useState(128);
  const [inkMode, setInkMode] = useState('original');
  const [customHex, setCustomHex] = useState('#1f45b8');
  const [result, setResult] = useState<SignatureResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [noInk, setNoInk] = useState(false);
  const [error, setError] = useState(false);
  const urlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  const choose = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError(true);
      return;
    }
    setError(false);
    setNoInk(false);
    setProcessing(true);
    const url = URL.createObjectURL(file);
    loadImage(url)
      .then((img) => {
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        setThreshold(128);
        setPhoto({ img, width: img.naturalWidth, height: img.naturalHeight, url });
      })
      .catch(() => {
        URL.revokeObjectURL(url);
        setPhoto(null);
        setResult(null);
        setProcessing(false);
        setError(true);
        onChange(null);
      });
  };

  useEffect(() => {
    if (!photo) {
      setResult(null);
      setProcessing(false);
      setNoInk(false);
      onChange(null);
      return;
    }
    let cancelled = false;
    setProcessing(true);
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const color = resolveInk(inkMode, customHex);
      const sensitivity = clamp((threshold - 100) / 1.32, 0, 100);
      let output: { canvas: HTMLCanvasElement | null; inkPixels: number };
      try {
        output = processPhoto(photo.img, photo.width, photo.height, {
          sensitivity,
          inkMode: inkMode === 'original' ? 'original' : 'color',
          inkColor: color,
        });
      } catch {
        output = { canvas: null, inkPixels: 0 };
      }
      if (cancelled) return;
      if (!output.canvas) {
        setResult(null);
        setNoInk(true);
        setProcessing(false);
        onChange(null);
        return;
      }
      void canvasToSignatureResult(output.canvas, 'photo').then((res) => {
        if (cancelled) return;
        setResult(res);
        setNoInk(false);
        setProcessing(false);
        onChange(res);
      });
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [photo, threshold, inkMode, customHex, onChange]);

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      className="visually-hidden"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        choose(file);
      }}
    />
  );

  if (!photo) {
    return (
      <div className="photo-empty-wrap">
        <div className="photo-empty">
          <div className="photo-empty-body">
            <span className="empty-icon" aria-hidden="true">
              {processing ? (
                <LoaderCircle size={18} className="spin" />
              ) : (
                <ImagePlus size={18} />
              )}
            </span>
            <p className="photo-empty-title">{t.photoTitle}</p>
            <p className="photo-empty-desc">{t.photoDescription}</p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => inputRef.current?.click()}
            disabled={processing}
          >
            {processing ? t.processing : t.choosePhoto}
          </button>
        </div>
        {fileInput}
        {error && (
          <p className="alert alert-destructive" role="alert">
            {t.photoError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="photo-loaded">
      <div className="checker photo-preview">
        {result && (
          <img
            src={result.dataUrl}
            alt={t.resultHint}
            className="photo-result"
            style={{ opacity: processing ? 0.55 : 1 }}
          />
        )}
        {processing && (
          <span className="photo-processing" role="status">
            <LoaderCircle size={18} className="spin" aria-hidden="true" />
            <span className="visually-hidden">{t.processing}</span>
          </span>
        )}
      </div>

      {noInk && !processing && (
        <p className="alert" role="status">
          {t.noInk}
        </p>
      )}

      <div className="photo-controls">
        <Swatches
          label={t.inkMode}
          value={inkMode}
          onChange={setInkMode}
          names={t.colors}
          extra={{ id: 'original', label: t.original }}
          custom={{ hex: customHex, onHex: setCustomHex }}
          customLabel={t.customColor}
        />
        <div className="slider-field">
          <div className="slider-row">
            <label htmlFor="photo-threshold" className="control-label">
              {t.threshold}
            </label>
            <input
              id="photo-threshold"
              type="range"
              className="range"
              min={20}
              max={240}
              step={1}
              value={threshold}
              aria-valuetext={`${threshold}`}
              onChange={(event) => setThreshold(Number(event.target.value))}
            />
          </div>
          <p className="hint">{t.thresholdHint}</p>
        </div>
        <button type="button" className="btn btn-outline photo-change" onClick={() => inputRef.current?.click()}>
          <RefreshCw size={16} aria-hidden="true" />
          {t.changePhoto}
        </button>
      </div>

      {fileInput}
      {error && (
        <p className="alert alert-destructive" role="alert">
          {t.photoError}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Result panel                                                        */
/* ------------------------------------------------------------------ */

function ResultPanel({
  t,
  asset,
  saved,
  saveEnabled,
  onToggleSave,
  onUseSaved,
  onDeleteSaved,
  onCopy,
  onDownload,
  onSignDocument,
}: {
  t: Strings;
  asset: SignatureResult | null;
  saved: SavedSignature[];
  saveEnabled: boolean;
  onToggleSave: (enabled: boolean) => void;
  onUseSaved: (item: SavedSignature) => void;
  onDeleteSaved: (id: string) => void;
  onCopy: () => void;
  onDownload: () => void;
  onSignDocument: () => void;
}) {
  return (
    <div className="result">
      <div className="result-top">
        <div className="checker result-thumb">
          {asset && <img src={asset.dataUrl} alt="" />}
        </div>
        <div className="result-meta">
          <span className="result-title">{t.result}</span>
          <span className="result-status" aria-live="polite">
            {asset ? t.resultHint : t.noSignature}
          </span>
        </div>
        <button type="button" className="btn btn-ghost result-copy-desktop" disabled={!asset} onClick={onCopy}>
          <Copy size={16} aria-hidden="true" />
          {t.copyShort}
        </button>
      </div>
      <span className="visually-hidden" role="status">
        {asset ? t.resultReady : t.noSignature}
      </span>

      <div className="result-actions">
        <button type="button" className="btn btn-outline" disabled={!asset} onClick={onDownload}>
          <Download size={16} aria-hidden="true" />
          {t.downloadPng}
        </button>
        <button type="button" className="btn btn-outline result-copy-mobile" disabled={!asset} onClick={onCopy}>
          <Copy size={16} aria-hidden="true" />
          {t.copyShort}
        </button>
        <button type="button" className="btn btn-primary result-sign" disabled={!asset} onClick={onSignDocument}>
          <FileSignature size={16} aria-hidden="true" />
          {t.signDocument}
        </button>
      </div>

      <div className="save-row">
        <button
          type="button"
          id="maker-save"
          role="switch"
          aria-checked={saveEnabled}
          className="switch"
          onClick={() => onToggleSave(!saveEnabled)}
        >
          <span className="switch-thumb" aria-hidden="true" />
        </button>
        <label htmlFor="maker-save" className="save-label">
          <span className="save-title">{t.saveLocal}</span>
          <span className="save-hint">{t.saveLocalHint}</span>
        </label>
      </div>

      {saved.length > 0 && (
        <div className="saved-block">
          <span className="saved-title">{t.saved}</span>
          <ul className="saved-list">
            {saved.map((item, index) => (
              <li key={item.id} className="saved-item">
                <button
                  type="button"
                  className="btn btn-outline checker saved-thumb"
                  aria-label={`${t.useSaved} ${index + 1}`}
                  title={`${t.useSaved} ${index + 1}`}
                  onClick={() => onUseSaved(item)}
                >
                  <img src={item.dataUrl} alt="" />
                </button>
                <button
                  type="button"
                  className="saved-delete"
                  aria-label={`${t.deleteSaved} ${index + 1}`}
                  title={`${t.deleteSaved} ${index + 1}`}
                  onClick={() => onDeleteSaved(item.id)}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Maker (tabbed panel)                                                */
/* ------------------------------------------------------------------ */

export interface SignatureMakerProps {
  t: Strings;
  name: string;
  onNameChange: (name: string) => void;
  /** The signature currently offered for download, copying and signing. */
  asset: SignatureResult | null;
  onAssetChange: (asset: SignatureResult | null) => void;
  saved: SavedSignature[];
  saveEnabled: boolean;
  onToggleSave: (enabled: boolean) => void;
  onUseSaved: (item: SavedSignature) => void;
  onDeleteSaved: (id: string) => void;
  onSignDocument: () => void;
  onToast: (tone: ToastTone, message: string) => void;
}

export function SignatureMaker({
  t,
  name,
  onNameChange,
  asset,
  onAssetChange,
  saved,
  saveEnabled,
  onToggleSave,
  onUseSaved,
  onDeleteSaved,
  onSignDocument,
  onToast,
}: SignatureMakerProps) {
  const [mode, setMode] = useState<Mode>('draw');
  const [inkKey, setInkKey] = useState('black');
  const [customHex, setCustomHex] = useState('#7c3aed');
  const [penWidth, setPenWidth] = useState(3);
  const [fontId, setFontId] = useState(HANDWRITING_FONTS[0].id);
  const inkColor = resolveInk(inkKey, customHex);

  const modeRef = useRef<Mode>('draw');
  const onAssetChangeRef = useRef(onAssetChange);
  onAssetChangeRef.current = onAssetChange;

  const assetsRef = useRef<Record<Mode, SignatureResult | null>>({ draw: null, type: null, photo: null });

  const emit = useCallback((tab: Mode, next: SignatureResult | null) => {
    assetsRef.current = { ...assetsRef.current, [tab]: next };
    if (modeRef.current === tab) onAssetChangeRef.current(next);
  }, []);

  const onDrawChange = useCallback((next: SignatureResult | null) => emit('draw', next), [emit]);
  const onTypeChange = useCallback((next: SignatureResult | null) => emit('type', next), [emit]);
  const onPhotoChange = useCallback((next: SignatureResult | null) => emit('photo', next), [emit]);

  const selectMode = (next: Mode) => {
    if (next === mode) return;
    modeRef.current = next;
    setMode(next);
    onAssetChangeRef.current(assetsRef.current[next]);
  };

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const index = MODES.indexOf(mode);
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % MODES.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + MODES.length) % MODES.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = MODES.length - 1;
    else return;
    event.preventDefault();
    const next = MODES[nextIndex];
    selectMode(next);
    document.getElementById(`maker-tab-${next}`)?.focus();
  };

  const download = () => {
    if (!asset) return;
    downloadBlob(dataUrlToBlob(asset.dataUrl), 'tanda-tangan.png');
  };

  const copy = () => {
    if (!asset) return;
    void (async () => {
      try {
        if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
          onToast('error', t.copyUnsupported);
          return;
        }
        const png = dataUrlToBlob(asset.dataUrl);
        const type = png.type || 'image/png';
        const item = new ClipboardItem({ [type]: png });
        await navigator.clipboard.write([item]);
        onToast('success', t.copied);
      } catch {
        onToast('error', t.copyFailed);
      }
    })();
  };

  const activeAsset = asset;

  return (
    <article className="maker-card" aria-labelledby="maker-title">
      <header className="maker-head">
        <div className="maker-heading">
          <h2 id="maker-title">{t.makerTitle}</h2>
          <p className="maker-desc">{t.makerDescription}</p>
        </div>
        <div className="tabs" role="tablist" aria-label={t.modeLabel}>
          {MODES.map((item) => (
            <button
              key={item}
              id={`maker-tab-${item}`}
              type="button"
              role="tab"
              aria-selected={mode === item}
              aria-controls={`maker-panel-${item}`}
              tabIndex={mode === item ? 0 : -1}
              className="tab"
              onClick={() => selectMode(item)}
              onKeyDown={onTabKeyDown}
            >
              {t.tabs[item]}
            </button>
          ))}
        </div>
      </header>

      <div
        id="maker-panel-draw"
        role="tabpanel"
        aria-labelledby="maker-tab-draw"
        className="tab-panel"
        hidden={mode !== 'draw'}
      >
        <DrawPad t={t} color={inkColor} penWidth={penWidth} onChange={onDrawChange} />
        <div className="controls-row">
          <Swatches
            label={t.inkColor}
            value={inkKey}
            onChange={setInkKey}
            names={t.colors}
            custom={{ hex: customHex, onHex: setCustomHex }}
            customLabel={t.customColor}
          />
          <div className="pen-field">
            <PenLine size={16} aria-hidden="true" className="pen-icon" />
            <input
              type="range"
              className="range"
              min={1}
              max={6}
              step={0.5}
              value={penWidth}
              aria-label={t.penWidth}
              title={t.penWidth}
              onChange={(event) => setPenWidth(Number(event.target.value))}
            />
          </div>
        </div>
      </div>

      <div
        id="maker-panel-type"
        role="tabpanel"
        aria-labelledby="maker-tab-type"
        className="tab-panel"
        hidden={mode !== 'type'}
      >
        <TypePad
          t={t}
          name={name}
          onNameChange={onNameChange}
          color={inkColor}
          fontId={fontId}
          onFontChange={setFontId}
          onChange={onTypeChange}
        />
        <Swatches
          label={t.inkColor}
          value={inkKey}
          onChange={setInkKey}
          names={t.colors}
          custom={{ hex: customHex, onHex: setCustomHex }}
          customLabel={t.customColor}
        />
      </div>

      <div
        id="maker-panel-photo"
        role="tabpanel"
        aria-labelledby="maker-tab-photo"
        className="tab-panel"
        hidden={mode !== 'photo'}
      >
        <PhotoPad t={t} onChange={onPhotoChange} />
      </div>

      <footer className="maker-foot">
        <ResultPanel
          t={t}
          asset={activeAsset}
          saved={saved}
          saveEnabled={saveEnabled}
          onToggleSave={onToggleSave}
          onUseSaved={onUseSaved}
          onDeleteSaved={onDeleteSaved}
          onCopy={copy}
          onDownload={download}
          onSignDocument={onSignDocument}
        />
      </footer>
    </article>
  );
}

export type { ToastTone };
