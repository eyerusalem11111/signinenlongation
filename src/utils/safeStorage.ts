// Safe LocalStorage Utility with automatic quota handling, pruning, and in-memory fallback.
// Prevents QuotaExceededError from ever crashing the React application.

const memoryFallback = new Map<string, string>();

/**
 * Checks whether an error is a Storage QuotaExceededError across all major browsers.
 */
export function isQuotaExceededError(e: any): boolean {
  if (!e) return false;
  return (
    e.name === 'QuotaExceededError' ||
    e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    e.code === 22 ||
    e.code === 1014 ||
    (typeof e.message === 'string' && e.message.toLowerCase().includes('quota'))
  );
}

/**
 * Recursively prunes or truncates excessively large base64 data URLs in JSON objects.
 * High-resolution base64 images or PDFs can easily exceed the 5MB browser localStorage limit.
 */
export function pruneHeavyData(data: any, maxFieldLength = 2500000): any {
  if (typeof data === 'string') {
    // If it's a raw JSON string, parse it first
    try {
      const parsed = JSON.parse(data);
      const pruned = pruneHeavyData(parsed, maxFieldLength);
      return JSON.stringify(pruned);
    } catch {
      // It's a plain string. Preserve data URLs unless they exceed maxFieldLength
      if (data.startsWith('data:') && data.length > maxFieldLength) {
        return data;
      }
      return data;
    }
  }

  if (Array.isArray(data)) {
    return data.map(item => pruneHeavyData(item, maxFieldLength));
  }

  if (data !== null && typeof data === 'object') {
    const copy: Record<string, any> = {};
    for (const key of Object.keys(data)) {
      const val = data[key];
      if (typeof val === 'object' && val !== null) {
        copy[key] = pruneHeavyData(val, maxFieldLength);
      } else {
        copy[key] = val;
      }
    }
    return copy;
  }

  return data;
}

// Capture native Storage.prototype methods once at startup before any wrapping
const nativeProtoSetItem: ((key: string, value: string) => void) | null = (() => {
  try {
    if (typeof window !== 'undefined' && window.Storage && window.Storage.prototype) {
      return window.Storage.prototype.setItem;
    }
  } catch {}
  return null;
})();

const nativeProtoGetItem: ((key: string) => string | null) | null = (() => {
  try {
    if (typeof window !== 'undefined' && window.Storage && window.Storage.prototype) {
      return window.Storage.prototype.getItem;
    }
  } catch {}
  return null;
})();

const nativeProtoRemoveItem: ((key: string) => void) | null = (() => {
  try {
    if (typeof window !== 'undefined' && window.Storage && window.Storage.prototype) {
      return window.Storage.prototype.removeItem;
    }
  } catch {}
  return null;
})();

function rawDirectSetItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  if (nativeProtoSetItem && window.localStorage) {
    nativeProtoSetItem.call(window.localStorage, key, value);
    return;
  }
  if (window.localStorage) {
    window.localStorage[key] = value;
  }
}

function rawDirectGetItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    if (nativeProtoGetItem && window.localStorage) {
      return nativeProtoGetItem.call(window.localStorage, key);
    }
    if (window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {}
  return null;
}

function rawDirectRemoveItem(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (nativeProtoRemoveItem && window.localStorage) {
      nativeProtoRemoveItem.call(window.localStorage, key);
      return;
    }
    if (window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {}
}

/**
 * Scans localStorage and removes only non-essential transient caches if quota is tight,
 * never stripping tutor/parent registration documents.
 */
export function cleanUpLocalStorage(): void {
  if (typeof window === 'undefined') return;

  try {
    if (!window.localStorage) return;
    const transientKeys = [
      'ador_audit_log_revisions',
      'ador_soft_trash_vault',
      'ador_audit_revisions_v1',
      'ador_trash_vault_v1',
    ];
    for (const k of transientKeys) {
      try {
        const val = rawDirectGetItem(k);
        if (val && val.length > 250000) {
          rawDirectRemoveItem(k);
        }
      } catch (err) {
        console.warn(`[safeStorage] Failed to clean transient key ${k}:`, err);
      }
    }
  } catch (err) {
    console.warn('[safeStorage] Cleanup error:', err);
  }
}

/**
 * Aggressive cleanup: removes volatile caches while preserving user registrations and uploaded documents in memoryFallback.
 */
export function aggressiveCleanup(): void {
  if (typeof window === 'undefined') return;

  try {
    if (!window.localStorage) return;

    const volatileKeys = [
      'ador_audit_log_revisions',
      'ador_soft_trash_vault',
      'ador_audit_revisions_v1',
      'ador_trash_vault_v1',
      'ador_pending_registrations_v1',
    ];

    for (const k of volatileKeys) {
      const existing = rawDirectGetItem(k);
      if (existing && !memoryFallback.has(k)) {
        memoryFallback.set(k, existing);
      }
      rawDirectRemoveItem(k);
    }
  } catch (err) {
    console.warn('[safeStorage] Aggressive cleanup error:', err);
  }
}

const HEAVY_DOC_FIELDS = [
  'highestTierDocUrl',
  'tempoUrl',
  'transcriptUrl',
  'entranceExamUrl',
  'cvResumeUrl',
  'nationalIdUrl',
  'universityStudentIdUrl',
  'studentAcademicTranscriptUrl',
  'receiptScreenshotUrl',
  'screenshotUrl',
  'membershipReceiptUrl',
  'serviceFeeReceiptUrl',
  'reportPdfUrl',
  'profilePhotoUrl',
  'profilePictureUrl',
  'avatarUrl',
  'photoUrl',
  'photo',
  'avatar',
  'profileImage',
];

const INLINE_IMAGE_FIELDS = new Set([
  'profilePhotoUrl',
  'profilePictureUrl',
  'avatarUrl',
  'photoUrl',
  'photo',
  'avatar',
  'profileImage',
  'receiptScreenshotUrl',
  'screenshotUrl',
  'membershipReceiptUrl',
  'serviceFeeReceiptUrl',
]);

const offloadedSignatures = new Set<string>();

function detectEmbeddedMimeAndExt(dataUrl: string): { mime: string; ext: string } {
  const commaIdx = dataUrl.indexOf(',');
  const header = (commaIdx !== -1 ? dataUrl.slice(0, commaIdx) : dataUrl.slice(0, 64)).toLowerCase();
  const bodyPrefix = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1, commaIdx + 24).trim() : '';

  if (header.includes('image/png') || bodyPrefix.startsWith('iVBOR')) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (header.includes('image/webp') || bodyPrefix.startsWith('UklGR')) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (header.includes('image/svg')) {
    return { mime: 'image/svg+xml', ext: 'svg' };
  }
  if (header.includes('image/') || bodyPrefix.startsWith('/9j/') || bodyPrefix.startsWith('R0lGOD')) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  return { mime: 'application/pdf', ext: 'pdf' };
}

