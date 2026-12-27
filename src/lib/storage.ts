import type { SignatureResult } from './signature';

export interface SavedSignature extends SignatureResult {
  id: string;
  createdAt: number;
}

const SAVED_KEY = 'tanda-tangan-online.saved.v1';
const SAVE_ENABLED_KEY = 'tanda-tangan-online.saveEnabled.v1';
export const MAX_SAVED = 3;

export function loadSavedSignatures(): SavedSignature[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedSignature =>
          item &&
          typeof item.id === 'string' &&
          typeof item.dataUrl === 'string' &&
          typeof item.width === 'number' &&
          typeof item.height === 'number',
      )
      .slice(0, MAX_SAVED);
  } catch {
    return [];
  }
}

export function persistSavedSignatures(list: SavedSignature[]): boolean {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
    return true;
  } catch {
    return false;
  }
}

export function loadSaveEnabled(): boolean {
  try {
    return localStorage.getItem(SAVE_ENABLED_KEY) === '1';
  } catch {
    return false;
  }
}

export function persistSaveEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SAVE_ENABLED_KEY, enabled ? '1' : '0');
  } catch {
    /* localStorage can be unavailable in private mode */
  }
}

export function addSavedSignature(list: SavedSignature[], result: SignatureResult): SavedSignature[] {
  if (list.length > 0 && list[0].dataUrl === result.dataUrl) return list;
  const withoutDuplicate = list.filter((item) => item.dataUrl !== result.dataUrl);
  const entry: SavedSignature = {
    id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    dataUrl: result.dataUrl,
    width: result.width,
    height: result.height,
    source: result.source,
    createdAt: Date.now(),
  };
  return [entry, ...withoutDuplicate].slice(0, MAX_SAVED);
}
