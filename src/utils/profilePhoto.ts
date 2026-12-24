import {
  appendCacheBusterToUrl,
  isValidStoredDataUrl,
  normalizeServerUploadUrl,
  saveFileRecordToVault,
  uploadDocumentDataUrlToServer,
} from './documentVaultDb';
import { compressFileToDataUrl } from './imageCompressor';
import { safeStorage } from './safeStorage';

export const PROFILE_PHOTO_FIELDS = [
  'avatarUrl',
  'profilePictureUrl',
  'profilePhotoUrl',
  'photoUrl',
  'photo',
  'avatar',
  'profileImage',
] as const;

export function isValidProfilePhotoValue(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('vault://') ||
    trimmed.startsWith('data:image/svg+xml') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.includes('unsplash.com') ||
    trimmed === '#' ||
    trimmed === '/' ||
    trimmed === 'about:blank'
  ) {
    return false;
  }
  return isValidStoredDataUrl(trimmed);
}

export function pickProfilePhotoFromRecord(rec: any): string {
  if (!rec || typeof rec !== 'object') return '';
  for (const field of PROFILE_PHOTO_FIELDS) {
    const val = rec[field];
    if (isValidProfilePhotoValue(val)) {
      return normalizeServerUploadUrl(val.trim());
    }
  }
  return '';
}

export function applyProfilePhotoToRecord<T extends Record<string, any>>(
  record: T,
  newPhotoUrl: string,
  updatedAt: number = Date.now()
): T {
  const cleanUrl = newPhotoUrl ? normalizeServerUploadUrl(newPhotoUrl.trim()) : '';
  const next: Record<string, any> = {
    ...record,
    updatedAt,
  };
  for (const field of PROFILE_PHOTO_FIELDS) {
    next[field] = cleanUrl;
  }
  if (next.deletedDocFields && typeof next.deletedDocFields === 'object') {
    next.deletedDocFields = {
      ...next.deletedDocFields,
      avatarUrl: false,
      profilePictureUrl: false,
      profilePhotoUrl: false,
    };
  }
  if (next.documents && typeof next.documents === 'object' && !Array.isArray(next.documents)) {
    const docsCopy = { ...next.documents };
    if ('profilePhotoUrl' in docsCopy) docsCopy.profilePhotoUrl = cleanUrl;
    if ('profilePictureUrl' in docsCopy) docsCopy.profilePictureUrl = cleanUrl;
    if ('avatarUrl' in docsCopy) docsCopy.avatarUrl = cleanUrl;
    next.documents = docsCopy;
  }
  return next as T;
}

export function clearLegacyAvatarCacheKeys(params: {
  role: 'admin' | 'parent' | 'tutor';
  entityId?: string;
  email?: string;
}): void {
  const cleanId = (params.entityId || '').trim();
  const cleanEmail = (params.email || '').trim().toLowerCase();
  const prefix =
    params.role === 'admin'
      ? 'ador_admin_avatar_'
      : params.role === 'parent'
      ? 'ador_parent_avatar_'
      : 'ador_tutor_avatar_';

  if (cleanId) {
    safeStorage.removeItem(`${prefix}${cleanId}`);
  }
  if (cleanEmail) {
    safeStorage.removeItem(`${prefix}${cleanEmail}`);
  }
  if (params.role === 'parent') {
    safeStorage.removeItem('ador_parent_avatar');
  }
}

export async function persistProfilePhotoToVaultAndCache(params: {
  role: 'admin' | 'parent' | 'tutor';
  entityId?: string;
  email?: string;
  photoUrl: string;
  fileName?: string;
  updatedAt?: number;
}): Promise<void> {
  const { role, entityId, email, photoUrl, fileName, updatedAt = Date.now() } = params;
  clearLegacyAvatarCacheKeys({ role, entityId, email });

  if (!isValidProfilePhotoValue(photoUrl)) return;

  const cleanId = (entityId || (role === 'admin' ? 'admin-super-1' : '')).trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const uploadedIso = new Date(updatedAt).toISOString();
  const vaultKeys = ['avatarUrl', 'profilePictureUrl', 'profilePhotoUrl'] as const;

  if (cleanId || cleanEmail) {
    const targetId = cleanId || cleanEmail;
    await Promise.all(
      vaultKeys.map((docField) =>
        saveFileRecordToVault(
          targetId,
          docField,
          {
            name: fileName || `${targetId}_${docField}.jpg`,
            type: 'image/jpeg',
            size: photoUrl.startsWith('data:') ? Math.round((photoUrl.length * 3) / 4) : 0,
            dataUrl: photoUrl,
            uploadedAt: uploadedIso,
            tutorId: targetId,
            tutorEmail: cleanEmail || undefined,
            docField,
          },
          cleanEmail || undefined
        ).catch(() => {})
      )
    );
  }
}

export async function processProfilePhotoUpload(
  file: File,
  params: {
    role: 'admin' | 'parent' | 'tutor';
    entityId?: string;
    email?: string;
    previousUrl?: string;
    maxDim?: number;
    quality?: number;
    onPreviewReady?: (previewUrl: string, updatedAt: number) => void;
  }
): Promise<{ finalUrl: string; previewUrl: string; updatedAt: number } | null> {
  const maxDim = params.maxDim ?? 380;
  const quality = params.quality ?? 0.75;
  const updatedAt = Date.now();
  const safeEntitySlug = (params.entityId || params.email || 'user').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  const uploadOptions = {
    previousUrl: params.previousUrl,
    category: 'profilePhotoUrl',
    entityId: params.entityId || params.email || '',
    email: params.email,
    role: params.role,
  };
  const compressedOrRemoteUrl = await compressFileToDataUrl(file, maxDim, maxDim, quality, uploadOptions);
  if (!compressedOrRemoteUrl) return null;

  const isRemote = !compressedOrRemoteUrl.startsWith('blob:') && !compressedOrRemoteUrl.startsWith('data:');
  const previewUrl = isRemote
    ? appendCacheBusterToUrl(normalizeServerUploadUrl(compressedOrRemoteUrl), updatedAt)
    : compressedOrRemoteUrl;

  clearLegacyAvatarCacheKeys({
    role: params.role,
    entityId: params.entityId,
    email: params.email,
  });

  if (params.onPreviewReady) {
    params.onPreviewReady(previewUrl, updatedAt);
  }

  await persistProfilePhotoToVaultAndCache({
    role: params.role,
    entityId: params.entityId,
    email: params.email,
    photoUrl: previewUrl,
    fileName: file.name,
    updatedAt,
  });

  let finalUrl = previewUrl;
  if (!isRemote) {
    try {
      const ext = file.type && file.type.includes('png') ? 'png' : 'jpg';
      const rand = Math.random().toString(36).slice(2, 6);
      const fileNameHint = `${params.role}-${safeEntitySlug}-${updatedAt}-${rand}.${ext}`;
      const uploaded = await uploadDocumentDataUrlToServer(previewUrl, fileNameHint, uploadOptions);
      if (uploaded && !uploaded.startsWith('blob:') && !uploaded.startsWith('data:')) {
        finalUrl = appendCacheBusterToUrl(normalizeServerUploadUrl(uploaded), updatedAt);
      }
    } catch {
      // Keep compressed previewUrl if offline
    }
  }

  if (finalUrl !== previewUrl) {
    await persistProfilePhotoToVaultAndCache({
      role: params.role,
      entityId: params.entityId,
      email: params.email,
      photoUrl: finalUrl,
      fileName: file.name,
      updatedAt,
    });
  }

  return { finalUrl, previewUrl, updatedAt };
}