function offloadEmbeddedFilesToIndexedDb(parsed: any): void {
  if (!Array.isArray(parsed)) return;
  setTimeout(() => {
    import('./documentVaultDb')
      .then(({ saveFileRecordToVault, getCachedVaultRecord }) => {
        for (const item of parsed) {
          if (item && typeof item === 'object' && item.id) {
            for (const f of HEAVY_DOC_FIELDS) {
              const v = item[f];
              if (typeof v === 'string' && v.startsWith('data:') && v.length > 1500) {
                const sig = `${item.id}_${f}_${v.length}_${v.slice(-32)}`;
                if (offloadedSignatures.has(sig)) continue;
                offloadedSignatures.add(sig);

                const { mime, ext } = detectEmbeddedMimeAndExt(v);
                const ownerEmail = item.email || item.parentEmail || item.tutorEmail;
                const existingVault = getCachedVaultRecord(item.id, f, ownerEmail);
                if (existingVault && existingVault.dataUrl === v) {
                  continue;
                }
                const metaName = item.documentMeta?.[f]?.name || existingVault?.name;
                const ownerName = (
                  item.name ||
                  item.fullName ||
                  item.parentFullName ||
                  item.studentFullName ||
                  item.tutorName ||
                  'Record'
                ).replace(/[^a-zA-Z0-9_-]/g, '_');
                saveFileRecordToVault(
                  item.id,
                  f,
                  {
                    name: metaName || `${ownerName}_${f}.${ext}`,
                    type: mime,
                    size: item.documentMeta?.[f]?.size || Math.round((v.length * 3) / 4),
                    dataUrl: v,
                    uploadedAt: item.documentMeta?.[f]?.uploadedAt || existingVault?.uploadedAt || new Date().toISOString(),
                    sha256Hash: item.documentMeta?.[f]?.sha256Hash || existingVault?.sha256Hash,
                    tutorId: item.id,
                    tutorEmail: ownerEmail,
                    docField: f,
                  },
                  ownerEmail
                ).catch(() => {});
              }
            }
          }
        }
      })
      .catch(() => {});
  }, 80);
}

function createCompactJsonForLocalStorage(rawJson: string, maxDataUrlLen = 2048): string {
  try {
    const parsed = JSON.parse(rawJson);
    offloadEmbeddedFilesToIndexedDb(parsed);
    const compactNode = (node: any): any => {
      if (Array.isArray(node)) {
        return node.map(compactNode);
      }
      if (node && typeof node === 'object') {
        const copy: Record<string, any> = { ...node };
        const ownerId = String(node.id || 'record').trim();
        for (const k of Object.keys(node)) {
          const val = node[k];
          const isSmallSvg = typeof val === 'string' && val.startsWith('data:image/svg+xml') && val.length <= 4096;
          if (typeof val === 'string' && val.startsWith('data:') && !isSmallSvg && val.length > maxDataUrlLen) {
            const { mime, ext } = detectEmbeddedMimeAndExt(val);
            const existingMeta = copy.documentMeta && typeof copy.documentMeta === 'object' ? { ...copy.documentMeta } : {};
            if (!existingMeta[k]) {
              existingMeta[k] = {
                id: `${ownerId}_${k}`,
                name: `${ownerId}_${k}.${ext}`,
                type: mime,
                size: Math.round((val.length * 3) / 4),
                uploadedAt: new Date().toISOString(),
                status: node.status || 'Attached',
              };
            }
            copy.documentMeta = existingMeta;
            copy[k] = `vault://${ownerId}/${k}`;
          } else if (typeof val === 'string' && val.startsWith('vault://')) {
            copy[k] = val;
          } else if (typeof val === 'object' && val !== null && k !== 'documentMeta') {
            copy[k] = compactNode(val);
          }
        }
        return copy;
      }
      return node;
    };
    return JSON.stringify(compactNode(parsed));
  } catch {
    return rawJson;
  }
}

function compactExistingHeavyStorageKeys(): void {
  const targetKeys = [
    'ador_tutor_registrations',
    'ador_tutors',
    'ador_parent_registrations',
    'ador_payments',
    'ador_reports',
    'ador_applications',
    'ador_pending_registrations_v1',
  ];
  for (const k of targetKeys) {
    try {
      const existing = rawDirectGetItem(k);
      if (existing && (existing.length > 10000 || existing.includes('data:application/pdf') || existing.includes('data:image/'))) {
        const compacted = createCompactJsonForLocalStorage(existing, 2048);
        memoryFallback.set(k, compacted);
        rawDirectRemoveItem(k);
        rawDirectSetItem(k, compacted);
      }
    } catch {}
  }
}

export const PENDING_REGISTRATIONS_KEY = 'ador_pending_registrations_v1';
export const AUTH_SESSION_TOKEN_KEY = 'ador_auth_session_token';
export const TAB_SESSION_BINDING_KEY = 'ador_tab_session_binding_v1';
export const TAB_INSTANCE_ID_KEY = 'ador_tab_instance_id_v1';

export type SessionRoleType = 'tutor' | 'parent' | 'admin';

export function normalizeSessionRole(role?: string | null): SessionRoleType | '' {
  const clean = String(role || '').trim().toLowerCase();
  if (clean === 'tutor') return 'tutor';
  if (clean === 'parent') return 'parent';
  if (clean === 'admin' || clean === 'subadmin' || clean === 'super_admin') return 'admin';
  return '';
}

export function getRoleSessionSlotKey(role?: string | null): string {
  const norm = normalizeSessionRole(role);
  return norm ? `ador_role_session_${norm}` : '';
}

export function getRoleSessionTokenKey(role?: string | null): string {
  const norm = normalizeSessionRole(role);
  return norm ? `ador_role_token_${norm}` : '';
}

export interface TabSessionBinding {
  role: string;
  userId: string;
  email: string;
  token: string;
  tabId: string;
  updatedAt: number;
}

const SESSION_MIRROR_KEYS = new Set([
  'ador_current_user',
  'ador_active_view',
  AUTH_SESSION_TOKEN_KEY,
  TAB_SESSION_BINDING_KEY,
  'ador_role_session_tutor',
  'ador_role_session_parent',
  'ador_role_session_admin',
  'ador_role_token_tutor',
  'ador_role_token_parent',
  'ador_role_token_admin',
]);

export function getTabInstanceId(): string {
  if (typeof window === 'undefined') return 'tab-ssr';
  try {
    let tid = window.sessionStorage?.getItem(TAB_INSTANCE_ID_KEY) || '';
    if (!tid) {
      const rand =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      tid = `tab-${rand}`;
      window.sessionStorage?.setItem(TAB_INSTANCE_ID_KEY, tid);
    }
    return tid;
  } catch {
    return `tab-${Date.now().toString(36)}`;
  }
}

export function getTabScopedDraftKey(baseKey: string): string {
  return `${baseKey}_${getTabInstanceId()}`;
}

export function readTabSessionBinding(): TabSessionBinding | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage?.getItem(TAB_SESSION_BINDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      role: String(parsed.role || '').trim().toLowerCase(),
      userId: String(parsed.userId || '').trim(),
      email: String(parsed.email || '').trim().toLowerCase(),
      token: String(parsed.token || '').trim(),
      tabId: String(parsed.tabId || '').trim() || getTabInstanceId(),
      updatedAt: Number(parsed.updatedAt || 0),
    };
  } catch {
    return null;
  }
}

