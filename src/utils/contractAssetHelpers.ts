import type { SignedAgreementPayload } from '../components/TutorEmploymentAgreementModal';

const upgradeHttpUrlIfSecure = (rawUrl: string): string => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (typeof window !== 'undefined' && window.location.protocol === 'https:' && trimmed.startsWith('http://')) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname === window.location.hostname) {
        parsed.protocol = 'https:';
        return parsed.toString();
      }
    } catch {
      // Ignore invalid URL parse
    }
  }
  return trimmed;
};

const getWpUploadRestFallback = (rawUrl: string): string => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return '';
  const match = trimmed.match(/\/ador-portal-uploads\/([^/?#]+)/i);
  if (!match || !match[1]) return '';
  const fileName = encodeURIComponent(match[1]);
  if (typeof window !== 'undefined') {
    const wpCfg = (window as any).adorPortalConfig || (window as any).ADOR_WP_CONFIG || {};
    const restBase = typeof wpCfg.restUrl === 'string' && wpCfg.restUrl.trim() ? wpCfg.restUrl.trim() : '';
    if (restBase) {
      const base = restBase.endsWith('/') ? restBase : `${restBase}/`;
      return `${base}uploads/${fileName}`;
    }
  }
  return `/wp-json/ador/v1/uploads/${fileName}`;
};

export const resolveContractAssetDisplayUrl = (rawUrl?: string): string => {
  return upgradeHttpUrlIfSecure(String(rawUrl || ''));
};

export const getContractAssetFallbackUrl = (rawUrl?: string): string => {
  return getWpUploadRestFallback(String(rawUrl || ''));
};

/**
 * Lazy-loads the heavy TutorEmploymentAgreementModal PDF builder chunk only
 * when an Admin or Tutor explicitly clicks to download a contract PDF.
 */
export async function downloadSignedContractFileLazy(payload: SignedAgreementPayload): Promise<boolean> {
  const mod = await import('../components/TutorEmploymentAgreementModal');
  return mod.downloadSignedContractFile(payload);
}
