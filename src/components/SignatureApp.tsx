import { useCallback, useEffect, useRef, useState } from 'react';
import { Info, ShieldCheck } from 'lucide-react';
import type { Locale, Strings } from '../i18n';
import {
  addSavedSignature,
  loadSaveEnabled,
  loadSavedSignatures,
  persistSaveEnabled,
  persistSavedSignatures,
  type SavedSignature,
} from '../lib/storage';
import type { SignatureResult } from '../lib/signature';
import { DocumentSigner } from './DocumentSigner';
import { SignatureMaker, type ToastTone } from './SignatureMaker';

interface SignatureAppProps {
  t: Strings;
  locale: Locale;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
}

interface ToastState {
  id: number;
  tone: ToastTone;
  message: string;
}

/** Add a signature to the saved list and persist it, dropping the oldest on quota errors. */
function saveSignature(list: SavedSignature[], asset: SignatureResult): SavedSignature[] {
  if (list[0] && list[0].dataUrl === asset.dataUrl) return list;
  let next = addSavedSignature(list, asset);
  while (next.length > 0) {
    if (persistSavedSignatures(next)) return next;
    next = next.slice(0, -1);
  }
  return [];
}

const DOCUMENT_ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp';

export function SignatureApp({ t, locale, editing, onEditingChange }: SignatureAppProps) {
  const [name, setName] = useState('');
  const [makerAsset, setMakerAsset] = useState<SignatureResult | null>(null);
  const [restored, setRestored] = useState<SignatureResult | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [saveEnabled, setSaveEnabled] = useState<boolean>(() => loadSaveEnabled());
  const [saved, setSaved] = useState<SavedSignature[]>(() => loadSavedSignatures());
  const [toast, setToast] = useState<ToastState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const asset = makerAsset ?? restored;

  const showToast = useCallback((tone: ToastTone, message: string) => {
    setToast({ id: Date.now() + Math.random(), tone, message });
  }, []);

  // Toasts linger for a few seconds, like the reference.
  useEffect(() => {
    if (!toast) return;
    const id = toast.id;
    const timer = window.setTimeout(() => {
      setToast((current) => (current && current.id === id ? null : current));
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Auto-save the current signature while "Save in this browser" is on.
  useEffect(() => {
    if (!saveEnabled || !asset) return;
    setSaved((prev) => saveSignature(prev, asset));
  }, [saveEnabled, asset]);

  const onAssetChange = useCallback((next: SignatureResult | null) => {
    setRestored(null);
    setMakerAsset(next);
  }, []);

  const toggleSave = (enabled: boolean) => {
    setSaveEnabled(enabled);
    persistSaveEnabled(enabled);
    if (enabled && asset) setSaved((prev) => saveSignature(prev, asset));
  };

  const useSaved = (item: SavedSignature) => {
    setRestored(item);
    setMakerAsset(null);
  };

  const deleteSaved = (id: string) => {
    setSaved((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistSavedSignatures(next);
      return next;
    });
    showToast('success', t.savedDeleted);
  };

  const closeDocument = () => {
    setDocFile(null);
    onEditingChange(false);
    window.requestAnimationFrame(() => document.getElementById('maker')?.scrollIntoView({ block: 'start' }));
  };

  const onPickDocument = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setDocFile(file);
    onEditingChange(true);
    window.scrollTo({ top: 0 });
  };

  const openDocumentPicker = () => {
    if (!asset) {
      showToast('error', t.makeFirst);
      return;
    }
    fileInputRef.current?.click();
  };

  // Keep the layout in the editor mode whenever a document is open.
  const inEditor = editing && !!docFile;

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={DOCUMENT_ACCEPT}
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={onPickDocument}
      />

      {/* Keep the maker mounted while a document is open so typed text, drawn
          strokes and the chosen signature survive a round trip to the editor. */}
      {
        <div className="maker-wrap" id="maker" hidden={inEditor}>
          <SignatureMaker
            t={t}
            name={name}
            onNameChange={setName}
            asset={asset}
            onAssetChange={onAssetChange}
            saved={saved}
            saveEnabled={saveEnabled}
            onToggleSave={toggleSave}
            onUseSaved={useSaved}
            onDeleteSaved={deleteSaved}
            onSignDocument={openDocumentPicker}
            onToast={showToast}
          />
          <div className="privacy-notes">
            <p>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>{t.privacy}</span>
            </p>
            <p>
              <Info size={16} aria-hidden="true" />
              <span>{t.legal}</span>
            </p>
          </div>
        </div>
      }

      {docFile && (
        <DocumentSigner
          t={t}
          locale={locale}
          file={docFile}
          asset={asset}
          name={name}
          onReplaceFile={() => fileInputRef.current?.click()}
          onClose={closeDocument}
          onToast={showToast}
        />
      )}

      {toast && (
        <div className="toast-region">
          <div className={`toast toast-${toast.tone}`} role={toast.tone === 'error' ? 'alert' : 'status'}>
            <span className="toast-msg">{toast.message}</span>
            <button type="button" className="toast-close" onClick={() => setToast(null)}>
              {t.closeToast}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