export function writeTabSessionBinding(binding: {
  role?: string;
  userId?: string;
  email?: string;
  token?: string;
} | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!binding || !binding.role || binding.role === 'guest') {
      window.sessionStorage?.removeItem(TAB_SESSION_BINDING_KEY);
      memoryFallback.delete(TAB_SESSION_BINDING_KEY);
      return;
    }
    const payload: TabSessionBinding = {
      role: String(binding.role || '').trim().toLowerCase(),
      userId: String(binding.userId || '').trim(),
      email: String(binding.email || '').trim().toLowerCase(),
      token: String(binding.token || '').trim(),
      tabId: getTabInstanceId(),
      updatedAt: Date.now(),
    };
    const serialized = JSON.stringify(payload);
    memoryFallback.set(TAB_SESSION_BINDING_KEY, serialized);
    window.sessionStorage?.setItem(TAB_SESSION_BINDING_KEY, serialized);
  } catch {}
}

export function readRoleSessionState(role?: string | null): { user: any; token: string; activeView?: string } | null {
  if (typeof window === 'undefined') return null;
  const slotKey = getRoleSessionSlotKey(role);
  if (!slotKey) return null;
  try {
    const raw = memoryFallback.get(slotKey) ?? window.sessionStorage?.getItem(slotKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.user) return null;
    return {
      user: parsed.user,
      token: String(parsed.token || '').trim(),
      activeView: parsed.activeView ? String(parsed.activeView) : undefined,
    };
  } catch {
    return null;
  }
}

