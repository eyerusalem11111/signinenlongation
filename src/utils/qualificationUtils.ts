import type { QualificationDocReviewStatus, TutorAcademicQualificationDoc } from '../types';
import { normalizeServerUploadUrl } from './documentVaultDb';
import { safeStorage } from './safeStorage';

export const QUALIFICATION_STORAGE_KEY = 'ador_academic_qualification_docs';

export function loadQualificationDocsFromStorage(): TutorAcademicQualificationDoc[] {
  try {
    const raw = safeStorage.getItem(QUALIFICATION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function formatQualificationDateLabel(raw?: string): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    const parsed = new Date(`${val}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return `Issued ${parsed.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}`;
    }
  }
  return `Class of ${val}`;
}

export function formatQualificationStatusLabel(status?: QualificationDocReviewStatus): string {
  switch (status) {
    case 'approved':
      return 'Approved';
    case 'reupload_requested':
      return 'Re-upload Requested';
    default:
      return 'Pending Review';
  }
}

export async function triggerSafeDocumentDownload(url: string, fileName: string): Promise<void> {
  if (!url) return;
  const resolvedUrl = normalizeServerUploadUrl(url) || url;
  const safeName = (fileName || 'qualification-document').replace(/[\\/:*?"<>|]+/g, '_');
  try {
    if (/^data:/i.test(resolvedUrl)) {
      const a = document.createElement('a');
      a.href = resolvedUrl;
      a.download = safeName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    const resp = await fetch(resolvedUrl, { credentials: 'include' });
    if (resp.ok) {
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = safeName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(objUrl), 2500);
      return;
    }
  } catch {
    // Fallback to direct anchor download
  }
  const a = document.createElement('a');
  a.href = resolvedUrl;
  a.download = safeName;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