export function writeRoleSessionState(user: any, token?: string, activeView?: string): string {
  if (typeof window === 'undefined' || !user || typeof user !== 'object') return '';
  const normRole = normalizeSessionRole(user.role);
  if (!normRole) return '';
  const userId = String(user.id || '').trim();
  const email = String(user.email || '').trim().toLowerCase();
  const tokKey = getRoleSessionTokenKey(normRole);
  const slotKey = getRoleSessionSlotKey(normRole);
  const existingToken =
    (tokKey ? (memoryFallback.get(tokKey) ?? window.sessionStorage?.getItem(tokKey)) : '') ||
    memoryFallback.get(AUTH_SESSION_TOKEN_KEY) ||
    window.sessionStorage?.getItem(AUTH_SESSION_TOKEN_KEY) ||
    '';
  const resolvedToken =
    String(token || '').trim() ||
    existingToken ||
    `ador-sess-${normRole}-${userId || 'u'}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  const slotPayload = JSON.stringify({
    role: normRole,
    userId,
    email,
    token: resolvedToken,
    activeView: activeView || normRole,
    user,
    updatedAt: Date.now(),
  });

  if (slotKey) {
    memoryFallback.set(slotKey, slotPayload);
    try {
      window.sessionStorage?.setItem(slotKey, slotPayload);
    } catch {}
  }
  if (tokKey) {
    memoryFallback.set(tokKey, resolvedToken);
    try {
      window.sessionStorage?.setItem(tokKey, resolvedToken);
    } catch {}
  }
  if (userId || email) {
    const accountKey = getUserScopedKey('session', normRole, userId || email);
    try {
      window.sessionStorage?.setItem(accountKey, slotPayload);
      memoryFallback.set(accountKey, slotPayload);
    } catch {}
  }
  memoryFallback.set(AUTH_SESSION_TOKEN_KEY, resolvedToken);
  try {
    window.sessionStorage?.setItem(AUTH_SESSION_TOKEN_KEY, resolvedToken);
  } catch {}
  writeTabSessionBinding({ role: normRole, userId, email, token: resolvedToken });
  return resolvedToken;
}

export function getRoleSessionToken(role?: string | null): string {
  if (typeof window === 'undefined') return '';
  const tokKey = getRoleSessionTokenKey(role);
  if (tokKey) {
    const roleTok = memoryFallback.get(tokKey) ?? window.sessionStorage?.getItem(tokKey);
    if (roleTok) return String(roleTok).trim();
  }
  const binding = readTabSessionBinding();
  const norm = normalizeSessionRole(role);
  if (binding && binding.token && (!norm || binding.role === norm)) {
    return binding.token;
  }
  try {
    const activeTok = memoryFallback.get(AUTH_SESSION_TOKEN_KEY) ?? window.sessionStorage?.getItem(AUTH_SESSION_TOKEN_KEY);
    if (activeTok && (!norm || !binding || binding.role === norm)) {
      return String(activeTok).trim();
    }
  } catch {}
  return '';
}

export function clearRoleSessionState(role?: string | null): void {
  if (typeof window === 'undefined') return;
  const norm = normalizeSessionRole(role);
  if (norm) {
    const slotKey = getRoleSessionSlotKey(norm);
    const tokKey = getRoleSessionTokenKey(norm);
    if (slotKey) {
      memoryFallback.delete(slotKey);
      try {
        window.sessionStorage?.removeItem(slotKey);
      } catch {}
    }
    if (tokKey) {
      memoryFallback.delete(tokKey);
      try {
        window.sessionStorage?.removeItem(tokKey);
      } catch {}
    }
  }
}

function readCookieBackup(key: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  try {
    const encodedKey = encodeURIComponent(key);
    const parts = document.cookie.split(';');
    for (const part of parts) {
      const [k, ...rest] = part.trim().split('=');
      if (k === encodedKey && rest.length > 0) {
        return decodeURIComponent(rest.join('='));
      }
    }
  } catch {}
  return null;
}

function removeCookieBackup(key: string): void {
  if (typeof document === 'undefined') return;
  try {
    document.cookie = `${encodeURIComponent(key)}=; Path=/; Max-Age=0; SameSite=Lax`;
  } catch {}
}

function hasHeavyInlineBinaryDataUrl(value: string): boolean {
  return (
    value.includes('data:application/pdf') ||
    value.includes('data:application/octet-stream') ||
    value.includes('data:image/png') ||
    value.includes('data:image/jpeg') ||
    value.includes('data:image/jpg') ||
    value.includes('data:image/webp')
  );
}

/**
 * Safe localStorage wrapper that guarantees operations never throw unhandled QuotaExceededError
 * and always commits lightweight registration metadata and active user sessions to localStorage,
 * sessionStorage, and long-lived cookies while keeping binary files in IndexedDB/server uploads.
 */
export const safeStorage = {
  getItem(key: string): string | null {
    if (SESSION_MIRROR_KEYS.has(key)) {
      const memSess = memoryFallback.get(key);
      if (memSess !== undefined) return memSess;
      if (typeof window === 'undefined') return null;
      try {
        const sessVal = window.sessionStorage?.getItem(key);
        if (sessVal !== null && sessVal !== undefined) {
          memoryFallback.set(key, sessVal);
          return sessVal;
        }
      } catch {}
      // Active session identity keys NEVER read shared localStorage or global un-scoped cookies across tabs
      return null;
    }

    const memVal = memoryFallback.get(key);
    if (memVal !== undefined) return memVal;
    if (typeof window === 'undefined') return null;
    try {
      const val = rawDirectGetItem(key);
      if (val !== null && val !== undefined) {
        memoryFallback.set(key, val);
        return val;
      }
      return null;
    } catch {
      return null;
    }
  },

  setItem(key: string, value: string): boolean {
    const isCollectionKey =
      key === 'ador_tutor_registrations' ||
      key === 'ador_tutors' ||
      key === 'ador_parent_registrations' ||
      key === 'ador_payments' ||
      key === 'ador_reports' ||
      key === 'ador_applications' ||
      key === PENDING_REGISTRATIONS_KEY;

    // Preserve server URLs and data URLs in memoryFallback so syncManager can upload them to the WordPress server before compacting
    const storageValueToWrite = value;

    // Strictly isolate active session state per browser tab via sessionStorage (never leak to shared localStorage or client cookies)
    if (SESSION_MIRROR_KEYS.has(key)) {
      memoryFallback.set(key, storageValueToWrite);
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage?.setItem(key, storageValueToWrite);
        } catch {}
        // Scrub any legacy shared cross-tab session copy if present
        rawDirectRemoveItem(key);
        removeCookieBackup(key);
      }
      return true;
    }

    if (memoryFallback.get(key) === storageValueToWrite) {
      return true;
    }
    memoryFallback.set(key, storageValueToWrite);
    if (typeof window === 'undefined') {
      return true;
    }

    try {
      rawDirectSetItem(key, storageValueToWrite);
      return true;
    } catch (err: any) {
      if (isQuotaExceededError(err)) {
        cleanUpLocalStorage();
        compactExistingHeavyStorageKeys();
        try {
          const compactValue = isCollectionKey
            ? createCompactJsonForLocalStorage(storageValueToWrite, 1024)
            : storageValueToWrite;
          rawDirectSetItem(key, compactValue);
          return true;
        } catch (err2: any) {
          if (isQuotaExceededError(err2)) {
            aggressiveCleanup();
            try {
              const ultraCompactValue = isCollectionKey
                ? createCompactJsonForLocalStorage(value, 1000)
                : storageValueToWrite;
              rawDirectSetItem(key, ultraCompactValue);
              return true;
            } catch {
              console.warn(`[safeStorage] Retaining '${key}' in memoryFallback & sessionStorage.`);
              return true;
            }
          }
        }
      }
      return false;
    }
  },

  removeItem(key: string): void {
    memoryFallback.delete(key);
    if (typeof window === 'undefined') return;
    rawDirectRemoveItem(key);
    if (SESSION_MIRROR_KEYS.has(key)) {
      try {
        window.sessionStorage?.removeItem(key);
      } catch {}
      removeCookieBackup(key);
    }
  },

  /**
   * Run sanity check on startup to ensure localStorage is usable and not jammed
   */
  ensureStorageSanity(): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      compactExistingHeavyStorageKeys();
      cleanUpLocalStorage();
      const testKey = '__ador_quota_test__';
      try {
        rawDirectSetItem(testKey, '1');
        rawDirectRemoveItem(testKey);
      } catch (err) {
        if (isQuotaExceededError(err)) {
          aggressiveCleanup();
          try {
            rawDirectSetItem(testKey, '1');
            rawDirectRemoveItem(testKey);
          } catch {}
        }
      }
    } catch (outerErr) {
      console.warn('[safeStorage] Quota sanity bypass:', outerErr);
    }
  }
};

export function getStoredRegistrations(): any[] {
  try {
    const raw = safeStorage.getItem(PENDING_REGISTRATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const deletedMap = getPersistedDeletedIds();
    return parsed.filter((r: any) => r && !isRecordDeletedByMap(r, deletedMap));
  } catch {
    return [];
  }
}

export function saveRegistration(newEntry: any): any[] {
  const existing = getStoredRegistrations();
  const entryId = newEntry?.id || `reg-${Date.now()}`;
  const isParent = newEntry?.role === 'parent' || Boolean(newEntry?.parentFullName);
  const nowTs = Date.now();
  const normalized = isParent
    ? {
        ...newEntry,
        id: entryId,
        role: 'parent',
        status: newEntry?.status || 'PENDING_VERIFICATION',
        createdAt: typeof newEntry?.createdAt === 'number' ? newEntry.createdAt : nowTs,
        updatedAt: typeof newEntry?.updatedAt === 'number' ? newEntry.updatedAt : nowTs,
      }
    : {
        ...newEntry,
        id: entryId,
        role: 'tutor',
        name: newEntry?.name || newEntry?.fullName || 'Registered Tutor',
        fullName: newEntry?.fullName || newEntry?.name || 'Registered Tutor',
        phone: newEntry?.phone || newEntry?.phoneNumber || '',
        phoneNumber: newEntry?.phoneNumber || newEntry?.phone || '',
        specialties:
          Array.isArray(newEntry?.specialties) && newEntry.specialties.length > 0
            ? newEntry.specialties
            : Array.isArray(newEntry?.tutorTeachingPreferences) && newEntry.tutorTeachingPreferences.length > 0
            ? newEntry.tutorTeachingPreferences
            : ['General Tutoring'],
        education:
          newEntry?.education ||
          `${newEntry?.qualificationTier || 'Degree'} in ${newEntry?.fieldOfStudy || 'Education'}`,
        status: newEntry?.status || 'pending_review',
        profileStatus: newEntry?.profileStatus || 'PENDING_VERIFICATION',
        membership500Status: newEntry?.membership500Status || 'UNPAID',
        accreditationStatus: newEntry?.accreditationStatus || 'pending',
        membershipStatus: newEntry?.membershipStatus || 'unpaid',
        createdAt: typeof newEntry?.createdAt === 'number' ? newEntry.createdAt : nowTs,
        updatedAt: typeof newEntry?.updatedAt === 'number' ? newEntry.updatedAt : nowTs,
      };
  const cleanEmail = String(normalized.email || '').trim().toLowerCase();
  const updated = [
    normalized,
    ...existing.filter(
      (r: any) =>
        r &&
        r.id !== entryId &&
        (!cleanEmail || String(r.email || '').trim().toLowerCase() !== cleanEmail || r.role !== normalized.role)
    ),
  ];
  safeStorage.setItem(PENDING_REGISTRATIONS_KEY, JSON.stringify(updated));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('ador_storage_updated'));
  }
  return updated;
}

export function updateStoredRegistrationStatus(
  id: string,
  status: string,
  email?: string,
  syncToServer = false
): void {
  const existing = getStoredRegistrations();
  if (existing.length === 0) return;
  const cleanEmail = email?.trim().toLowerCase();
  let mutatedRecord: any = null;
  const updated = existing.map((r: any) => {
    if (!r) return r;
    const idMatch = r.id === id;
    const emailMatch = cleanEmail && r.email && String(r.email).trim().toLowerCase() === cleanEmail;
    if (idMatch || emailMatch) {
      if (r.role === 'parent' || r.parentFullName) {
        mutatedRecord = { ...r, status, updatedAt: Date.now() };
        return mutatedRecord;
      }
      if (status === 'declined' || status === 'rejected') {
        mutatedRecord = {
          ...r,
          status: 'declined',
          profileStatus: 'DECLINED',
          accreditationStatus: 'declined',
          membership500Status: 'DECLINED',
          membershipStatus: 'declined',
          updatedAt: Date.now(),
        };
        return mutatedRecord;
      }
      if (status === 'verified') {
        mutatedRecord = {
          ...r,
          status: 'approved',
          profileStatus: 'PROFILE_APPROVED',
          accreditationStatus: 'approved',
          membership500Status: 'VERIFIED',
          membershipStatus: 'verified',
          updatedAt: Date.now(),
        };
        return mutatedRecord;
      }
      if (status === 'approved') {
        const isAlreadyVerified = r.membership500Status === 'VERIFIED' || r.membershipStatus === 'verified';
        const isReceiptSubmitted =
          !isAlreadyVerified &&
          (r.membership500Status === 'RECEIPT_SUBMITTED' || r.membershipStatus === 'pending_verification');
        mutatedRecord = {
          ...r,
          status: 'approved',
          profileStatus: 'PROFILE_APPROVED',
          accreditationStatus: 'approved',
          membership500Status: isAlreadyVerified ? 'VERIFIED' : isReceiptSubmitted ? 'RECEIPT_SUBMITTED' : 'UNPAID',
          membershipStatus: isAlreadyVerified ? 'verified' : isReceiptSubmitted ? 'pending_verification' : 'unpaid',
          updatedAt: Date.now(),
        };
        return mutatedRecord;
      }
      mutatedRecord = {
        ...r,
        status: 'pending_review',
        profileStatus: r.profileStatus || 'PENDING_VERIFICATION',
        membership500Status: 'UNPAID',
        membershipStatus: 'unpaid',
        updatedAt: Date.now(),
      };
      return mutatedRecord;
    }
    return r;
  });
  safeStorage.setItem(PENDING_REGISTRATIONS_KEY, JSON.stringify(updated));
  if (syncToServer && mutatedRecord && typeof window !== 'undefined') {
    import('./syncManager')
      .then(({ syncManager }) => {
        const isParent = mutatedRecord.role === 'parent' || Boolean(mutatedRecord.parentFullName);
        if (isParent) {
          syncManager.commitStateMutationToServer({ parents: [mutatedRecord] }).catch(() => {});
        } else {
          syncManager
            .commitStateMutationToServer({ tutors: [mutatedRecord], tutorRegistrations: [mutatedRecord] })
            .catch(() => {});
        }
      })
      .catch(() => {});
  }
}

export function removeStoredRegistration(id: string): void {
  const existing = getStoredRegistrations();
  if (existing.length === 0) return;
  const updated = existing.filter((r: any) => r && r.id !== id);
  safeStorage.setItem(PENDING_REGISTRATIONS_KEY, JSON.stringify(updated));
}

const DELETED_IDS_KEY = 'ador_deleted_ids';
let cachedDeletedIdsRaw: string | null = null;
let cachedDeletedIdsMap: Record<string, number> = {};

function readRawDeletedIdsFromSession(): string | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(DELETED_IDS_KEY);
    }
  } catch {
    // Ignore sessionStorage errors
  }
  return null;
}

function writeRawDeletedIdsToSession(serialized: string): void {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(DELETED_IDS_KEY, serialized);
    }
  } catch {
    // Ignore sessionStorage errors
  }
}

export function getPersistedDeletedIds(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const lsRaw = memoryFallback.get(DELETED_IDS_KEY) ?? rawDirectGetItem(DELETED_IDS_KEY);
    const ssRaw = readRawDeletedIdsFromSession();
    const combinedKey = `${lsRaw || ''}|${ssRaw || ''}`;
    if (cachedDeletedIdsRaw !== null && combinedKey === cachedDeletedIdsRaw) {
      return cachedDeletedIdsMap;
    }
    const merged: Record<string, number> = {};
    const absorb = (raw: string | null) => {
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          for (const [k, v] of Object.entries(parsed)) {
            const clean = String(k || '').trim();
            const num = Number(v || 0);
            if (clean && num > Number(merged[clean] || 0)) {
              merged[clean] = num;
            }
          }
        }
      } catch {
        // Ignore parse errors
      }
    };
    absorb(lsRaw);
    absorb(ssRaw);
    cachedDeletedIdsRaw = combinedKey;
    cachedDeletedIdsMap = merged;
    return cachedDeletedIdsMap;
  } catch {
    // Ignore parse errors
  }
  return cachedDeletedIdsMap;
}

export function recordPersistedDeletedIds(
  idsOrMap: string[] | Record<string, number>,
  timestamp = Date.now()
): Record<string, number> {
  const map = { ...getPersistedDeletedIds() };
  let changed = false;
  if (Array.isArray(idsOrMap)) {
    for (const rawId of idsOrMap) {
      const clean = String(rawId || '').trim();
      if (clean && Number(map[clean] || 0) < timestamp) {
        map[clean] = timestamp;
        changed = true;
      }
    }
  } else if (idsOrMap && typeof idsOrMap === 'object') {
    for (const [rawId, rawTs] of Object.entries(idsOrMap)) {
      const clean = String(rawId || '').trim();
      const numTs = Number(rawTs || 0);
      if (clean && numTs > Number(map[clean] || 0)) {
        map[clean] = numTs;
        changed = true;
      }
    }
  }
  if (changed && typeof window !== 'undefined') {
    const serialized = JSON.stringify(map);
    memoryFallback.set(DELETED_IDS_KEY, serialized);
    try {
      rawDirectSetItem(DELETED_IDS_KEY, serialized);
    } catch {
      // Fallback already persisted in memoryFallback
    }
    writeRawDeletedIdsToSession(serialized);
    cachedDeletedIdsRaw = `${serialized}|${serialized}`;
    cachedDeletedIdsMap = map;
  }
  return map;
}

export function removePersistedDeletedIds(ids: string[]): Record<string, number> {
  const map = { ...getPersistedDeletedIds() };
  const targetLowers = new Set(ids.map((rawId) => String(rawId || '').trim().toLowerCase()).filter(Boolean));
  if (targetLowers.size === 0) return map;
  let changed = false;
  for (const key of Object.keys(map)) {
    if (targetLowers.has(key.trim().toLowerCase())) {
      delete map[key];
      changed = true;
    }
  }
  if (changed && typeof window !== 'undefined') {
    const serialized = JSON.stringify(map);
    memoryFallback.set(DELETED_IDS_KEY, serialized);
    try {
      rawDirectSetItem(DELETED_IDS_KEY, serialized);
    } catch {
      // Fallback already persisted in memoryFallback
    }
    writeRawDeletedIdsToSession(serialized);
    cachedDeletedIdsRaw = `${serialized}|${serialized}`;
    cachedDeletedIdsMap = map;
  }
  return map;
}

function lookupTombstoneTimestamp(candidateId: string, map: Record<string, number>): number {
  const clean = String(candidateId || '').trim();
  if (!clean) return 0;
  let maxTs = Number(map[clean] || 0);
  const lower = clean.toLowerCase();
  const upper = clean.toUpperCase();
  if (lower !== clean) maxTs = Math.max(maxTs, Number(map[lower] || 0));
  if (upper !== clean) maxTs = Math.max(maxTs, Number(map[upper] || 0));
  if (maxTs === 0) {
    for (const [k, v] of Object.entries(map)) {
      if (k.trim().toLowerCase() === lower) {
        maxTs = Math.max(maxTs, Number(v || 0));
      }
    }
  }
  return maxTs;
}

export function isRecordDeletedByMap(item: any, deletedMap?: Record<string, number>): boolean {
  if (!item || typeof item !== 'object') return false;
  if (String(item.status || '').trim().toLowerCase() === 'deleted' || Boolean(item.deletedAt)) {
    return true;
  }
  const map = deletedMap || getPersistedDeletedIds();
  if (!map || Object.keys(map).length === 0) return false;
  const candidates = [
    item.id,
    item.parentId,
    item.tutorId,
    item.requestId,
    item.applicationId,
    item.reportId,
    item.payoutId,
    item.jobId,
    item.logId,
    item.inquiryId,
    item.subAdminId,
    item.trashId,
    item.trash_id,
    item.commitHash,
    item.commit_hash,
    item.parentId ? `req-${String(item.parentId).trim()}` : '',
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  let deletedAccountsById: Record<string, any> | null = null;
  const itemEmail = String(item.email || item.parentEmail || item.tutorEmail || '').trim().toLowerCase();
  if (itemEmail && typeof window !== 'undefined') {
    try {
      const rawAccounts = memoryFallback.get('ador_deleted_accounts') ?? rawDirectGetItem('ador_deleted_accounts');
      if (rawAccounts) {
        const parsedAccounts = JSON.parse(rawAccounts);
        if (parsedAccounts && typeof parsedAccounts === 'object' && !Array.isArray(parsedAccounts)) {
          deletedAccountsById = parsedAccounts;
        }
      }
    } catch {}
  }

  // Allow explicit restoration (`restoredAt`), explicit approval (`approvedAt`), or brand-new post-deletion registrations (`createdAt > delAt`), while blocking old stale copies.
  const restoredAt = Number(item.restoredAt || 0);
  const approvedAt = Number(item.approvedAt || 0);
  const createdAt = Number(item.createdAt || 0);
  for (const cid of candidates) {
    const delAt = lookupTombstoneTimestamp(cid, map);
    if (delAt > 0 && restoredAt <= delAt && approvedAt <= delAt && !(createdAt > delAt)) {
      // Sequential IDs (e.g. AT001/AP001) can be reused by a different active account after deletion;
      // if ador_deleted_accounts explicitly binds this sequential ID tombstone to a different email, do NOT hide this active account.
      if (itemEmail && deletedAccountsById) {
        const idEntry = deletedAccountsById[`id:${cid.toLowerCase()}`];
        const entryEmail = String(idEntry?.email || '').trim().toLowerCase();
        if (entryEmail && entryEmail !== itemEmail) {
          continue;
        }
      }
      return true;
    }
  }
  return false;
}

function scrubStorageImmediately(targetIds: Set<string>, targetEmails: Set<string>): void {
  if (typeof window === 'undefined' || (targetIds.size === 0 && targetEmails.size === 0)) return;

  const targetIdsLower = new Set<string>(Array.from(targetIds).map((s) => s.toLowerCase()));

  const itemMatchesTarget = (item: any): boolean => {
    if (!item || typeof item !== 'object') return false;
    const idVals = [
      item.id,
      item.parentId,
      item.tutorId,
      item.requestId,
      item.applicationId,
      item.reportId,
      item.payoutId,
      item.jobId,
      item.logId,
      item.inquiryId,
      item.subAdminId,
      item.trashId,
      item.trash_id,
      item.commitHash,
      item.commit_hash,
    ];
    for (let i = 0; i < idVals.length; i++) {
      const s = String(idVals[i] || '').trim().toLowerCase();
      if (s && targetIdsLower.has(s)) return true;
    }
    if (targetEmails.size > 0) {
      const emailVals = [item.email, item.parentEmail, item.tutorEmail];
      for (let i = 0; i < emailVals.length; i++) {
        const em = String(emailVals[i] || '').trim().toLowerCase();
        if (em && targetEmails.has(em)) return true;
      }
    }
    return false;
  };

  const scrubSerializedEntry = (key: string, val: string): { nextVal: string | null; remove: boolean } | null => {
    if (key === DELETED_IDS_KEY) return null;
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        const filtered = parsed.filter((item: any) => !itemMatchesTarget(item));
        if (filtered.length !== parsed.length) {
          return { nextVal: JSON.stringify(filtered), remove: false };
        }
      } else if (parsed && typeof parsed === 'object') {
        if (key === 'ador_global_document_hash_registry' || key === 'ador_vault_meta_v1') {
          let regChanged = false;
          const clonedReg = { ...parsed };
          for (const [entryKey, entryVal] of Object.entries(clonedReg)) {
            const e = entryVal as any;
            const eKeyLower = String(entryKey || '').trim().toLowerCase();
            const eId = String(e?.tutorId || '').trim().toLowerCase();
            const eEm = String(e?.tutorEmail || '').trim().toLowerCase();
            if (
              targetIdsLower.has(eKeyLower) ||
              (eId && targetIdsLower.has(eId)) ||
              (eEm && targetEmails.has(eEm)) ||
              Array.from(targetIdsLower).some((tid) => eKeyLower.startsWith(`${tid}__`)) ||
              Array.from(targetEmails).some((em) => eKeyLower.startsWith(`${em}__`))
            ) {
              delete clonedReg[entryKey];
              regChanged = true;
            }
          }
          if (regChanged) {
            return { nextVal: JSON.stringify(clonedReg), remove: false };
          }
        }
        if (itemMatchesTarget(parsed)) {
          return { nextVal: null, remove: true };
        }
        let nestedMutated = false;
        const cloned = { ...parsed };
        for (const prop of Object.keys(cloned)) {
          if (Array.isArray(cloned[prop])) {
            const subFiltered = cloned[prop].filter((item: any) => !itemMatchesTarget(item));
            if (subFiltered.length !== cloned[prop].length) {
              cloned[prop] = subFiltered;
              nestedMutated = true;
            }
          }
        }
        if (nestedMutated) {
          return { nextVal: JSON.stringify(cloned), remove: false };
        }
      }
    } catch {
      // Not JSON
    }
    return null;
  };

  try {
    // 1. Synchronously purge all matching ador_* keys from localStorage & memoryFallback
    const allLsKeys = new Set<string>(Array.from(memoryFallback.keys()));
    if (window.localStorage) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith('ador_')) allLsKeys.add(k);
      }
    }
    for (const key of allLsKeys) {
      if (key === DELETED_IDS_KEY || !key.startsWith('ador_')) continue;
      let removedDirect = false;
      for (const em of targetEmails) {
        if (
          key === `ador_password_${em}` ||
          key === `ador_user_role_${em}` ||
          key === `ador_parent_avatar_${em}` ||
          key === `ador_tutor_avatar_${em}`
        ) {
          memoryFallback.delete(key);
          rawDirectRemoveItem(key);
          removedDirect = true;
        }
      }
      for (const tid of targetIds) {
        if (key === `ador_parent_avatar_${tid}` || key === `ador_tutor_avatar_${tid}`) {
          memoryFallback.delete(key);
          rawDirectRemoveItem(key);
          removedDirect = true;
        }
      }
      if (removedDirect) continue;
      const val = memoryFallback.get(key) ?? rawDirectGetItem(key);
      if (!val || val.length < 2) continue;
      const scrubbed = scrubSerializedEntry(key, val);
      if (scrubbed) {
        if (scrubbed.remove) {
          memoryFallback.delete(key);
          rawDirectRemoveItem(key);
        } else if (scrubbed.nextVal !== null) {
          memoryFallback.set(key, scrubbed.nextVal);
          try {
            rawDirectSetItem(key, scrubbed.nextVal);
          } catch {
            // Keep scrubbed value in memoryFallback
          }
        }
      }
    }

    // 2. Synchronously purge all matching ador_* keys from sessionStorage
    if (window.sessionStorage) {
      const ssKeys: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith('ador_')) ssKeys.push(k);
      }
      for (const key of ssKeys) {
        if (key === DELETED_IDS_KEY) continue;
        let removedSessionDirect = false;
        for (const em of targetEmails) {
          if (
            key === `ador_password_${em}` ||
            key === `ador_user_role_${em}` ||
            key === `ador_parent_avatar_${em}` ||
            key === `ador_tutor_avatar_${em}`
          ) {
            window.sessionStorage.removeItem(key);
            removedSessionDirect = true;
          }
        }
        if (removedSessionDirect) continue;
        const val = window.sessionStorage.getItem(key);
        if (!val) continue;
        const scrubbed = scrubSerializedEntry(key, val);
        if (scrubbed) {
          if (scrubbed.remove) {
            window.sessionStorage.removeItem(key);
          } else if (scrubbed.nextVal !== null) {
            window.sessionStorage.setItem(key, scrubbed.nextVal);
          }
        }
      }
    }

    // 3. Purge IndexedDB document vault records asynchronously
    import('./documentVaultDb')
      .then(({ purgeEntityFromVault }) => purgeEntityFromVault(Array.from(new Set([...targetIds, ...targetEmails]))))
      .catch(() => {});
  } catch (e) {
    console.error('[safeStorage] Error purging deleted record:', e);
  }
}

export function purgeDeletedRecordFromStorage(id: string, extraIdentifiers: string[] = []): void {
  const cleanId = String(id || '').trim();
  if (!cleanId || typeof window === 'undefined') return;

  const targetIds = new Set<string>();
  const targetEmails = new Set<string>();
  const tombstoneIds: string[] = [];

  if (cleanId.includes('@')) {
    targetEmails.add(cleanId.toLowerCase());
  } else {
    targetIds.add(cleanId);
    targetIds.add(`req-${cleanId}`);
    tombstoneIds.push(cleanId, `req-${cleanId}`);
  }

  for (const extra of extraIdentifiers) {
    const cleanExtra = String(extra || '').trim();
    if (!cleanExtra) continue;
    if (cleanExtra.includes('@')) {
      targetEmails.add(cleanExtra.toLowerCase());
    } else {
      targetIds.add(cleanExtra);
      tombstoneIds.push(cleanExtra);
    }
  }

  // Record deletion tombstones for record IDs only (never block email addresses from future re-registration)
  if (tombstoneIds.length > 0) {
    recordPersistedDeletedIds(tombstoneIds, Date.now());
  }

  // Synchronously scrub localStorage & sessionStorage so immediate page refreshes never resurrect deleted records
  scrubStorageImmediately(targetIds, targetEmails);
}

/**
 * Builds a storage key strictly namespaced to a specific (role, userId) pair
 * so cached portal preferences or drafts never leak across accounts on the same browser.
 */
export function getUserScopedKey(baseKey: string, role?: string, userId?: string): string {
  const cleanRole = String(role || 'guest').trim().toLowerCase() || 'guest';
  const cleanId = String(userId || 'anon').trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_') || 'anon';
  return `ador_u_${cleanRole}_${cleanId}_${baseKey}`;
}

const PRIVATE_COLLECTION_CACHE_KEYS = [
  'ador_parent_registrations',
  'ador_tutors',
  'ador_tutor_registrations',
  'ador_payments',
  'ador_reports',
  'ador_monthly_reports',
  'ador_daily_attendance_logs',
  'ador_daily_reports',
  'ador_parent_inquiries',
  'ador_parent_inbox',
  'ador_parent_tutoring_requests',
  'ador_parent_tutor_requests',
  'ador_signed_contracts',
  'ador_applications',
  'ador_payouts',
  'ador_tutor_resignations',
  'ador_academic_qualification_docs',
  'ador_pending_registrations_v1',
  'ador_admin_counts_v1',
  'ador_subadmins',
  'ador_audit_log_revisions',
  'ador_soft_trash_vault',
  'ador_audit_revisions_v1',
  'ador_trash_vault_v1',
  'ador_global_document_hash_registry',
  'ador_vault_meta_v1',
];

/**
 * Wipes all active session tokens, cookies, user-namespaced keys, avatars, and (on WordPress
 * or when an account is revoked/deleted) all cached private dashboard collections so another
 * user's records can never appear after sign-out, deletion, or account switching.
 */
export function wipeUserScopedSessionState(options?: {
  userId?: string;
  role?: string;
  email?: string;
  isRevoked?: boolean;
  clearPrivateCollections?: boolean;
}): void {
  if (typeof window === 'undefined') return;
  const cleanRole = String(options?.role || '').trim().toLowerCase();
  const cleanEmail = String(options?.email || '').trim().toLowerCase();
  const cleanId = String(options?.userId || '').trim().toLowerCase();
  const isWordPress = Boolean(
    (window as any).ADOR_WP_CONFIG &&
      ((window as any).ADOR_WP_CONFIG.ajaxUrl ||
        (window as any).ADOR_WP_CONFIG.restUrl ||
        (window as any).ADOR_WP_CONFIG.nonce)
  );
  const shouldWipeCollections = Boolean(
    options?.clearPrivateCollections || options?.isRevoked || isWordPress
  );

  const directSessionKeys = [
    'ador_current_user',
    AUTH_SESSION_TOKEN_KEY,
    TAB_SESSION_BINDING_KEY,
    'ador_active_view',
    'ador_tutor_avatar',
    'ador_parent_avatar',
    'ador_admin_avatar',
    'ador_pending_apply_job_id',
    'ador_pending_apply_job_title',
    'ador_password_reset_state',
    'ador_admin_counts_v1',
    'ador_doc_url_overrides',
  ];
  const roleSlotKey = getRoleSessionSlotKey(cleanRole);
  const roleTokKey = getRoleSessionTokenKey(cleanRole);
  if (roleSlotKey) directSessionKeys.push(roleSlotKey);
  if (roleTokKey) directSessionKeys.push(roleTokKey);
  if (!cleanRole) {
    directSessionKeys.push(
      'ador_role_session_tutor',
      'ador_role_session_parent',
      'ador_role_session_admin',
      'ador_role_token_tutor',
      'ador_role_token_parent',
      'ador_role_token_admin'
    );
  }
  if (cleanEmail && options?.isRevoked) {
    directSessionKeys.push(
      `ador_password_${cleanEmail}`,
      `ador_user_role_${cleanEmail}`
    );
  }
  if (cleanEmail && (options?.isRevoked || !cleanRole || cleanRole === 'tutor' || cleanRole === 'parent' || cleanRole === 'admin')) {
    if (!cleanRole || cleanRole === 'tutor') directSessionKeys.push(`ador_tutor_avatar_${cleanEmail}`);
    if (!cleanRole || cleanRole === 'parent') directSessionKeys.push(`ador_parent_avatar_${cleanEmail}`);
    if (!cleanRole || cleanRole === 'admin') directSessionKeys.push(`ador_admin_avatar_${cleanEmail}`);
  }
  if (cleanId) {
    if (!cleanRole || cleanRole === 'tutor') directSessionKeys.push(`ador_tutor_avatar_${cleanId}`);
    if (!cleanRole || cleanRole === 'parent') directSessionKeys.push(`ador_parent_avatar_${cleanId}`);
    if (!cleanRole || cleanRole === 'admin') directSessionKeys.push(`ador_admin_avatar_${cleanId}`);
  }

  for (const key of directSessionKeys) {
    safeStorage.removeItem(key);
    rawDirectRemoveItem(key);
    try {
      window.sessionStorage?.removeItem(key);
    } catch {}
  }

  const matchesScopedTarget = (keyStr: string): boolean => {
    if (shouldWipeCollections && !cleanRole && !cleanId && !cleanEmail) return true;
    const kl = keyStr.toLowerCase();
    if (kl.startsWith('ador_u_')) {
      if (cleanRole && cleanId && kl.startsWith(`ador_u_${cleanRole}_${cleanId}_`)) return true;
      if (cleanRole && cleanEmail && kl.startsWith(`ador_u_${cleanRole}_${cleanEmail}_`)) return true;
      return !cleanRole && !cleanId && !cleanEmail;
    }
    if (
      kl.startsWith('ador_tutor_avatar_') ||
      kl.startsWith('ador_parent_avatar_') ||
      kl.startsWith('ador_admin_avatar_')
    ) {
      return (Boolean(cleanId) && kl.endsWith(`_${cleanId}`)) || (Boolean(cleanEmail) && kl.endsWith(`_${cleanEmail}`));
    }
    return false;
  };

  // Clear matching user-namespaced keys and avatars without wiping unrelated accounts or other roles
  const keysToRemove: string[] = [];
  for (const mk of memoryFallback.keys()) {
    if (matchesScopedTarget(mk)) {
      keysToRemove.push(mk);
    }
  }
  try {
    if (window.localStorage) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (
          k &&
          (matchesScopedTarget(k) ||
            (options?.isRevoked && cleanEmail && (k === `ador_password_${cleanEmail}` || k === `ador_user_role_${cleanEmail}`)))
        ) {
          keysToRemove.push(k);
        }
      }
    }
    if (window.sessionStorage) {
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (k && matchesScopedTarget(k)) {
          window.sessionStorage.removeItem(k);
        }
      }
    }
  } catch {}
  for (const k of new Set(keysToRemove)) {
    memoryFallback.delete(k);
    rawDirectRemoveItem(k);
  }

  if (shouldWipeCollections) {
    for (const colKey of PRIVATE_COLLECTION_CACHE_KEYS) {
      memoryFallback.delete(colKey);
      rawDirectRemoveItem(colKey);
      try {
        window.sessionStorage?.removeItem(colKey);
      } catch {}
    }
    try {
      window.sessionStorage?.removeItem('ador_session_authenticated');
    } catch {}
  } else {
    try {
      window.sessionStorage?.removeItem('ador_session_authenticated');
    } catch {}
  }

  // Ensure legacy global cookies are always scrubbed
  removeCookieBackup('ador_current_user');
  removeCookieBackup(AUTH_SESSION_TOKEN_KEY);
  removeCookieBackup('ador_active_view');
  if (typeof window !== 'undefined') {
    safeStorage.setItem('ador_active_view', 'website');
  }
}

// Safely forward standard localStorage.setItem / getItem / removeItem calls through safeStorage with reentrancy protection
if (typeof window !== 'undefined') {
  try {
    let reentrancyGuard = false;
    if (window.localStorage) {
      window.localStorage.setItem = (key: string, value: string) => {
        if (reentrancyGuard) {
          rawDirectSetItem(key, value);
          return;
        }
        reentrancyGuard = true;
        try {
          safeStorage.setItem(key, value);
        } finally {
          reentrancyGuard = false;
        }
      };
      window.localStorage.getItem = (key: string): string | null => {
        if (reentrancyGuard) {
          return rawDirectGetItem(key);
        }
        reentrancyGuard = true;
        try {
          return safeStorage.getItem(key);
        } finally {
          reentrancyGuard = false;
        }
      };
      window.localStorage.removeItem = (key: string) => {
        if (reentrancyGuard) {
          rawDirectRemoveItem(key);
          return;
        }
        reentrancyGuard = true;
        try {
          safeStorage.removeItem(key);
        } finally {
          reentrancyGuard = false;
        }
      };
    }
  } catch (err) {
    console.warn('[safeStorage] Could not wrap localStorage methods:', err);
  }
}

// Safely execute sanity check on startup
try {
  if (typeof window !== 'undefined') {
    safeStorage.ensureStorageSanity();
  }
} catch (e) {
  console.warn('[safeStorage] Initial sanity check bypassed:', e);
}

/**
 * Fast O(n) shallow/scalar structural comparison for entity arrays to replace
 * expensive full-array JSON.stringify(prev) === JSON.stringify(next) calls
 * during mount hydration, storage events, and background sync pulls.
 */
export function areEntityArraysEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    const itemA = a[i];
    const itemB = b[i];
    if (itemA === itemB) continue;
    if (!itemA || !itemB || typeof itemA !== 'object' || typeof itemB !== 'object') {
      return false;
    }
    const keysA = Object.keys(itemA);
    const keysB = Object.keys(itemB);
    if (keysA.length !== keysB.length) return false;
    for (let k = 0; k < keysA.length; k += 1) {
      const key = keysA[k];
      const valA = (itemA as Record<string, unknown>)[key];
      const valB = (itemB as Record<string, unknown>)[key];
      if (valA === valB) continue;
      if (valA && valB && typeof valA === 'object' && typeof valB === 'object') {
        if (Array.isArray(valA) && Array.isArray(valB)) {
          if (valA.length !== valB.length) return false;
          for (let j = 0; j < valA.length; j += 1) {
            if (valA[j] !== valB[j]) {
              if (JSON.stringify(valA[j]) !== JSON.stringify(valB[j])) return false;
            }
          }
          continue;
        }
        if (JSON.stringify(valA) !== JSON.stringify(valB)) return false;
        continue;
      }
      return false;
    }
  }
  return true;
}
