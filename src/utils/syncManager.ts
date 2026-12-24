// Multi-Tab & Real-Time Cross-Device Synchronization Utility
// Uses BroadcastChannel API + Server-Sent Events (SSE) + Unified REST Database Sync
import {
  safeStorage,
  getPersistedDeletedIds,
  recordPersistedDeletedIds,
  removePersistedDeletedIds,
  isRecordDeletedByMap,
  wipeUserScopedSessionState,
  normalizeSessionRole,
  readTabSessionBinding,
  readRoleSessionState,
  writeRoleSessionState,
  getRoleSessionToken,
  clearRoleSessionState,
} from './safeStorage';
import { getCachedVaultRecord, resolveVaultDataUrlAsync, saveFileRecordToVault, uploadBinaryFileToServer } from './documentVaultDb';
import { normalizeSequentialId, compareBySequentialId, extractSequentialNumericId } from './idGenerator';

export interface SyncEventPayload {
  key: string;
  value: any;
  timestamp: number;
}

type SyncEventCallback = (event: SyncEventPayload) => void;

const DOC_URL_FIELDS = [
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

const rehydrateVaultPointersInItem = (item: any): any => {
  if (!item || typeof item !== 'object') return item;
  let mutated = false;
  const copy: Record<string, any> = { ...item };
  const ownerId = String(item.id || '').trim();
  const ownerEmail = item.email || item.parentEmail || item.tutorEmail;
  const deletedDocs = copy.deletedDocFields && typeof copy.deletedDocFields === 'object' ? copy.deletedDocFields : {};

  for (const field of DOC_URL_FIELDS) {
    if (deletedDocs[field] === true) {
      if (copy[field] !== '') {
        copy[field] = '';
        mutated = true;
      }
      continue;
    }
    const val = copy[field];
    if (
      typeof val === 'string' &&
      val.startsWith('data:') &&
      !val.startsWith('data:image/svg+xml') &&
      val.length > 2048 &&
      ownerId
    ) {
      const isPdf = val.startsWith('data:application/pdf');
      const ext = isPdf ? 'pdf' : 'png';
      const mime = isPdf ? 'application/pdf' : 'image/png';
      const fileName = copy.documentMeta?.[field]?.name || `${ownerId}_${field}.${ext}`;
      saveFileRecordToVault(
        ownerId,
        field,
        {
          name: fileName,
          type: mime,
          size: Math.round((val.length * 3) / 4),
          dataUrl: val,
          uploadedAt: copy.documentMeta?.[field]?.uploadedAt || new Date().toISOString(),
          tutorId: ownerId,
          tutorEmail: ownerEmail,
          docField: field,
        },
        ownerEmail
      ).catch(() => {});
      copy.documentMeta = {
        ...(copy.documentMeta && typeof copy.documentMeta === 'object' ? copy.documentMeta : {}),
        [field]: {
          ...(copy.documentMeta?.[field] || {}),
          id: `${ownerId}_${field}`,
          name: fileName,
          type: mime,
          status: item.status || 'Attached',
        },
      };
      mutated = true;
    } else if (typeof val === 'string' && val.startsWith('vault://')) {
      const cached = getCachedVaultRecord(ownerId, field, ownerEmail);
      if (cached?.dataUrl && !cached.dataUrl.startsWith('vault://')) {
        copy[field] = cached.dataUrl;
        mutated = true;
      } else {
        copy[field] = '';
        mutated = true;
      }
    }
  }
  return mutated ? copy : item;
};

const rehydrateVaultPointersInList = (list: any[]): any[] => {
  if (!Array.isArray(list)) return list;
  let anyChanged = false;
  const result = list.map((item) => {
    const next = rehydrateVaultPointersInItem(item);
    if (next !== item) anyChanged = true;
    return next;
  });
  return anyChanged ? result : list;
};

export const isDailyReportPending = (log: any): boolean => {
  if (!log || typeof log !== 'object') return false;
  const id = String(log.id || '').trim();
  if (id === 'att-1' || id === 'att-2') return false;
  const status = String(log.status || '').trim().toLowerCase();
  if (status === 'rejected' || status === 'declined' || status === 'deleted' || log.deletedAt) {
    return false;
  }
  const explicitUnverified =
    log.verified === false ||
    log.verified === 0 ||
    String(log.verified ?? '').trim().toLowerCase() === 'false' ||
    String(log.verified ?? '').trim() === '0';
  const explicitUnreviewed =
    log.reviewed === false ||
    log.reviewed === 0 ||
    String(log.reviewed ?? '').trim().toLowerCase() === 'false' ||
    String(log.reviewed ?? '').trim() === '0';
  if (
    status === '' ||
    status === 'pending' ||
    status === 'pending_review' ||
    status === 'pending_admin' ||
    status === 'submitted' ||
    status === 'unverified'
  ) {
    return true;
  }
  if (explicitUnverified || explicitUnreviewed) {
    return true;
  }
  if (status === 'verified' || status === 'approved') {
    return false;
  }
  return true;
};

export const computeDailyReportsCounts = (
  logs: any[],
  deletedMap: Record<string, number> = getPersistedDeletedIds()
): {
  totalCount: number;
  pendingCount: number;
  verifiedCount: number;
  cleanLogs: any[];
} => {
  const cleanLogs: any[] = [];
  let pendingCount = 0;
  let verifiedCount = 0;
  if (Array.isArray(logs)) {
    for (const log of logs) {
      if (!log || typeof log !== 'object') continue;
      const id = String(log.id || '').trim();
      if (id === 'att-1' || id === 'att-2') continue;
      if (isRecordDeletedByMap(log, deletedMap)) continue;
      const status = String(log.status || '').trim().toLowerCase();
      if (status === 'deleted' || log.deletedAt) continue;
      cleanLogs.push(log);
      if (isDailyReportPending(log)) {
        pendingCount += 1;
      } else if (
        status === 'verified' ||
        status === 'approved' ||
        (log.verified === true && status !== 'rejected' && status !== 'declined')
      ) {
        verifiedCount += 1;
      }
    }
  }
  return {
    totalCount: cleanLogs.length,
    pendingCount,
    verifiedCount,
    cleanLogs,
  };
};

const STORAGE_KEY_TO_STATE_PROP: Record<string, string> = {
  ador_payments: 'payments',
  ador_tutors: 'tutors',
  ador_jobs: 'jobs',
  ador_applications: 'applications',
  ador_reports: 'reports',
  ador_parent_registrations: 'parents',
  ador_tutor_registrations: 'tutorRegistrations',
  ador_subadmins: 'subAdmins',
  ador_tutor_payouts: 'payouts',
  ador_daily_attendance_logs: 'dailyAttendanceLogs',
  ador_parent_tutoring_requests: 'parentTutorRequests',
  ador_parent_inquiries: 'parentInquiries',
  ador_tutor_resignations: 'tutorResignations',
  ador_academic_qualification_docs: 'academicQualificationDocs',
  ador_signed_contracts: 'signedContracts',
  ador_educational_blog_posts: 'educationalBlogPosts',
  ador_audit_log_revisions: 'auditHistory',
  ador_soft_trash_vault: 'trashVault',
};

const STATE_PROP_TO_STORAGE_KEY: Record<string, string> = Object.entries(
  STORAGE_KEY_TO_STATE_PROP
).reduce((acc, [storageKey, prop]) => {
  acc[prop] = storageKey;
  return acc;
}, {} as Record<string, string>);

export const resolveSameOriginWpEndpoint = (configuredUrl: unknown, fallbackRelativePath: string): string => {
  if (typeof window === 'undefined' || !window.location?.origin) {
    return fallbackRelativePath;
  }
  const origin = window.location.origin;
  if (typeof configuredUrl === 'string' && configuredUrl.trim()) {
    try {
      const parsed = new URL(configuredUrl.trim(), origin);
      if (parsed.pathname && parsed.pathname !== '/') {
        return `${parsed.pathname}${parsed.search}`;
      }
    } catch {
      // Fall through to fallbackRelativePath
    }
  }
  return fallbackRelativePath;
};

const NO_CACHE_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'Pragma': 'no-cache',
};

export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 3500,
  externalSignal?: AbortSignal
): Promise<Response> {
  if (typeof AbortController === 'undefined') {
    return Promise.race([
      fetch(url, init),
      new Promise<Response>((_, reject) =>
        setTimeout(() => reject(new Error(`Request timeout after ${timeoutMs}ms`)), timeoutMs)
      ),
    ]);
  }
  const controller = new AbortController();
  const onExternalAbort = () => {
    try {
      controller.abort();
    } catch {}
  };
  if (externalSignal) {
    if (externalSignal.aborted) {
      onExternalAbort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }
  const timerId = setTimeout(() => {
    try {
      controller.abort();
    } catch {}
  }, timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function fetchWithTimeoutSafe(
  url: string,
  init: RequestInit = {},
  timeoutMs = 3500,
  externalSignal?: AbortSignal
): Promise<Response | null> {
  try {
    return await fetchWithTimeout(url, init, timeoutMs, externalSignal);
  } catch {
    return null;
  }
}

export const getRestEndpoints = (): {
  isWordPress: boolean;
  restUrl: string;
  ajaxUrl: string;
  stateUrl: string;
  syncUrl: string;
  uploadUrl: string;
  credUrl: string;
  deleteItemUrl: string;
  approveTutorUrl: string;
  normalizeSequencesUrl: string;
  deleteAuditUrl: string;
  dailyReportsCountUrl: string;
  sseUrl: string;
  headers: Record<string, string>;
} => {
  let wpConfig = typeof window !== 'undefined' ? (window as any).ADOR_WP_CONFIG : null;
  if (!wpConfig && typeof document !== 'undefined') {
    const wpConfigMeta = document.querySelector('meta[name="ador-wp-config"]');
    const rawConfig = wpConfigMeta?.getAttribute('content');
    if (rawConfig) {
      try {
        wpConfig = JSON.parse(rawConfig);
        (window as any).ADOR_WP_CONFIG = wpConfig;
      } catch {
        // Ignore malformed meta tag
      }
    }
  }
  const isWordPress = Boolean(wpConfig && (wpConfig.ajaxUrl || wpConfig.restUrl || wpConfig.syncUrl));
  const baseRest = resolveSameOriginWpEndpoint(wpConfig?.restUrl, '/wp-json/adortutorial/v1/').replace(/\/?$/, '/');
  const ajaxUrl = resolveSameOriginWpEndpoint(wpConfig?.ajaxUrl, '/wp-admin/admin-ajax.php');
  if (wpConfig) {
    wpConfig.restUrl = baseRest;
    wpConfig.ajaxUrl = ajaxUrl;
  }
  const headers: Record<string, string> = { ...NO_CACHE_HEADERS };
  return {
    isWordPress,
    restUrl: baseRest,
    ajaxUrl,
    stateUrl: `${baseRest}sync`,
    syncUrl: `${baseRest}sync`,
    uploadUrl: `${baseRest}upload`,
    credUrl: `${baseRest}credentials`,
    deleteItemUrl: `${baseRest}delete-item`,
    approveTutorUrl: `${baseRest}approve-tutor`,
    normalizeSequencesUrl: `${baseRest}normalize-sequences`,
    deleteAuditUrl: `${baseRest}delete-audit`,
    dailyReportsCountUrl: `${baseRest}daily-reports/count`,
    sseUrl: '/api/events',
    headers,
  };
};

function resolveActiveTabSessionIdentity(roleHint?: string, userIdHint?: string, emailHint?: string): {
  role: string;
  userId: string;
  email: string;
  token: string;
} {
  let role = normalizeSessionRole(roleHint) || '';
  let userId = String(userIdHint || '').trim();
  let email = String(emailHint || '').trim().toLowerCase();
  if (typeof window !== 'undefined') {
    const binding = readTabSessionBinding();
    if (binding && (!role || binding.role === role)) {
      if (!role) role = normalizeSessionRole(binding.role) || '';
      if (!userId && binding.userId) userId = binding.userId;
      if (!email && binding.email) email = binding.email;
    }
    try {
      const rawUser = safeStorage.getItem('ador_current_user');
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        const parsedRole = normalizeSessionRole(parsed?.role) || '';
        if (parsedRole && (!role || parsedRole === role)) {
          if (!role) role = parsedRole;
          if (!userId && parsed?.id) userId = String(parsed.id).trim();
          if (!email && parsed?.email) email = String(parsed.email).trim().toLowerCase();
        }
      }
    } catch {}
    if (role && (!userId || !email)) {
      const roleSlot = readRoleSessionState(role);
      if (roleSlot?.user) {
        if (!userId && roleSlot.user.id) userId = String(roleSlot.user.id).trim();
        if (!email && roleSlot.user.email) email = String(roleSlot.user.email).trim().toLowerCase();
      }
    }
  }
  const token = role ? getRoleSessionToken(role) : '';
  return {
    role: role || 'guest',
    userId,
    email,
    token,
  };
}

function getScopedSessionHeaders(
  baseHeaders: Record<string, string>,
  roleHint?: string,
  userIdHint?: string,
  emailHint?: string
): Record<string, string> {
  const ident = resolveActiveTabSessionIdentity(roleHint, userIdHint, emailHint);
  const out: Record<string, string> = { ...baseHeaders };
  if (ident.role && ident.role !== 'guest') {
    out['X-Ador-Session-Role'] = ident.role;
  }
  if (ident.token) {
    out['X-Ador-Session-Token'] = ident.token;
  }
  if (ident.userId && ident.userId !== 'guest') {
    out['X-Ador-User-Id'] = ident.userId;
  }
  return out;
}

export async function uploadDataUrlToServer(
  dataUrl: string,
  fileNameHint?: string,
  options?: { previousUrl?: string; category?: string; entityId?: string; email?: string; role?: string }
): Promise<string> {
  if (
    !dataUrl ||
    typeof dataUrl !== 'string' ||
    !dataUrl.startsWith('data:') ||
    dataUrl.startsWith('data:image/svg+xml') ||
    dataUrl.length < 256 ||
    typeof window === 'undefined'
  ) {
    return dataUrl;
  }
  try {
    // Convert data: URL to binary Blob and upload via FormData (uploadBinaryFileToServer) first
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx !== -1) {
      const header = dataUrl.slice(0, commaIdx);
      const b64 = dataUrl.slice(commaIdx + 1);
      const mimeMatch = header.match(/^data:([^;]+);base64$/i);
      if (mimeMatch) {
        const mime = mimeMatch[1].toLowerCase();
        const ext = mime.includes('pdf')
          ? 'pdf'
          : mime.includes('png')
          ? 'png'
          : mime.includes('webp')
          ? 'webp'
          : 'jpg';
        const binStr = atob(b64);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) {
          bytes[i] = binStr.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mime });
        const uploaded = await uploadBinaryFileToServer(
          blob,
          fileNameHint || `ador_doc_${Date.now()}.${ext}`,
          options
        );
        if (uploaded.url && !uploaded.url.startsWith('blob:') && !uploaded.url.startsWith('data:')) {
          const clean = uploaded.url.trim();
          return clean.includes('?v=') || clean.includes('&v=') ? clean : `${clean}${clean.includes('?') ? '&' : '?'}v=${Date.now()}`;
        }
      }
    }

    const { isWordPress, uploadUrl, ajaxUrl, headers } = getRestEndpoints();
    const cb = Date.now();
    const body = JSON.stringify({
      dataUrl,
      fileName: fileNameHint,
      previousUrl: options?.previousUrl,
      category: options?.category,
      entityId: options?.entityId,
      tutorId: options?.entityId,
      email: options?.email,
      role: options?.role,
    });
    const uploadTargets = isWordPress
      ? [
          `${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_upload_file&_t=${cb}`,
          `${uploadUrl}${uploadUrl.includes('?') ? '&' : '?'}_t=${cb}`,
          `/api/upload?_t=${cb}`,
        ]
      : [
          `/api/upload?_t=${cb}`,
          `${uploadUrl}${uploadUrl.includes('?') ? '&' : '?'}_t=${cb}`,
        ];
    for (const targetUrl of uploadTargets) {
      const res = await fetchWithTimeoutSafe(
        targetUrl,
        {
          method: 'POST',
          headers,
          body,
          cache: 'no-store',
          credentials: 'same-origin',
        },
        5000
      );
      if (res && res.ok) {
        const data = await res.json().catch(() => null);
        const inner = data?.data && typeof data.data === 'object' ? data.data : data;
        if (inner && typeof inner.url === 'string' && inner.url.trim()) {
          const cleanUrl = inner.url.trim().split('?')[0];
          return `${cleanUrl}?v=${Date.now()}`;
        }
      }
    }
  } catch {
    // Fallback to inline dataUrl
  }
  return dataUrl;
}

const isServerUploadUrl = (val: unknown): boolean =>
  typeof val === 'string' &&
  !val.startsWith('/uploads/') &&
  (val.startsWith('/api/uploads/') ||
    val.startsWith('/wp-json/ador/v1/uploads/') ||
    val.startsWith('/wp-json/adortutorial/v1/uploads/') ||
    val.includes('/wp-content/uploads/') ||
    val.includes('/ador-portal-uploads/') ||
    val.includes('action=ador_stream_upload') ||
    val.startsWith('https://') ||
    val.startsWith('http://'));

const isGenuineBinaryDataUrl = (val: unknown): val is string =>
  typeof val === 'string' &&
  (isServerUploadUrl(val) ||
    val.startsWith('data:application/pdf') ||
    val.startsWith('data:application/octet-stream') ||
    (val.startsWith('data:image/') && !val.startsWith('data:image/svg+xml')));

const isPlaceholderSvgUrl = (val: unknown): boolean =>
  typeof val === 'string' &&
  (val.startsWith('data:image/svg+xml') || val.startsWith('/uploads/'));

const PROFILE_PHOTO_FIELD_KEYS = new Set([
  'avatarUrl',
  'profilePictureUrl',
  'profilePhotoUrl',
  'photoUrl',
  'photo',
  'avatar',
  'profileImage',
]);

const mergeRecordPreservingDataUrls = (older: any, newer: any): any => {
  const merged: Record<string, any> = { ...older, ...newer };
  const olderTime = Number(older?.updatedAt || 0);
  const newerTime = Number(newer?.updatedAt || 0);
  const mergedDeletedDocs: Record<string, boolean> = {
    ...(older?.deletedDocFields && typeof older.deletedDocFields === 'object' ? older.deletedDocFields : {}),
    ...(newer?.deletedDocFields && typeof newer.deletedDocFields === 'object' ? newer.deletedDocFields : {}),
  };
  if (Object.keys(mergedDeletedDocs).length > 0) {
    merged.deletedDocFields = mergedDeletedDocs;
  }
  for (const k of Object.keys(older || {})) {
    if (PROFILE_PHOTO_FIELD_KEYS.has(k)) {
      continue;
    }
    const oldVal = older[k];
    const newVal = newer[k];
    if (mergedDeletedDocs[k] === true) {
      if (isGenuineBinaryDataUrl(newVal) && newer?.deletedDocFields?.[k] === false) {
        merged.deletedDocFields[k] = false;
        merged[k] = newVal;
      } else {
        merged[k] = '';
      }
      continue;
    }
    // If older already holds a compact server-side upload URL and newer has a heavy inline data: URL with the same or older timestamp, keep the compact server URL
    if (
      isServerUploadUrl(oldVal) &&
      typeof newVal === 'string' &&
      newVal.startsWith('data:') &&
      newVal.length > 256 &&
      newerTime <= olderTime
    ) {
      merged[k] = oldVal;
    } else if (isGenuineBinaryDataUrl(oldVal) && !isGenuineBinaryDataUrl(newVal)) {
      if (newerTime >= olderTime && k in newer && (newVal === '' || newVal === null) && newer?.deletedDocFields?.[k]) {
        merged[k] = '';
      } else {
        merged[k] = oldVal;
      }
    } else if (
      typeof oldVal === 'string' &&
      oldVal.startsWith('data:') &&
      !isPlaceholderSvgUrl(oldVal) &&
      (!newVal ||
        (typeof newVal === 'string' &&
          (newVal.startsWith('vault://') || isPlaceholderSvgUrl(newVal))))
    ) {
      merged[k] = oldVal;
    } else if (isPlaceholderSvgUrl(merged[k])) {
      merged[k] = '';
    }
  }

  // Keep all profile photo alias fields strictly synchronized to the newer record's valid photo
  const pickValidPhoto = (rec: any): string => {
    for (const c of [
      rec?.avatarUrl,
      rec?.profilePictureUrl,
      rec?.profilePhotoUrl,
      rec?.photoUrl,
      rec?.photo,
      rec?.avatar,
      rec?.profileImage,
    ]) {
      if (
        typeof c === 'string' &&
        c.trim() !== '' &&
        !c.trim().startsWith('vault://') &&
        !c.trim().startsWith('unsplash.com') &&
        !isPlaceholderSvgUrl(c.trim())
      ) {
        return c.trim();
      }
    }
    return '';
  };
  const newerAvatar = pickValidPhoto(newer);
  const olderAvatar = pickValidPhoto(older);
  const bestAvatar = newerTime >= olderTime ? (newerAvatar || olderAvatar) : (olderAvatar || newerAvatar);
  if (bestAvatar) {
    if (
      'avatarUrl' in merged ||
      'profilePictureUrl' in merged ||
      'profilePhotoUrl' in merged ||
      'photoUrl' in merged ||
      'photo' in merged ||
      'avatar' in merged ||
      'profileImage' in merged
    ) {
      merged.avatarUrl = bestAvatar;
      merged.profilePictureUrl = bestAvatar;
      merged.profilePhotoUrl = bestAvatar;
      merged.photoUrl = bestAvatar;
      merged.photo = bestAvatar;
      merged.avatar = bestAvatar;
      merged.profileImage = bestAvatar;
    }
  }
  if (older?.documents || newer?.documents) {
    merged.documents = {
      ...(older?.documents && typeof older.documents === 'object' ? older.documents : {}),
      ...(newer?.documents && typeof newer.documents === 'object' ? newer.documents : {}),
    };
  }
  if (older?.documentMeta || newer?.documentMeta) {
    merged.documentMeta = {
      ...(older?.documentMeta && typeof older.documentMeta === 'object' ? older.documentMeta : {}),
      ...(newer?.documentMeta && typeof newer.documentMeta === 'object' ? newer.documentMeta : {}),
    };
  }
  if (older?.signedContractSnapshot && !newer?.signedContractSnapshot) {
    merged.signedContractSnapshot = older.signedContractSnapshot;
  }
  if (older?.signedContractHtml && !newer?.signedContractHtml) {
    merged.signedContractHtml = older.signedContractHtml;
  }
  if (older?.monthlySalary && !newer?.monthlySalary) {
    merged.monthlySalary = older.monthlySalary;
  }
  if (older?.viewFormat && !newer?.viewFormat) {
    merged.viewFormat = older.viewFormat;
  }
  if (older?.signatureMode && !newer?.signatureMode) {
    merged.signatureMode = older.signatureMode;
  }
  if (older?.typedSignature && !newer?.typedSignature) {
    merged.typedSignature = older.typedSignature;
  }
  if (older?.signedAgreement || newer?.signedAgreement) {
    const oldSa = older?.signedAgreement && typeof older.signedAgreement === 'object' ? older.signedAgreement : null;
    const newSa = newer?.signedAgreement && typeof newer.signedAgreement === 'object' ? newer.signedAgreement : null;
    if (oldSa || newSa) {
      merged.signedAgreement = {
        ...(oldSa || {}),
        ...(newSa || {}),
        signedContractSnapshot: newSa?.signedContractSnapshot || oldSa?.signedContractSnapshot,
        signedContractHtml: newSa?.signedContractHtml || oldSa?.signedContractHtml,
        signatureDataUrl:
          (newSa?.signatureDataUrl && isGenuineBinaryDataUrl(newSa.signatureDataUrl)) ||
          !oldSa?.signatureDataUrl
            ? newSa?.signatureDataUrl || oldSa?.signatureDataUrl || ''
            : oldSa.signatureDataUrl,
        contractPdfUrl: newSa?.contractPdfUrl || oldSa?.contractPdfUrl,
        monthlySalary: newSa?.monthlySalary || oldSa?.monthlySalary,
        viewFormat: newSa?.viewFormat || oldSa?.viewFormat,
        signatureMode: newSa?.signatureMode || oldSa?.signatureMode,
        typedSignature: newSa?.typedSignature || oldSa?.typedSignature,
      };
    }
  }

  return merged;
};

const SYNC_BLOCKED_MOCK_EMAILS = new Set([
  'tutor03@gmail.com',
  'tutor0@gmail.com',
  'sarah.j@example.com',
  'david.c@example.com',
  'elena.r@example.com',
]);

const ACCOUNT_DEDUPE_COLLECTIONS = new Set([
  'parents',
  'tutors',
  'tutorRegistrations',
  'subAdmins',
]);

const getItemEmailIdentity = (item: any): string => {
  if (!item || typeof item !== 'object') return '';
  if (
    item.jobId ||
    item.parentId ||
    item.tutorId ||
    'parentId' in item ||
    'tutorId' in item ||
    'jobId' in item ||
    'reference' in item ||
    'screenshotUrl' in item ||
    'receiptUrl' in item
  ) {
    return '';
  }
  const idStr = String(item.id || '').trim().toLowerCase();
  if (
    idStr.startsWith('req-') ||
    idStr.startsWith('pay-') ||
    idStr.startsWith('app-') ||
    idStr.startsWith('rep-') ||
    idStr.startsWith('inq-') ||
    idStr.startsWith('sc-') ||
    idStr.startsWith('att-') ||
    idStr.startsWith('payout-') ||
    idStr.startsWith('res-')
  ) {
    return '';
  }
  const isTutorOrParentAccount =
    item.specialties !== undefined ||
    item.qualificationTier !== undefined ||
    item.profileStatus !== undefined ||
    item.accreditationStatus !== undefined ||
    item.role === 'tutor' ||
    item.role === 'parent' ||
    item.parentFullName !== undefined;
  if (
    !isTutorOrParentAccount &&
    (item.amount !== undefined ||
      item.totalHours !== undefined ||
      item.teachingHours !== undefined ||
      item.hours !== undefined ||
      item.message !== undefined ||
      item.reason !== undefined)
  ) {
    return '';
  }
  const em = String(item.email || item.parentEmail || item.tutorEmail || '').trim().toLowerCase();
  if (!em || em === 'parent@adortutorial.com' || em === 'tutor@adortutorial.com') return '';
  return em;
};

const isBlockedMockItem = (item: any): boolean => {
  if (!item || typeof item !== 'object') return false;
  const anyEmail = String(item.email || item.parentEmail || item.tutorEmail || '').trim().toLowerCase();
  if (anyEmail && SYNC_BLOCKED_MOCK_EMAILS.has(anyEmail)) return true;
  const idStr = String(item.id || item.tutorId || '').trim().toLowerCase();
  if (idStr === 'tutor03' || idStr === 'tutor0' || idStr === 'tutor03@gmail.com') return true;
  const nameStr = String(item.fullName || item.name || '').trim().toLowerCase();
  if (nameStr === 'i love it' || nameStr === 'henok tadesse') return true;
  if (item.isMock === true || item.mock === true) return true;
  return false;
};

const isAutoGeneratedIntakePayment = (item: any): boolean => {
  if (!item || typeof item !== 'object') return false;
  const monthStr = String(item.month || '').trim().toLowerCase();
  const notesStr = String(item.adminNotes || '').trim().toLowerCase();
  const idStr = String(item.id || '').trim();
  const refStr = String(item.reference || '').trim().toUpperCase();
  if (monthStr === 'initial placement' || monthStr.includes('initial placement')) return true;
  if (notesStr.startsWith('19-point intake for ')) return true;
  if (/^pay-AP\d+$/i.test(idStr)) return true;
  if (refStr.startsWith('INTAKE-') && (!monthStr || monthStr === 'initial placement')) return true;
  return false;
};

const generateSequentialMergeId = (
  baseKey: string,
  existingItems: any[],
  deletedIds: Record<string, number> = {}
): string => {
  const isJob = /^JOB/i.test(baseKey);
  const isTutor = /^AT/i.test(baseKey);
  const isParent = /^AP/i.test(baseKey);
  const seqPrefix: 'AP' | 'AT' | 'JOB' | null = isJob ? 'JOB' : isTutor ? 'AT' : isParent ? 'AP' : null;
  const usedNums = new Set<number>();
  if (seqPrefix && Array.isArray(existingItems)) {
    for (const item of existingItems) {
      if (!item || isBlockedMockItem(item) || isRecordDeletedByMap(item, deletedIds)) continue;
      if (item.deletedAt || item.isDeleted || item.deleted || String(item.status || '').trim().toLowerCase() === 'deleted') {
        continue;
      }
      const val = extractSequentialNumericId(item?.id, seqPrefix);
      if (val !== Number.MAX_SAFE_INTEGER && val > 0) {
        usedNums.add(val);
      }
    }
  }
  let candidate = 1;
  while (usedNums.has(candidate)) {
    candidate++;
  }
  const nextSuffix = String(candidate).padStart(3, '0');
  if (seqPrefix) return `${seqPrefix}${nextSuffix}`;
  return `${baseKey}-${nextSuffix}`;
};

const mergeArraysById = (
  remoteList: any[],
  localList: any[],
  deletedIds: Record<string, number> = {},
  collectionKey?: string
): any[] => {
  const safeRemote = Array.isArray(remoteList) ? remoteList : [];
  const safeLocal = Array.isArray(localList) ? localList : [];
  const allowEmailDedupe = collectionKey ? ACCOUNT_DEDUPE_COLLECTIONS.has(collectionKey) : false;
  const map = new Map<string, any>();

  const insertOrMerge = (rawItem: any, isIncomingRemote: boolean) => {
    if (!rawItem || typeof rawItem !== 'object') return;
    if (isBlockedMockItem(rawItem)) return;
    let key = String(
      rawItem.id || rawItem.trashId || rawItem.trash_id || rawItem.commitHash || rawItem.commit_hash || rawItem.email || ''
    ).trim();
    if (!key) return;

    if (isRecordDeletedByMap(rawItem, deletedIds)) return;

    const incomingEmail = allowEmailDedupe ? getItemEmailIdentity(rawItem) : '';
    const isSuperAdminRecord =
      key === 'admin-super-1' ||
      String(rawItem.designation || '').toLowerCase() === 'super_admin' ||
      String(rawItem.role || '').toLowerCase() === 'super_admin';

    if (isSuperAdminRecord) {
      key = 'admin-super-1';
    } else if (allowEmailDedupe && incomingEmail) {
      // Check if this exact user email already exists in the map under a canonical/de-collided ID
      for (const [existingKey, existingVal] of map.entries()) {
        if (getItemEmailIdentity(existingVal) === incomingEmail) {
          key = existingKey;
          break;
        }
      }
    }

    const prev = map.get(key);
    if (!prev) {
      map.set(key, rawItem.id === key ? rawItem : { ...rawItem, id: key });
      return;
    }

    const prevEmail = allowEmailDedupe ? getItemEmailIdentity(prev) : '';
    // De-collide sequentially if two distinct users (different emails) were assigned the same ID (e.g. AT001 or AP001) on different devices
    if (allowEmailDedupe && !isSuperAdminRecord && prevEmail && incomingEmail && prevEmail !== incomingEmail) {
      const newKey = generateSequentialMergeId(key, Array.from(map.values()), deletedIds);
      const decollidedItem = { ...rawItem, id: newKey };
      map.set(newKey, decollidedItem);
      return;
    }

    const prevTime = Number(prev.updatedAt || 0);
    const incTime = Number(rawItem.updatedAt || 0);
    let mergedItem: any;
    if (isIncomingRemote) {
      if (prevTime > incTime) {
        mergedItem = mergeRecordPreservingDataUrls(rawItem, prev);
      } else {
        mergedItem = mergeRecordPreservingDataUrls(prev, rawItem);
      }
    } else {
      if (incTime >= prevTime) {
        mergedItem = mergeRecordPreservingDataUrls(prev, rawItem);
      } else {
        mergedItem = mergeRecordPreservingDataUrls(rawItem, prev);
      }
    }
    if (mergedItem && mergedItem.id && mergedItem.id !== key) {
      mergedItem = { ...mergedItem, id: key };
    }
    map.set(key, mergedItem);
  };

  for (const item of safeRemote) {
    insertOrMerge(item, true);
  }
  for (const item of safeLocal) {
    insertOrMerge(item, false);
  }

  const getRecordSortTimestamp = (rec: any): number => {
    if (!rec || typeof rec !== 'object') return 0;
    const cAt = Number(rec.createdAt || 0);
    const uAt = Number(rec.updatedAt || 0);
    let sAt = 0;
    const dateStr = rec.submittedAt || rec.appliedDate || rec.date;
    if (typeof dateStr === 'string' && dateStr) {
      const parsed = Date.parse(dateStr);
      if (!Number.isNaN(parsed)) sAt = parsed;
    }
    return Math.max(cAt, uAt, sAt);
  };

  const values = Array.from(map.values());
  if (collectionKey === 'parents') {
    return values.sort((a, b) => compareBySequentialId(a, b, 'AP'));
  }
  if (collectionKey === 'tutors' || collectionKey === 'tutorRegistrations') {
    return values.sort((a, b) => compareBySequentialId(a, b, 'AT'));
  }
  return values.sort((a, b) => getRecordSortTimestamp(b) - getRecordSortTimestamp(a));
};

class CrossTabSyncManager {
  private channel: BroadcastChannel | null = null;
  private listeners: Set<SyncEventCallback> = new Set();
  private readonly channelName = 'ador_realtime_sync_channel';
  private lastBroadcastHash: Map<string, string> = new Map();
  private lastServerPulledHash: Map<string, string> = new Map();
  private sseSource: EventSource | null = null;
  private pullInFlight = false;
  private inFlightPullPromise: Promise<boolean> | null = null;
  private inFlightPullKey = '';
  private pullAbortController: AbortController | null = null;
  private consecutivePullFailures = 0;
  private nextAllowedPullAt = 0;
  private hasInitialPullCompleted = false;
  private lastServerRevision = 0;
  private lastPullCompletedAt = 0;
  private readonly clientId = `client-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  private pushDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingPushPayload: Record<string, any> = {};
  private inFlightPushPayload: Record<string, any> = {};
  private deletedIds: Record<string, number> = getPersistedDeletedIds();
  private pollIntervalId: ReturnType<typeof setInterval> | null = null;
  private activeMutations = 0;
  private mutationEpoch = 0;
  private lastMutationCompletedAt = 0;
  private activeDashboardRole = '';
  private activeDashboardTab = '';
  private fetchedAdminTabs: Set<string> = new Set();
  private cachedAdminCounts: Record<string, number> = (() => {
    try {
      const raw = safeStorage.getItem('ador_admin_counts_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return {};
  })();

  constructor() {
    this.deletedIds = getPersistedDeletedIds();
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.channel = new BroadcastChannel(this.channelName);
        this.channel.onmessage = (event) => {
          if (event.data && event.data.type === 'STATE_UPDATE') {
            if (event.data.key === 'ador_deleted_ids' && event.data.value && typeof event.data.value === 'object') {
              this.deletedIds = recordPersistedDeletedIds(event.data.value);
              return;
            }
            this.notifyListeners(event.data.key, event.data.value);
          }
        };
      } catch (e) {
        console.warn('BroadcastChannel initialization failed, falling back to storage events:', e);
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key && event.newValue) {
          try {
            const parsed = JSON.parse(event.key && event.newValue ? event.newValue : 'null');
            if (parsed !== null) {
              if (event.key === 'ador_deleted_ids' && typeof parsed === 'object' && !Array.isArray(parsed)) {
                this.deletedIds = recordPersistedDeletedIds(parsed);
                return;
              }
              this.notifyListeners(event.key, parsed);
            }
          } catch {
            // Ignore non-JSON storage items
          }
        }
      });

      // Debounced revalidation on visibilitychange, window focus, pageshow, and network reconnect
      const handleVisibilityOrFocusRevalidate = () => {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
        if (this.activeMutations > 0) return;
        if (this.activeDashboardRole === 'admin') {
          void this.fetchDailyReportsCount(true);
        }
        const now = Date.now();
        if (now < this.nextAllowedPullAt) return;
        if (this.hasInitialPullCompleted && now - this.lastPullCompletedAt < 8000) return;
        this.pullUnifiedStateFromServer(false);
      };
      window.addEventListener('focus', handleVisibilityOrFocusRevalidate);
      window.addEventListener('pageshow', handleVisibilityOrFocusRevalidate);
      window.addEventListener('online', handleVisibilityOrFocusRevalidate);
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', handleVisibilityOrFocusRevalidate);
      }

      // Deferred fallback initial fetch only if App.tsx has not already initiated a scoped pull
      setTimeout(() => {
        if (!this.hasInitialPullCompleted && !this.pullInFlight && this.lastPullCompletedAt === 0) {
          this.pullUnifiedStateFromServer(false);
        }
      }, 600);

      // Fast cross-device polling every 12s while visible (paused cleanly when tab is hidden)
      let pollTickCount = 0;
      this.pollIntervalId = setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
        if (this.activeMutations > 0) return;
        if (Date.now() < this.nextAllowedPullAt) return;
        pollTickCount += 1;
        const isDashboardOpen =
          this.activeDashboardRole === 'admin' ||
          this.activeDashboardRole === 'parent' ||
          this.activeDashboardRole === 'tutor';
        if (this.activeDashboardRole === 'admin') {
          void this.fetchDailyReportsCount(true);
        }
        if (!isDashboardOpen && pollTickCount % 2 !== 0) return;
        this.pullUnifiedStateFromServer(false);
      }, 12000);

      const { isWordPress } = getRestEndpoints();
      if (!isWordPress) {
        this.initRealtimeStream();
      }
    }
  }

  private initRealtimeStream() {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
    try {
      const { sseUrl } = getRestEndpoints();
      this.sseSource = new EventSource(sseUrl);

      this.sseSource.addEventListener('connected', (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data || '{}');
          if (!this.hasInitialPullCompleted || (data.lastUpdated && data.lastUpdated > this.lastServerRevision)) {
            this.pullUnifiedStateFromServer(true);
          }
        } catch {
          this.pullUnifiedStateFromServer(true);
        }
      });

      const handleRemoteMutationEvent = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data || '{}');
          if (data.sourceClientId && data.sourceClientId === this.clientId) {
            return;
          }
          this.pullUnifiedStateFromServer(true);
        } catch {
          this.pullUnifiedStateFromServer(true);
        }
      };

      this.sseSource.addEventListener('state_updated', handleRemoteMutationEvent);
      this.sseSource.addEventListener('USER_REGISTERED', handleRemoteMutationEvent);
      this.sseSource.addEventListener('DESK_STATE_UPDATED', handleRemoteMutationEvent);

      this.sseSource.addEventListener('credentials_updated', () => {
        this.pullUnifiedStateFromServer(true);
      });

      this.sseSource.onerror = () => {
        // EventSource automatically reconnects
      };
    } catch {
      // Fallback when SSE is not supported by host
    }
  }

  public isHydrated(): boolean {
    return this.hasInitialPullCompleted;
  }

  public isMutationActive(): boolean {
    return this.activeMutations > 0;
  }

  public getLastPullAt(): number {
    return this.lastPullCompletedAt;
  }

  public getAdminCounts(): Record<string, number> {
    return this.cachedAdminCounts;
  }

  public setDashboardContext(view: string, deskTab?: string): void {
    const normalizedRole = view === 'website' ? 'guest' : String(view || '').trim().toLowerCase();
    const normalizedTab = String(deskTab || '').trim().toLowerCase();
    if (this.activeDashboardRole && this.activeDashboardRole !== normalizedRole) {
      this.lastServerRevision = 0;
      this.fetchedAdminTabs.clear();
      this.consecutivePullFailures = 0;
      this.nextAllowedPullAt = 0;
      if (this.pullAbortController) {
        try {
          this.pullAbortController.abort();
        } catch {}
      }
    }
    this.activeDashboardRole = normalizedRole;
    this.activeDashboardTab = normalizedTab;
  }

  public resetCachesForSessionChange(): void {
    this.mutationEpoch += 1;
    this.lastServerRevision = 0;
    this.lastPullCompletedAt = 0;
    this.consecutivePullFailures = 0;
    this.nextAllowedPullAt = 0;
    this.hasInitialPullCompleted = false;
    this.fetchedAdminTabs.clear();
    this.cachedAdminCounts = {};
    this.pendingPushPayload = {};
    this.inFlightPushPayload = {};
    this.pullInFlight = false;
    this.inFlightPullPromise = null;
    this.inFlightPullKey = '';
    if (this.pushDebounceTimer) {
      clearTimeout(this.pushDebounceTimer);
      this.pushDebounceTimer = null;
    }
    if (this.pullAbortController) {
      try {
        this.pullAbortController.abort();
      } catch {}
      this.pullAbortController = null;
    }
  }

  public async pullScopedTabData(tab: string, include?: string): Promise<boolean> {
    const cleanTab = String(tab || '').trim().toLowerCase();
    const defaultIncludeMap: Record<string, string> = {
      blog: 'educationalBlogPosts',
      daily_reports: 'dailyAttendanceLogs,parents',
      qualifications: 'academicQualificationDocs,tutors',
    };
    const resolvedInclude = String(include || defaultIncludeMap[cleanTab] || '').trim();
    if (!cleanTab && !resolvedInclude) return false;
    const cacheKey = `${cleanTab}|${resolvedInclude}`;
    if (this.fetchedAdminTabs.has(cacheKey) && Date.now() - this.lastPullCompletedAt < 15000) {
      return true;
    }
    const ok = await this.pullUnifiedStateFromServer(true, {
      tab: cleanTab,
      include: resolvedInclude || undefined,
      skipSince: true,
    });
    if (ok && cacheKey) {
      this.fetchedAdminTabs.add(cacheKey);
    }
    return ok;
  }

  private dailyCountInFlight: Promise<{
    pendingCount: number;
    verifiedCount: number;
    totalCount: number;
  } | null> | null = null;

  public async fetchDailyReportsCount(includeLogs = true): Promise<{
    pendingCount: number;
    verifiedCount: number;
    totalCount: number;
  } | null> {
    if (typeof window === 'undefined') return null;
    if (this.dailyCountInFlight) return this.dailyCountInFlight;

    const run = (async () => {
      try {
        const { isWordPress, ajaxUrl, dailyReportsCountUrl, headers } = getRestEndpoints();
        const t = Date.now();
        const rand = Math.random().toString(36).slice(2, 7);
        const inc = includeLogs ? '1' : '0';
        const reqHeaders = {
          ...getScopedSessionHeaders(headers, 'admin'),
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
          Pragma: 'no-cache',
        };
        const candidates = isWordPress
          ? [
              ...(ajaxUrl
                ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_daily_reports_count&t=${t}&_r=${rand}&includeLogs=${inc}`]
                : []),
              `${dailyReportsCountUrl}${dailyReportsCountUrl.includes('?') ? '&' : '?'}t=${t}&_r=${rand}&includeLogs=${inc}`,
            ]
          : [`/api/daily-reports/count?t=${t}&_r=${rand}&includeLogs=${inc}`];

        for (const url of candidates) {
          const res = await fetchWithTimeoutSafe(
            url,
            {
              method: 'GET',
              headers: reqHeaders,
              cache: 'no-store',
              credentials: 'same-origin',
            },
            3000
          );
          if (!res || !res.ok) continue;
          const parsed = await res.json().catch(() => null);
          const inner = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
          if (!inner || typeof inner !== 'object') continue;

          if (inner.deletedIds && typeof inner.deletedIds === 'object') {
            this.deletedIds = recordPersistedDeletedIds(inner.deletedIds);
          }

          let pendingCount = Number(
            inner.dailyReportsPendingCount ??
              inner.toVerifyCount ??
              inner.counts?.dailyReportsPendingCount ??
              inner.counts?.toVerifyCount ??
              0
          );
          let verifiedCount = Number(
            inner.dailyReportsVerifiedCount ?? inner.counts?.dailyReportsVerifiedCount ?? 0
          );
          let totalCount = Number(
            inner.totalCount ?? inner.counts?.dailyReportsTotalCount ?? inner.counts?.dailyAttendanceLogs ?? 0
          );

          const serverLogsRaw = Array.isArray(inner.dailyAttendanceLogs)
            ? inner.dailyAttendanceLogs
            : Array.isArray(inner.dailyReports)
            ? inner.dailyReports
            : null;

          if (serverLogsRaw && this.activeMutations === 0) {
            const deletedMap = { ...getPersistedDeletedIds(), ...this.deletedIds };
            const cleanRemote = serverLogsRaw.filter(
              (l: any) =>
                l &&
                typeof l === 'object' &&
                l.id !== 'att-1' &&
                l.id !== 'att-2' &&
                !isRecordDeletedByMap(l, deletedMap) &&
                String(l.status || '').toLowerCase() !== 'deleted' &&
                !l.deletedAt
            );
            let existingLocal: any[] = [];
            try {
              const rawLocal = safeStorage.getItem('ador_daily_attendance_logs');
              if (rawLocal) {
                const parsedLocal = JSON.parse(rawLocal);
                if (Array.isArray(parsedLocal)) existingLocal = parsedLocal;
              }
            } catch {}

            // Authoritatively prefer server status for logs present on server while never dropping brand-new unsynced local drafts
            const remoteIds = new Set(
              cleanRemote.map((item: any) => String(item?.id || '').trim().toLowerCase()).filter(Boolean)
            );
            const unsyncedLocalOnly = existingLocal.filter((item: any) => {
              if (!item || typeof item !== 'object') return false;
              const cid = String(item.id || '').trim().toLowerCase();
              return (
                cid &&
                cid !== 'att-1' &&
                cid !== 'att-2' &&
                !remoteIds.has(cid) &&
                !isRecordDeletedByMap(item, deletedMap) &&
                Date.now() - Number(item.updatedAt || 0) < 15000
              );
            });
            const merged = [...cleanRemote, ...unsyncedLocalOnly].sort(
              (a, b) => Number(b?.updatedAt || 0) - Number(a?.updatedAt || 0)
            );
            const computed = computeDailyReportsCounts(merged, deletedMap);
            pendingCount = computed.pendingCount;
            verifiedCount = computed.verifiedCount;
            totalCount = computed.totalCount;

            const serialized = JSON.stringify(computed.cleanLogs);
            if (safeStorage.getItem('ador_daily_attendance_logs') !== serialized) {
              safeStorage.setItem('ador_daily_attendance_logs', serialized);
              this.notifyListeners('ador_daily_attendance_logs', computed.cleanLogs);
            }
          }

          this.cachedAdminCounts = {
            ...this.cachedAdminCounts,
            ...(inner.counts && typeof inner.counts === 'object' ? inner.counts : {}),
            dailyAttendanceLogs: totalCount,
            dailyReportsTotalCount: totalCount,
            dailyReportsPendingCount: pendingCount,
            toVerifyCount: pendingCount,
            dailyReportsVerifiedCount: verifiedCount,
          };
          try {
            safeStorage.setItem('ador_admin_counts_v1', JSON.stringify(this.cachedAdminCounts));
            window.dispatchEvent(new CustomEvent('ador_admin_counts_updated', { detail: this.cachedAdminCounts }));
          } catch {}

          return { pendingCount, verifiedCount, totalCount };
        }
      } catch {
        // Ignore transient network errors during background badge refresh
      }
      return null;
    })();

    this.dailyCountInFlight = run;
    try {
      return await run;
    } finally {
      if (this.dailyCountInFlight === run) {
        this.dailyCountInFlight = null;
      }
    }
  }

  private beginMutation(): void {
    this.activeMutations += 1;
    this.mutationEpoch += 1;
    if (this.pullAbortController) {
      try {
        this.pullAbortController.abort();
      } catch {}
    }
  }

  private endMutation(): void {
    this.activeMutations = Math.max(0, this.activeMutations - 1);
    this.mutationEpoch += 1;
    this.lastMutationCompletedAt = Date.now();
  }

  public async pullUnifiedStateFromServer(
    force = false,
    options?: { tab?: string; include?: string; skipSince?: boolean }
  ): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    if (this.activeMutations > 0) {
      return false;
    }
    const now = Date.now();
    if (!force) {
      if (now < this.nextAllowedPullAt) return false;
      if (this.hasInitialPullCompleted) {
        if (now - this.lastMutationCompletedAt < 1200 || now - this.lastPullCompletedAt < 3000) {
          return false;
        }
      }
    }
    const requestKey = `${this.activeDashboardRole}|${options?.tab || this.activeDashboardTab || ''}|${options?.include || ''}|${force ? 'f' : 's'}`;
    if (this.pullInFlight && this.inFlightPullPromise) {
      if (this.inFlightPullKey === requestKey || !force) {
        return this.inFlightPullPromise;
      }
      if (this.pullAbortController) {
        try {
          this.pullAbortController.abort();
        } catch {}
      }
    }

    const perfStart = typeof performance !== 'undefined' && performance.now ? performance.now() : 0;
    this.pullInFlight = true;
    this.inFlightPullKey = requestKey;
    const isFirstPull = !this.hasInitialPullCompleted;
    const pullEpoch = this.mutationEpoch;
    const abortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    this.pullAbortController = abortController;

    const runPromise = (async (): Promise<boolean> => {
      try {
        const { isWordPress, syncUrl, ajaxUrl, headers } = getRestEndpoints();
        const cb = Date.now();
        const rand = Math.random().toString(36).slice(2, 7);
        const tabIdentity = resolveActiveTabSessionIdentity(
          this.activeDashboardRole && this.activeDashboardRole !== 'guest' ? this.activeDashboardRole : undefined
        );
        const roleParam = tabIdentity.role || this.activeDashboardRole || 'guest';
        const userIdParam = tabIdentity.userId;
        const emailParam = tabIdentity.email;

        const activeTab = (options?.tab || this.activeDashboardTab || (roleParam === 'admin' ? 'parent_desk' : '')).trim();
        const sincePart =
          !force && !options?.skipSince && this.lastServerRevision > 0
            ? `&since=${encodeURIComponent(String(this.lastServerRevision))}`
            : '';
        const adminScopePart =
          roleParam === 'admin'
            ? `&scoped=1${activeTab ? `&tab=${encodeURIComponent(activeTab)}` : ''}${options?.include ? `&include=${encodeURIComponent(options.include)}` : ''}`
            : '';
        const forcePart = force ? '&force=1' : '';

        const metaOnlyPart = roleParam === 'admin' || roleParam === 'tutor' ? '&metaOnly=1' : '';
        const sessionToken = tabIdentity.token || '';
        const tokenPart = sessionToken ? `&token=${encodeURIComponent(sessionToken)}` : '';
        const reqHeadersWithToken = getScopedSessionHeaders(headers, roleParam, userIdParam, emailParam);
        const scopeQs = `&role=${encodeURIComponent(roleParam)}${userIdParam ? `&userId=${encodeURIComponent(userIdParam)}` : ''}${emailParam ? `&email=${encodeURIComponent(emailParam)}` : ''}${tokenPart}${sincePart}${adminScopePart}${metaOnlyPart}${forcePart}`;

        const getCandidates: Array<{ url: string; reqHeaders: Record<string, string> }> = isWordPress
          ? [
              ...(ajaxUrl
                ? [
                    {
                      url: `${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_get_state&_t=${cb}&_r=${rand}${scopeQs}`,
                      reqHeaders: reqHeadersWithToken,
                    },
                  ]
                : []),
              {
                url: `${syncUrl}${syncUrl.includes('?') ? '&' : '?'}_t=${cb}&_r=${rand}${scopeQs}`,
                reqHeaders: reqHeadersWithToken,
              },
            ]
          : [
              {
                url: `/api/state?_t=${cb}&_r=${rand}${scopeQs}`,
                reqHeaders: reqHeadersWithToken,
              },
              {
                url: `${syncUrl}${syncUrl.includes('?') ? '&' : '?'}_t=${cb}&_r=${rand}${scopeQs}`,
                reqHeaders: reqHeadersWithToken,
              },
            ];

        let res: Response | null = null;
        let rawData: any = null;
        const pullStartedAt = Date.now();
        for (let idx = 0; idx < getCandidates.length; idx += 1) {
          const cand = getCandidates[idx];
          if (abortController?.signal.aborted) break;
          if (idx > 0 && Date.now() - pullStartedAt >= 3800) break;
          const candidateTimeout = idx === 0 ? 3000 : 2000;
          const candidateRes = await fetchWithTimeoutSafe(
            cand.url,
            {
              method: 'GET',
              headers: cand.reqHeaders,
              cache: 'no-store',
              credentials: 'same-origin',
            },
            candidateTimeout,
            abortController?.signal
          );
          if (candidateRes && (candidateRes.status === 401 || candidateRes.status === 403 || candidateRes.status === 410)) {
            const errParsed = await candidateRes.json().catch(() => null);
            const errData = errParsed?.data && typeof errParsed.data === 'object' ? errParsed.data : errParsed;
            const expRole =
              normalizeSessionRole(errData?.role || roleParam) ||
              (roleParam === 'parent' ? 'parent' : 'tutor');
            if (errData?.accountDeleted === true || candidateRes.status === 410) {
              this.hasInitialPullCompleted = true;
              if (expRole === 'parent' || expRole === 'tutor') {
                dispatchAccountExpiredEvent(expRole, emailParam, userIdParam);
              }
              return false;
            }
            if (
              errData?.sessionRevoked === true ||
              errData?.code === 'session_mismatch' ||
              errData?.code === 'session_revoked' ||
              roleParam === 'parent' ||
              roleParam === 'tutor'
            ) {
              this.hasInitialPullCompleted = true;
              if (expRole === 'parent' || expRole === 'tutor' || expRole === 'admin') {
                dispatchSessionResetEvent(expRole, emailParam, userIdParam, errData?.error || errData?.reason);
              }
              return false;
            }
          }
          if (candidateRes && candidateRes.ok) {
            const parsed = await candidateRes.json().catch(() => null);
            if (abortController?.signal.aborted || this.activeMutations > 0 || this.mutationEpoch !== pullEpoch) {
              return false;
            }
            if (parsed && typeof parsed === 'object') {
              res = candidateRes;
              rawData = parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data) ? parsed.data : parsed;
              break;
            }
          }
        }
        if (abortController?.signal.aborted || this.activeMutations > 0 || this.mutationEpoch !== pullEpoch) return false;
        if (!res || !rawData) {
          this.consecutivePullFailures = Math.min(this.consecutivePullFailures + 1, 5);
          const backoffMs = Math.min(60000, 4000 * Math.pow(2, this.consecutivePullFailures - 1));
          this.nextAllowedPullAt = Date.now() + backoffMs;
          return false;
        }

        // Guard against stale or cross-account response overwriting the current tab's authenticated user
        if (roleParam === 'parent' || roleParam === 'tutor') {
          try {
            const liveRaw = safeStorage.getItem('ador_current_user');
            if (!liveRaw) return false;
            const liveUser = JSON.parse(liveRaw);
            const liveEmail = String(liveUser?.email || '').trim().toLowerCase();
            const liveRole = normalizeSessionRole(liveUser?.role) || '';
            const liveId = String(liveUser?.id || '').trim();
            if (
              liveRole !== roleParam ||
              (emailParam && liveEmail && liveEmail !== emailParam) ||
              (userIdParam && liveId && liveId !== userIdParam)
            ) {
              return false;
            }
            const respRole = rawData.role ? normalizeSessionRole(rawData.role) : '';
            if (respRole && respRole !== roleParam) {
              dispatchSessionResetEvent(roleParam, emailParam, userIdParam, 'role_mismatch');
              return false;
            }
            if (roleParam === 'parent' && Array.isArray(rawData.parents) && rawData.parents.length === 1 && emailParam) {
              const pEm = String(rawData.parents[0]?.email || '').trim().toLowerCase();
              if (pEm && pEm !== emailParam) {
                dispatchSessionResetEvent('parent', emailParam, userIdParam, 'account_mismatch');
                return false;
              }
            }
          } catch {
            return false;
          }
        }

        const data = rawData;
        this.consecutivePullFailures = 0;
        this.nextAllowedPullAt = 0;
        this.lastPullCompletedAt = Date.now();

        if (perfStart && typeof console !== 'undefined' && console.debug) {
          console.debug(
            `[AdorPerf] pull(${requestKey}) ${Math.round(performance.now() - perfStart)}ms`
          );
        }

        if (data.accountDeleted === true) {
          this.hasInitialPullCompleted = true;
          const expRole: 'parent' | 'tutor' =
            data.role === 'parent' || roleParam === 'parent' ? 'parent' : 'tutor';
          dispatchAccountExpiredEvent(expRole, emailParam, userIdParam);
          return false;
        }
        if (data.sessionRevoked === true) {
          this.hasInitialPullCompleted = true;
          const expRole =
            normalizeSessionRole(data.role || roleParam) ||
            (roleParam === 'parent' ? 'parent' : 'tutor');
          if (expRole === 'parent' || expRole === 'tutor' || expRole === 'admin') {
            dispatchSessionResetEvent(expRole, emailParam, userIdParam, data.reason || 'session_revoked');
          }
          return false;
        }

        if (data.unchanged === true) {
          this.hasInitialPullCompleted = true;
          return true;
        }

        if (abortController?.signal.aborted || this.activeMutations > 0 || this.mutationEpoch !== pullEpoch) {
          return false;
        }
        this.hasInitialPullCompleted = true;
        if (roleParam === 'admin' && activeTab) {
          this.fetchedAdminTabs.add(`${activeTab}|${options?.include || ''}`);
        }
        this.applyAuthoritativeServerState(data, isFirstPull || force);
        return true;
      } catch {
        this.consecutivePullFailures = Math.min(this.consecutivePullFailures + 1, 5);
        const backoffMs = Math.min(60000, 4000 * Math.pow(2, this.consecutivePullFailures - 1));
        this.nextAllowedPullAt = Date.now() + backoffMs;
        return false;
      } finally {
        if (this.pullAbortController === abortController) {
          this.pullInFlight = false;
          this.inFlightPullPromise = null;
          this.inFlightPullKey = '';
          this.pullAbortController = null;
        }
      }
    })();

    this.inFlightPullPromise = runPromise;
    return runPromise;
  }

  private applyAuthoritativeServerState(rawData: any, forceWrite = false): void {
    if (!rawData || typeof rawData !== 'object') return;
    const baseData = rawData.data && typeof rawData.data === 'object' && !Array.isArray(rawData.data) ? rawData.data : rawData;
    const central =
      baseData.centralRecords && typeof baseData.centralRecords === 'object' ? baseData.centralRecords : {};
    const data = { ...central, ...baseData };

    if (typeof data.lastUpdated === 'number') {
      this.lastServerRevision = data.lastUpdated;
    }

    const mergedCountPatch: Record<string, number> = {
      ...(data.counts && typeof data.counts === 'object' ? data.counts : {}),
    };
    if (data.dailyReportsPendingCount !== undefined) {
      mergedCountPatch.dailyReportsPendingCount = Number(data.dailyReportsPendingCount);
    }
    if (data.toVerifyCount !== undefined) {
      mergedCountPatch.toVerifyCount = Number(data.toVerifyCount);
    }
    if (data.dailyReportsVerifiedCount !== undefined) {
      mergedCountPatch.dailyReportsVerifiedCount = Number(data.dailyReportsVerifiedCount);
    }
    if (Object.keys(mergedCountPatch).length > 0) {
      this.cachedAdminCounts = { ...this.cachedAdminCounts, ...mergedCountPatch };
      try {
        safeStorage.setItem('ador_admin_counts_v1', JSON.stringify(this.cachedAdminCounts));
        window.dispatchEvent(new CustomEvent('ador_admin_counts_updated', { detail: this.cachedAdminCounts }));
      } catch {}
    }

    if (Array.isArray(data.unmarkedDeletedIds) && data.unmarkedDeletedIds.length > 0) {
      const cleanUnmark = data.unmarkedDeletedIds.map((u: any) => String(u || '').trim()).filter(Boolean);
      if (cleanUnmark.length > 0) {
        this.unmarkDeletedIds(cleanUnmark);
      }
    }

    this.deletedIds = { ...getPersistedDeletedIds(), ...this.deletedIds };
    if (data.deletedIds && typeof data.deletedIds === 'object') {
      const mergedDeleted: Record<string, number> = { ...this.deletedIds };
      for (const [dKey, dTs] of Object.entries(data.deletedIds)) {
        const cleanK = String(dKey || '').trim();
        const numTs = Number(dTs || 0);
        if (cleanK && numTs > 0) {
          mergedDeleted[cleanK] = Math.max(Number(mergedDeleted[cleanK] || 0), numTs);
        }
      }
      this.deletedIds = recordPersistedDeletedIds(mergedDeleted);
      try {
        safeStorage.setItem('ador_deleted_ids', JSON.stringify(this.deletedIds));
      } catch {}
    }

    // Never let a stale local tombstone hide an active server-confirmed tutor/parent whose approval/restoration timestamp is newer
    const activeRecoveryIds: string[] = [];
    for (const pool of [data.tutors, data.tutorRegistrations, data.parents]) {
      if (!Array.isArray(pool)) continue;
      for (const rec of pool) {
        if (!rec || typeof rec !== 'object' || rec.deletedAt || String(rec.status || '').toLowerCase() === 'deleted') {
          continue;
        }
        const recId = String(rec.id || '').trim();
        const recEmail = String(rec.email || '').trim().toLowerCase();
        const recFreshTs = Math.max(Number(rec.restoredAt || 0), Number(rec.approvedAt || 0));
        if (recFreshTs <= 0) continue;
        if (recId && Number(this.deletedIds[recId] || 0) > 0 && recFreshTs > Number(this.deletedIds[recId] || 0)) {
          activeRecoveryIds.push(recId);
        }
        if (recEmail && Number(this.deletedIds[recEmail] || 0) > 0 && recFreshTs > Number(this.deletedIds[recEmail] || 0)) {
          activeRecoveryIds.push(recEmail);
        }
      }
    }
    if (activeRecoveryIds.length > 0) {
      this.unmarkDeletedIds(activeRecoveryIds);
    }

    if (data.deletedAccounts && typeof data.deletedAccounts === 'object' && !Array.isArray(data.deletedAccounts)) {
      recordPersistedDeletedAccounts(data.deletedAccounts as Record<string, DeletedAccountEntry>);
    }

    // Normalize requests alias -> parentTutorRequests
    if (Array.isArray(data.requests) && !Array.isArray(data.parentTutorRequests)) {
      data.parentTutorRequests = data.requests;
    }

    // 1. Synchronize credentials registry into localStorage so desktop & mobile share the exact same password truth
    if (data.credentials && typeof data.credentials === 'object') {
      for (const [rawEmail, cred] of Object.entries(data.credentials)) {
        const cleanEmail = String(rawEmail || '').trim().toLowerCase();
        const c = cred as any;
        if (cleanEmail && c && typeof c.password === 'string' && c.password.trim()) {
          try {
            localStorage.setItem(`ador_password_${cleanEmail}`, c.password.trim());
            if (c.role) {
              localStorage.setItem(`ador_user_role_${cleanEmail}`, String(c.role));
            }
          } catch {
            // Ignore quota errors
          }
        }
      }
    }

    let anyStorageMutated = false;

    try {
      safeStorage.removeItem('ador_doc_url_overrides');
    } catch {}

    if (Array.isArray(data.parentRegistrations) && !Array.isArray(data.parents)) {
      data.parents = data.parentRegistrations;
    }
    if (Array.isArray(data.monthlyReports) && !Array.isArray(data.reports)) {
      data.reports = data.monthlyReports;
    }
    if (Array.isArray(data.tutorPayouts) && !Array.isArray(data.payouts)) {
      data.payouts = data.tutorPayouts;
    }
    if (Array.isArray(data.blogPosts) && !Array.isArray(data.educationalBlogPosts)) {
      data.educationalBlogPosts = data.blogPosts;
    }

    for (const [stateProp, storageKey] of Object.entries(STORAGE_KEY_TO_STATE_PROP).map(([sk, sp]) => [sp, sk])) {
      const remoteList = data[stateProp];
      if (Array.isArray(remoteList)) {
        const currentLocalRaw = safeStorage.getItem(storageKey);

        const filterDeleted = (arr: any[]) =>
          arr.filter((item) => {
            if (!item || typeof item !== 'object') return false;
            if (isBlockedMockItem(item)) return false;
            if (stateProp === 'payments' && isAutoGeneratedIntakePayment(item)) return false;
            return !isRecordDeletedByMap(item, this.deletedIds);
          });

        // Authoritative WordPress MySQL / server list merged safely with pending writes;
        // for Monthly Tutor Records (reports & payouts), also preserve valid non-deleted local records
        // so an empty or partial server response never wipes records, and backfill unsynced records to WordPress.
        const cleanRemote = rehydrateVaultPointersInList(filterDeleted(remoteList));

        const pendingItems = Array.isArray(this.pendingPushPayload[stateProp])
          ? rehydrateVaultPointersInList(filterDeleted(this.pendingPushPayload[stateProp]))
          : [];
        const inFlightItems = Array.isArray(this.inFlightPushPayload[stateProp])
          ? rehydrateVaultPointersInList(filterDeleted(this.inFlightPushPayload[stateProp]))
          : [];
        const pendingOnly = [...inFlightItems, ...pendingItems];

        let preservedLocalAppendOnly: any[] = [];
        const isScopedUserRole = data.role === 'parent' || data.role === 'tutor';
        if (
          !isScopedUserRole &&
          (stateProp === 'reports' ||
            stateProp === 'payouts' ||
            stateProp === 'parentTutorRequests' ||
            stateProp === 'signedContracts')
        ) {
          const localCandidates: any[] = [];
          const candidateKeys =
            stateProp === 'reports'
              ? [storageKey, 'ador_monthly_reports']
              : stateProp === 'payouts'
                ? [storageKey, 'ador_payouts']
                : [storageKey];
          for (const lk of candidateKeys) {
            try {
              const rawLk = safeStorage.getItem(lk);
              if (rawLk) {
                const parsedLk = JSON.parse(rawLk);
                if (Array.isArray(parsedLk)) {
                  localCandidates.push(...parsedLk);
                }
              }
            } catch {}
          }
          preservedLocalAppendOnly = rehydrateVaultPointersInList(filterDeleted(localCandidates));

          // Backfill valid non-deleted local append-only records that do not yet exist on WordPress
          if (preservedLocalAppendOnly.length > 0 && this.activeMutations === 0) {
            const remoteIds = new Set(
              cleanRemote.map((item: any) => String(item?.id || '').trim().toLowerCase()).filter(Boolean)
            );
            const missingOnServer = preservedLocalAppendOnly.filter((item: any) => {
              const cid = String(item?.id || '').trim().toLowerCase();
              return cid && !remoteIds.has(cid);
            });
            if (missingOnServer.length > 0) {
              this.queueServerPush(storageKey, missingOnServer);
            }
          }
        }

        const localAdditions = [...preservedLocalAppendOnly, ...pendingOnly];
        const rawMergedList =
          localAdditions.length > 0
            ? mergeArraysById(cleanRemote, localAdditions, this.deletedIds, stateProp)
            : mergeArraysById(cleanRemote, [], this.deletedIds, stateProp);

        if (stateProp === 'parentTutorRequests' && rawMergedList.length > 1) {
          const getReqTs = (rec: any): number => {
            if (!rec) return 0;
            const c = Number(rec.createdAt || 0);
            const u = Number(rec.updatedAt || 0);
            const s = typeof rec.submittedAt === 'string' && rec.submittedAt ? Date.parse(rec.submittedAt) : 0;
            return Math.max(Number.isFinite(c) ? c : 0, Number.isFinite(u) ? u : 0, Number.isFinite(s) ? s : 0);
          };
          rawMergedList.sort((a, b) => getReqTs(b) - getReqTs(a));
        }

        if (stateProp === 'educationalBlogPosts' && rawMergedList.length > 1) {
          const getPostTs = (rec: any): number => {
            if (!rec) return 0;
            const p = typeof rec.publishedAt === 'string' && rec.publishedAt ? Date.parse(rec.publishedAt) : 0;
            const c = Number(rec.createdAt || 0);
            const u = Number(rec.updatedAt || 0);
            return Math.max(Number.isFinite(p) ? p : 0, Number.isFinite(c) ? c : 0, Number.isFinite(u) ? u : 0);
          };
          rawMergedList.sort((a, b) => getPostTs(b) - getPostTs(a));
        }

        const nextList = rawMergedList.map((item) => {
          if (!item || typeof item !== 'object') return item;
          if (stateProp === 'jobs') {
            const norm = normalizeSequentialId(item.id, 'JOB');
            return norm && norm !== item.id ? { ...item, id: norm } : item;
          }
          if (stateProp === 'parents') {
            const norm = normalizeSequentialId(item.id, 'AP');
            return norm && norm !== item.id ? { ...item, id: norm } : item;
          }
          if (stateProp === 'tutors' || stateProp === 'tutorRegistrations') {
            const norm = normalizeSequentialId(item.id, 'AT');
            if (norm) {
              return norm !== item.id || item.shortTutorId !== norm
                ? { ...item, id: norm, shortTutorId: norm }
                : item;
            }
            return item;
          }
          if (stateProp === 'applications') {
            const normJob = normalizeSequentialId(item.jobId, 'JOB');
            const normTutor = normalizeSequentialId(item.tutorId, 'AT');
            if ((normJob && normJob !== item.jobId) || (normTutor && normTutor !== item.tutorId)) {
              return {
                ...item,
                jobId: normJob || item.jobId,
                tutorId: normTutor || item.tutorId,
              };
            }
          }
          if (stateProp === 'payments' || stateProp === 'parentTutorRequests') {
            const normParent = normalizeSequentialId(item.parentId, 'AP');
            if (normParent && normParent !== item.parentId) {
              return { ...item, parentId: normParent };
            }
          }
          return item;
        });

        if (stateProp === 'parents') {
          nextList.sort((a, b) => compareBySequentialId(a, b, 'AP'));
        } else if (stateProp === 'tutors' || stateProp === 'tutorRegistrations') {
          nextList.sort((a, b) => compareBySequentialId(a, b, 'AT'));
        }

        const serialized = JSON.stringify(nextList);
        const prevPulled = this.lastServerPulledHash.get(storageKey);
        this.lastServerPulledHash.set(storageKey, serialized);

        if (currentLocalRaw !== serialized || prevPulled !== serialized || forceWrite) {
          this.lastBroadcastHash.set(storageKey, serialized);
          safeStorage.setItem(storageKey, serialized);
          this.notifyListeners(storageKey, nextList);
          anyStorageMutated = true;
          if (storageKey === 'ador_audit_log_revisions' || storageKey === 'ador_soft_trash_vault') {
            window.dispatchEvent(new CustomEvent('ador_audit_updated'));
          }
        }
      }
    }

    if (Array.isArray(data.parents) || Array.isArray(data.tutorRegistrations)) {
      const syncedParentsRaw = safeStorage.getItem('ador_parent_registrations');
      const syncedTutorRegsRaw = safeStorage.getItem('ador_tutor_registrations');
      const syncedParents = syncedParentsRaw ? JSON.parse(syncedParentsRaw) : (Array.isArray(data.parents) ? data.parents : []);
      const syncedTutorRegs = syncedTutorRegsRaw ? JSON.parse(syncedTutorRegsRaw) : (Array.isArray(data.tutorRegistrations) ? data.tutorRegistrations : []);
      const combinedPending = [
        ...(Array.isArray(syncedParents)
          ? syncedParents.filter((p: any) => !isRecordDeletedByMap(p, this.deletedIds)).map((p: any) => ({ ...p, role: 'parent' }))
          : []),
        ...(Array.isArray(syncedTutorRegs)
          ? syncedTutorRegs.filter((t: any) => !isRecordDeletedByMap(t, this.deletedIds)).map((t: any) => ({ ...t, role: 'tutor' }))
          : []),
      ];
      const pendingJson = JSON.stringify(combinedPending);
      if (safeStorage.getItem('ador_pending_registrations_v1') !== pendingJson) {
        safeStorage.setItem('ador_pending_registrations_v1', pendingJson);
        anyStorageMutated = true;
      }
    }

    if (anyStorageMutated) {
      window.dispatchEvent(new Event('ador_storage_updated'));
    }
  }

  /**
   * Re-validates the current tab's authenticated account against the authoritative server session store
   * on tab focus, visibilitychange, or bfcache restore without ever adopting another account.
   */
  public async revalidateActiveSession(
    expectedRole?: string,
    expectedUserId?: string,
    expectedEmail?: string
  ): Promise<boolean> {
    if (typeof window === 'undefined') return true;
    const ident = resolveActiveTabSessionIdentity(expectedRole, expectedUserId, expectedEmail);
    const normRole = normalizeSessionRole(ident.role);
    if (!normRole || (!ident.userId && !ident.email && !ident.token)) {
      return true;
    }

    const { isWordPress, restUrl, ajaxUrl, headers } = getRestEndpoints();
    const scopedHeaders = getScopedSessionHeaders(headers, normRole, ident.userId, ident.email);
    const cb = Date.now();
    const qs =
      `role=${encodeURIComponent(normRole)}` +
      (ident.userId ? `&userId=${encodeURIComponent(ident.userId)}` : '') +
      (ident.email ? `&email=${encodeURIComponent(ident.email)}` : '') +
      (ident.token ? `&token=${encodeURIComponent(ident.token)}` : '') +
      `&_t=${cb}`;

    const targets = isWordPress
      ? [
          ...(ajaxUrl ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_session&${qs}`] : []),
          `${restUrl}session?${qs}`,
        ]
      : [`/api/auth/session?${qs}`, `${restUrl}session?${qs}`];

    for (const targetUrl of targets) {
      const res = await fetchWithTimeoutSafe(
        targetUrl,
        {
          method: 'GET',
          headers: scopedHeaders,
          cache: 'no-store',
          credentials: 'same-origin',
        },
        2500
      );
      if (!res) continue;

      if (res.status === 401 || res.status === 403 || res.status === 410) {
        const errParsed = await res.json().catch(() => null);
        const errData = errParsed?.data && typeof errParsed.data === 'object' ? errParsed.data : errParsed;
        if (errData?.accountDeleted === true || res.status === 410) {
          if (normRole === 'parent' || normRole === 'tutor') {
            dispatchAccountExpiredEvent(normRole, ident.email, ident.userId);
          }
          return false;
        }
        if (errData?.sessionRevoked === true || res.status === 401 || res.status === 403) {
          dispatchSessionResetEvent(normRole, ident.email, ident.userId, errData?.error || errData?.reason);
          return false;
        }
      }

      if (!res.ok) continue;
      const parsed = await res.json().catch(() => null);
      const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
      if (!data || typeof data !== 'object') continue;

      if (data.accountDeleted === true) {
        if (normRole === 'parent' || normRole === 'tutor') {
          dispatchAccountExpiredEvent(normRole, ident.email, ident.userId);
        }
        return false;
      }
      if (data.sessionRevoked === true) {
        dispatchSessionResetEvent(normRole, ident.email, ident.userId, data.reason || 'session_revoked');
        return false;
      }

      const srvUser = data.session?.user;
      if (srvUser && typeof srvUser === 'object') {
        const srvRole = normalizeSessionRole(srvUser.role);
        const srvEmail = String(srvUser.email || '').trim().toLowerCase();
        const srvId = String(srvUser.id || '').trim();
        if (
          (srvRole && srvRole !== normRole) ||
          (ident.email && srvEmail && srvEmail !== ident.email) ||
          (ident.userId && srvId && !srvId.startsWith('AP') && !srvId.startsWith('AT') && srvId !== ident.userId)
        ) {
          dispatchSessionResetEvent(normRole, ident.email, ident.userId, 'session_mismatch');
          return false;
        }
        writeRoleSessionState(srvUser, data.session?.token || ident.token, data.session?.activeView || normRole);
      }
      return true;
    }

    return true;
  }

  private async compactCollectionItemsForServer(items: any[]): Promise<any[]> {
    // Resolve any IndexedDB vault:// pointers asynchronously BEFORE synchronous rehydration so PDFs/files are never stripped
    const asyncResolved = await Promise.all(
      (Array.isArray(items) ? items : []).map(async (item) => {
        if (!item || typeof item !== 'object') return item;
        let copy: Record<string, any> | null = null;
        for (const field of DOC_URL_FIELDS) {
          const rawVal = item[field];
          if (typeof rawVal === 'string' && rawVal.startsWith('vault://')) {
            const ownerEmail = item.email || item.tutorEmail || item.parentEmail;
            const resolvedRec = await resolveVaultDataUrlAsync(rawVal, item.id, field, ownerEmail).catch(() => null);
            const resolvedDataUrl = resolvedRec?.dataUrl;
            if (resolvedDataUrl && !resolvedDataUrl.startsWith('vault://')) {
              if (!copy) copy = { ...item };
              copy[field] = resolvedDataUrl;
            }
          }
        }
        return copy || item;
      })
    );
    const rehydrated = rehydrateVaultPointersInList(asyncResolved);
    return Promise.all(
      rehydrated.map(async (item) => {
        if (!item || typeof item !== 'object') return item;
        let itemCopy: Record<string, any> | null = null;
        const ownerEntityId = String(item.id || item.tutorId || item.email || '').trim();
        const ownerEmail = String(item.email || item.tutorEmail || item.parentEmail || '').trim().toLowerCase() || undefined;
        for (const field of DOC_URL_FIELDS) {
          const val = item[field];
          if (
            typeof val === 'string' &&
            val.startsWith('data:') &&
            !val.startsWith('data:image/svg+xml') &&
            val.length > 512
          ) {
            if (!itemCopy) itemCopy = { ...item };
            const fileName =
              itemCopy.documentMeta?.[field]?.name ||
              (field === 'reportPdfUrl' && itemCopy.reportPdfFileName ? itemCopy.reportPdfFileName : '') ||
              `${itemCopy.id || 'record'}_${field}.${val.startsWith('data:application/pdf') ? 'pdf' : 'jpg'}`;
            const uploadedUrl = await uploadDataUrlToServer(val, fileName, {
              entityId: ownerEntityId || undefined,
              email: ownerEmail,
              category: field,
            });
            if (uploadedUrl && !uploadedUrl.startsWith('blob:')) {
              itemCopy[field] = uploadedUrl;
              if (itemCopy.documents && typeof itemCopy.documents === 'object') {
                itemCopy.documents = { ...itemCopy.documents, [field]: uploadedUrl };
              }
              if (PROFILE_PHOTO_FIELD_KEYS.has(field)) {
                itemCopy.profilePhotoUrl = uploadedUrl;
                itemCopy.profilePictureUrl = uploadedUrl;
                itemCopy.avatarUrl = uploadedUrl;
                itemCopy.photoUrl = uploadedUrl;
                itemCopy.photo = uploadedUrl;
                itemCopy.avatar = uploadedUrl;
                itemCopy.profileImage = uploadedUrl;
              }
            }
          } else if (
            typeof val === 'string' &&
            val &&
            !val.startsWith('data:') &&
            item.documents &&
            typeof item.documents === 'object' &&
            typeof item.documents[field] === 'string' &&
            item.documents[field].startsWith('data:')
          ) {
            if (!itemCopy) itemCopy = { ...item };
            itemCopy.documents = { ...itemCopy.documents, [field]: val };
          }
        }

        const activeRef = itemCopy || item;
        if (activeRef.documents && typeof activeRef.documents === 'object') {
          for (const [docKey, docVal] of Object.entries(activeRef.documents)) {
            if (
              typeof docVal === 'string' &&
              docVal.startsWith('data:') &&
              !docVal.startsWith('data:image/svg+xml') &&
              docVal.length > 512
            ) {
              if (!itemCopy) itemCopy = { ...item };
              const topVal = itemCopy[docKey];
              if (typeof topVal === 'string' && topVal && !topVal.startsWith('data:') && !topVal.startsWith('blob:')) {
                itemCopy.documents = { ...itemCopy.documents, [docKey]: topVal };
              } else {
                const fileName =
                  itemCopy.documentMeta?.[docKey]?.name ||
                  `${itemCopy.id || 'record'}_${docKey}.${docVal.startsWith('data:application/pdf') ? 'pdf' : 'jpg'}`;
                const uploadedUrl = await uploadDataUrlToServer(docVal, fileName, {
                  entityId: ownerEntityId || undefined,
                  email: ownerEmail,
                  category: docKey,
                });
                if (uploadedUrl && !uploadedUrl.startsWith('blob:')) {
                  itemCopy[docKey] = uploadedUrl;
                  itemCopy.documents = { ...itemCopy.documents, [docKey]: uploadedUrl };
                }
              }
            }
          }
        }

        const metaSource = (itemCopy || item).documentMeta;
        if (metaSource && typeof metaSource === 'object') {
          let metaCloned: Record<string, any> | null = null;
          for (const [mKey, mVal] of Object.entries(metaSource)) {
            if (mVal && typeof mVal === 'object' && 'dataUrl' in (mVal as any)) {
              if (!metaCloned) metaCloned = { ...metaSource };
              const restMeta = { ...(mVal as any) };
              delete restMeta.dataUrl;
              metaCloned[mKey] = restMeta;
            }
          }
          if (metaCloned) {
            if (!itemCopy) itemCopy = { ...item };
            itemCopy.documentMeta = metaCloned;
          }
        }

        return itemCopy || item;
      })
    );
  }

  /**
   * Sends a synchronous POST mutation to the centralized WordPress `/wp-json/adortutorial/v1/sync`,
   * `/wp-admin/admin-ajax.php?action=ador_sync_mutation`, or `/api/state` database endpoint,
   * reads response.status, response.statusText, and response.text(), and immediately hydrates the returned state.
   */
  public async commitStateMutationToServer(payload: Record<string, any>): Promise<any> {
    if (typeof window === 'undefined') {
      throw new Error('Cannot commit database mutation outside of a browser environment.');
    }

    if (this.pushDebounceTimer) {
      clearTimeout(this.pushDebounceTimer);
      this.pushDebounceTimer = null;
    }

    this.beginMutation();
    try {

    const activeIdent = resolveActiveTabSessionIdentity(
      this.activeDashboardRole && this.activeDashboardRole !== 'guest' ? this.activeDashboardRole : undefined
    );
    const preparedPayload: Record<string, any> = {
      _clientId: this.clientId,
      _sessionToken: activeIdent.token || '',
    };
    if (activeIdent.role && activeIdent.role !== 'guest') {
      preparedPayload._sessionRole = activeIdent.role;
    }
    if (activeIdent.userId && activeIdent.userId !== 'guest') {
      preparedPayload._sessionUserId = activeIdent.userId;
    }
    if (activeIdent.email) {
      preparedPayload._sessionEmail = activeIdent.email;
    }
    for (const [k, v] of Object.entries(payload)) {
      if (k === '_replace' || k === 'deletedIds') {
        continue;
      }
      if (Array.isArray(v)) {
        preparedPayload[k] = await this.compactCollectionItemsForServer(v);
      } else {
        preparedPayload[k] = v;
      }
    }

    const { isWordPress, restUrl, syncUrl, ajaxUrl, headers } = getRestEndpoints();
    const scopedHeaders = getScopedSessionHeaders(headers, activeIdent.role, activeIdent.userId, activeIdent.email);
    const cb = Date.now();
    const rand = Math.random().toString(36).slice(2, 7);
    const bodyStr = JSON.stringify(preparedPayload);

    const wpAjaxPost: Array<{ url: string; reqHeaders: Record<string, string>; body: string | URLSearchParams }> = [];
    if (ajaxUrl) {
      wpAjaxPost.push({
        url: `${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_sync_mutation&_t=${cb}&_r=${rand}`,
        reqHeaders: scopedHeaders,
        body: bodyStr,
      });
    }
    const restPost: Array<{ url: string; reqHeaders: Record<string, string>; body: string | URLSearchParams }> = [
      {
        url: `${syncUrl}${syncUrl.includes('?') ? '&' : '?'}_t=${cb}&_r=${rand}`,
        reqHeaders: scopedHeaders,
        body: bodyStr,
      },
    ];
    if (!isWordPress) {
      restPost.push({
        url: `${restUrl}state?_t=${cb}&_r=${rand}`,
        reqHeaders: scopedHeaders,
        body: bodyStr,
      });
    }
    const nodePost: Array<{ url: string; reqHeaders: Record<string, string>; body: string | URLSearchParams }> = [
      {
        url: `/api/state?_t=${cb}&_r=${rand}`,
        reqHeaders: scopedHeaders,
        body: bodyStr,
      },
    ];
    const candidateEndpoints = isWordPress
      ? [...wpAjaxPost, ...restPost]
      : [...nodePost, ...restPost, ...wpAjaxPost];

    let lastHttpFailureMessage = '';
    let lastNetworkFailureMessage = '';

    for (let candIdx = 0; candIdx < candidateEndpoints.length; candIdx += 1) {
      const candidate = candidateEndpoints[candIdx];
      try {
        const isFastStatus = preparedPayload.fastStatusUpdate === true;
        const reqTimeout = isFastStatus
          ? candIdx === 0 ? 4000 : 2500
          : candIdx === 0 ? 4500 : 3000;
        const res = await fetchWithTimeout(
          candidate.url,
          {
            method: 'POST',
            headers: candidate.reqHeaders,
            body: candidate.body,
            cache: 'no-store',
            credentials: 'same-origin',
          },
          reqTimeout
        );

        const status = res.status;
        const statusText = res.statusText || '';
        const rawBodyText = await res.text().catch(() => '');

        let resData: any = null;
        if (rawBodyText) {
          try {
            resData = JSON.parse(rawBodyText);
          } catch {
            resData = null;
          }
        }

        const cleanBodySnippet = rawBodyText
          ? rawBodyText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240)
          : '';

        if (!res.ok) {
          const payloadObj = resData?.data && typeof resData.data === 'object' ? resData.data : resData;
          if (
            (status === 401 || status === 403 || status === 410) &&
            (payloadObj?.accountDeleted === true || status === 410 || payloadObj?.sessionRevoked === true)
          ) {
            const mutIdent = resolveActiveTabSessionIdentity(
              payloadObj?.role || (this.activeDashboardRole !== 'guest' ? this.activeDashboardRole : undefined)
            );
            const activeEmail = mutIdent.email;
            const activeUid = mutIdent.userId;
            const activeRole = normalizeSessionRole(payloadObj?.role || mutIdent.role) || 'tutor';
            if (payloadObj?.accountDeleted === true || status === 410) {
              if (activeRole === 'parent' || activeRole === 'tutor') {
                dispatchAccountExpiredEvent(activeRole, activeEmail, activeUid);
              }
              throw new Error(payloadObj?.error || 'Your account has been removed by an Administrator. Please register again.');
            }
            dispatchSessionResetEvent(activeRole, activeEmail, activeUid, payloadObj?.error || payloadObj?.reason);
            throw new Error(payloadObj?.error || 'Your active session changed or expired. Please sign in again.');
          }
          const code = resData?.code || '';
          const serverMsg =
            resData?.message ||
            resData?.error ||
            resData?.data?.message ||
            cleanBodySnippet ||
            statusText ||
            'Request failed';
          const statusLabel = `HTTP ${status}${statusText ? ` ${statusText}` : ''}`;
          const formattedError =
            (status === 401 || status === 403) && (code === 'rest_cookie_invalid_nonce' || /nonce/i.test(serverMsg))
              ? `${statusLabel} (${code || 'Invalid Nonce'} at ${candidate.url}): ${serverMsg}`
              : `${statusLabel} (${candidate.url}): ${serverMsg}`;
          console.error(`[SyncManager] Database save failed -> ${formattedError}`, {
            url: candidate.url,
            status,
            statusText,
            responseBody: rawBodyText.slice(0, 1000),
          });
          lastHttpFailureMessage = formattedError;
          continue;
        }

        const isConfirmed =
          Boolean(resData) &&
          typeof resData === 'object' &&
          (resData.success === true || resData.status === 'synchronized' || resData.data?.success === true);

        if (!isConfirmed) {
          const statusLabel = `HTTP ${status}${statusText ? ` ${statusText}` : ''}`;
          const errDetail =
            resData?.message ||
            resData?.error ||
            resData?.data?.message ||
            (cleanBodySnippet
              ? `${statusLabel} (${candidate.url}): ${cleanBodySnippet}`
              : `${statusLabel} (${candidate.url}): Server did not return a valid JSON save confirmation (success: true).`);
          console.error(`[SyncManager] Unconfirmed response from ${candidate.url}:`, {
            status,
            statusText,
            responseBody: rawBodyText.slice(0, 1000),
          });
          lastHttpFailureMessage = errDetail;
          continue;
        }

        this.hasInitialPullCompleted = true;
        this.applyAuthoritativeServerState(resData, true);
        return resData;
      } catch (err: any) {
        const msg = err?.message || String(err || 'Unknown fetch error');
        console.error(`[SyncManager] Fetch exception for ${candidate.url}:`, err);
        lastNetworkFailureMessage = `Fetch Error (${candidate.url}): ${msg}`;
      }
    }

    if (!isWordPress) {
      const localFallbackResp = this.commitMutationToLocalFallback(preparedPayload);
      this.hasInitialPullCompleted = true;
      this.applyAuthoritativeServerState(localFallbackResp, true);
      return localFallbackResp;
    }

    throw new Error(
      lastHttpFailureMessage ||
        lastNetworkFailureMessage ||
        'HTTP 500: Unable to reach the backend database endpoint.'
    );
    } finally {
      this.endMutation();
    }
  }

  /**
   * Local fallback adapter used ONLY in non-WordPress preview environments when no backend endpoint is reachable.
   * Mirrors the exact state shape, merge rules, unmarkDeletedIds, and response payload of adortutorial.php.
   */
  private commitMutationToLocalFallback(preparedPayload: Record<string, any>): Record<string, any> {
    const nowMs = Date.now();
    const deletedMap: Record<string, number> = { ...getPersistedDeletedIds(), ...this.deletedIds };

    if (Array.isArray(preparedPayload.unmarkDeletedIds)) {
      const toUnmark = preparedPayload.unmarkDeletedIds.map((s: any) => String(s || '').trim()).filter(Boolean);
      if (toUnmark.length > 0) {
        this.unmarkDeletedIds(toUnmark);
        const lowerSet = new Set(toUnmark.map((id: string) => id.toLowerCase()));
        for (const key of Object.keys(deletedMap)) {
          if (lowerSet.has(key.trim().toLowerCase())) {
            delete deletedMap[key];
          }
        }
      }
    }

    const replaceCollections = false;
    const normalizedPayload: Record<string, any> = { ...preparedPayload };
    delete normalizedPayload._replace;
    delete normalizedPayload.deletedIds;
    if (Array.isArray(normalizedPayload.parentRegistrations) && !Array.isArray(normalizedPayload.parents)) {
      normalizedPayload.parents = normalizedPayload.parentRegistrations;
    }
    if (Array.isArray(normalizedPayload.requests) && !Array.isArray(normalizedPayload.parentTutorRequests)) {
      normalizedPayload.parentTutorRequests = normalizedPayload.requests;
    }
    if (Array.isArray(normalizedPayload.parentTutoringRequests) && !Array.isArray(normalizedPayload.parentTutorRequests)) {
      normalizedPayload.parentTutorRequests = normalizedPayload.parentTutoringRequests;
    }
    if (Array.isArray(normalizedPayload.monthlyReports) && !Array.isArray(normalizedPayload.reports)) {
      normalizedPayload.reports = normalizedPayload.monthlyReports;
    }
    if (Array.isArray(normalizedPayload.tutorPayouts) && !Array.isArray(normalizedPayload.payouts)) {
      normalizedPayload.payouts = normalizedPayload.tutorPayouts;
    }
    if (Array.isArray(normalizedPayload.dailyReports) && !Array.isArray(normalizedPayload.dailyAttendanceLogs)) {
      normalizedPayload.dailyAttendanceLogs = normalizedPayload.dailyReports;
    }
    if (Array.isArray(normalizedPayload.parentInbox) && !Array.isArray(normalizedPayload.parentInquiries)) {
      normalizedPayload.parentInquiries = normalizedPayload.parentInbox;
    }
    if (Array.isArray(normalizedPayload.blogPosts) && !Array.isArray(normalizedPayload.educationalBlogPosts)) {
      normalizedPayload.educationalBlogPosts = normalizedPayload.blogPosts;
    }

    const response: Record<string, any> = {
      success: true,
      status: 'synchronized',
      localFallback: true,
      lastUpdated: nowMs,
      timestamp: new Date(nowMs).toISOString(),
      deletedIds: deletedMap,
    };

    const readExistingLocal = (storageKey: string): any[] => {
      try {
        const raw = safeStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {}
      return [];
    };

    for (const [stateProp, storageKey] of Object.entries(STATE_PROP_TO_STORAGE_KEY)) {
      const incoming = normalizedPayload[stateProp];
      if (!Array.isArray(incoming)) continue;
      const existing = replaceCollections ? [] : readExistingLocal(storageKey);
      const merged = mergeArraysById(existing, incoming, deletedMap, stateProp);
      safeStorage.setItem(storageKey, JSON.stringify(merged));
      response[stateProp] = merged;
    }

    // Mirror any embedded signedAgreement objects from applications into signedContracts
    if (Array.isArray(normalizedPayload.applications)) {
      const extractedContracts: any[] = [];
      for (const appRow of normalizedPayload.applications) {
        if (appRow && typeof appRow === 'object' && appRow.signedAgreement && typeof appRow.signedAgreement === 'object') {
          const sc = { ...appRow.signedAgreement };
          if (!sc.id) {
            sc.id = appRow.id ? `sc-${appRow.id}` : `sc-${sc.tutorId || ''}-${sc.jobId || ''}`;
          }
          if (!sc.applicationId && appRow.id) sc.applicationId = String(appRow.id);
          if (!sc.jobTitle && appRow.jobTitle) sc.jobTitle = String(appRow.jobTitle);
          extractedContracts.push(sc);
        }
      }
      if (extractedContracts.length > 0) {
        const existingSc = readExistingLocal('ador_signed_contracts');
        const mergedSc = mergeArraysById(existingSc, extractedContracts, deletedMap, 'signedContracts');
        safeStorage.setItem('ador_signed_contracts', JSON.stringify(mergedSc));
        response.signedContracts = mergedSc;
      }
    }

    if (response.parents) response.parentRegistrations = response.parents;
    if (response.parentTutorRequests) response.requests = response.parentTutorRequests;
    if (response.reports) response.monthlyReports = response.reports;
    if (response.payouts) response.tutorPayouts = response.payouts;
    if (response.dailyAttendanceLogs) response.dailyReports = response.dailyAttendanceLogs;
    if (response.parentInquiries) response.parentInbox = response.parentInquiries;

    return response;
  }

  public markDeletedIds(ids: string[], timestamp = Date.now()): void {
    const cleanIds = ids.map((s) => String(s || '').trim()).filter(Boolean);
    if (cleanIds.length === 0) return;

    this.deletedIds = recordPersistedDeletedIds(cleanIds, timestamp);

    const scrubPayloadObj = (payloadObj: Record<string, any>) => {
      for (const prop of Object.keys(payloadObj)) {
        if (Array.isArray(payloadObj[prop])) {
          payloadObj[prop] = payloadObj[prop].filter((item: any) => !isRecordDeletedByMap(item, this.deletedIds));
        }
      }
      if (Object.keys(payloadObj).some((k) => k !== 'deletedIds')) {
        payloadObj.deletedIds = { ...(payloadObj.deletedIds || {}), ...this.deletedIds };
      }
    };

    scrubPayloadObj(this.pendingPushPayload);
    scrubPayloadObj(this.inFlightPushPayload);
    this.fetchedAdminTabs.clear();
    this.lastServerPulledHash.clear();
    this.lastBroadcastHash.clear();

    if (this.channel) {
      try {
        this.channel.postMessage({
          type: 'STATE_UPDATE',
          key: 'ador_deleted_ids',
          value: this.deletedIds,
          timestamp,
        });
      } catch {}
    }

    if (this.pullAbortController) {
      try {
        this.pullAbortController.abort();
      } catch {}
    }
  }

  public unmarkDeletedIds(ids: string[]): void {
    const cleanIds = ids.map((s) => String(s || '').trim()).filter(Boolean);
    if (cleanIds.length === 0) return;
    this.deletedIds = removePersistedDeletedIds(cleanIds);
    const targetLowers = new Set(cleanIds.map((c) => c.toLowerCase()));
    const pruneMap = (m: any) => {
      if (!m || typeof m !== 'object') return;
      for (const k of Object.keys(m)) {
        if (targetLowers.has(k.trim().toLowerCase())) {
          delete m[k];
        }
      }
    };
    pruneMap(this.deletedIds);
    pruneMap(this.pendingPushPayload.deletedIds);
    pruneMap(this.inFlightPushPayload.deletedIds);
    clearPersistedDeletedAccounts(cleanIds);
    this.fetchedAdminTabs.clear();
    this.lastServerPulledHash.clear();
    this.lastBroadcastHash.clear();
  }

  public async deleteItemOnServer(
    collectionOrStorageKey: string,
    id: string,
    options?: { relatedIds?: string[] }
  ): Promise<{ deletedIdsList: string[]; rowsAffected: number; lastUpdated: number }> {
    const cleanId = String(id || '').trim();
    if (!cleanId || typeof window === 'undefined') {
      return { deletedIdsList: [], rowsAffected: 0, lastUpdated: Date.now() };
    }
    const stateProp = STORAGE_KEY_TO_STATE_PROP[collectionOrStorageKey] || collectionOrStorageKey;
    const relatedIds = (options?.relatedIds || []).map((s) => String(s || '').trim()).filter(Boolean);
    const now = Date.now();

    // Cancel any queued debounced background push so a stale collection snapshot cannot race this DELETE
    if (this.pushDebounceTimer) {
      clearTimeout(this.pushDebounceTimer);
      this.pushDebounceTimer = null;
    }
    const preTombstones = [cleanId, ...relatedIds, ...(stateProp === 'parents' || stateProp === 'payments' ? [`req-${cleanId}`] : [])];
    this.markDeletedIds(preTombstones, now);

    this.beginMutation();
    try {

    const { isWordPress, deleteItemUrl, ajaxUrl, headers } = getRestEndpoints();
    const adminHeaders = getScopedSessionHeaders(headers, 'admin');
    const adminToken = getRoleSessionToken('admin');
    const body = JSON.stringify({
      collection: stateProp,
      id: cleanId,
      relatedIds,
      deletedAt: now,
      _sessionRole: 'admin',
      _sessionToken: adminToken,
    });
    const wpAjaxDel: Array<{ url: string; reqHeaders: Record<string, string> }> = ajaxUrl
      ? [
          {
            url: `${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_admin_delete_item&_t=${now}`,
            reqHeaders: adminHeaders,
          },
        ]
      : [];
    const restDel: Array<{ url: string; reqHeaders: Record<string, string> }> = [
      {
        url: `${deleteItemUrl}${deleteItemUrl.includes('?') ? '&' : '?'}_t=${now}`,
        reqHeaders: adminHeaders,
      },
    ];
    const nodeDel: Array<{ url: string; reqHeaders: Record<string, string> }> = [
      {
        url: `/api/delete-item?_t=${now}`,
        reqHeaders: adminHeaders,
      },
    ];
    const candidateEndpoints = isWordPress
      ? [...wpAjaxDel, ...restDel]
      : [...nodeDel, ...restDel, ...wpAjaxDel];

    let lastHttpFailure = '';
    let lastNetworkFailure = '';
    let confirmed = false;
    let deletedIdsList: string[] = [...preTombstones];
    let rowsAffected = 0;
    let lastUpdated = now;
    let serverDeletedMap: Record<string, number> | null = null;
    let serverCounts: Record<string, number> | null = null;

    for (let candIdx = 0; candIdx < candidateEndpoints.length; candIdx += 1) {
      const candidate = candidateEndpoints[candIdx];
      try {
        const res = await fetchWithTimeout(
          candidate.url,
          {
            method: 'POST',
            headers: candidate.reqHeaders,
            body,
            cache: 'no-store',
            credentials: 'same-origin',
          },
          candIdx === 0 ? 4000 : 2800
        );
        const status = res.status;
        const statusText = res.statusText || '';
        const rawBodyText = await res.text().catch(() => '');
        let resData: any = null;
        if (rawBodyText) {
          try {
            resData = JSON.parse(rawBodyText);
          } catch {
            resData = null;
          }
        }
        const inner = resData?.data && typeof resData.data === 'object' ? resData.data : resData;
        const isOk =
          res.ok &&
          resData &&
          (resData.success === true || resData.status === 'deleted' || inner?.success === true) &&
          (Number(inner?.rowsAffected ?? 1) > 0 || inner?.alreadyDeleted === true);
        if (isOk) {
          confirmed = true;
          if (typeof inner?.lastUpdated === 'number') {
            this.lastServerRevision = inner.lastUpdated;
            lastUpdated = inner.lastUpdated;
          }
          if (Array.isArray(inner?.deletedIdsList)) {
            deletedIdsList = Array.from(new Set([...deletedIdsList, ...inner.deletedIdsList.map(String)]));
          }
          if (inner?.deletedIds && typeof inner.deletedIds === 'object') {
            serverDeletedMap = inner.deletedIds;
          }
          if (inner?.deletedAccounts && typeof inner.deletedAccounts === 'object' && !Array.isArray(inner.deletedAccounts)) {
            recordPersistedDeletedAccounts(inner.deletedAccounts as Record<string, DeletedAccountEntry>);
          }
          if (inner?.counts && typeof inner.counts === 'object') {
            serverCounts = inner.counts;
          }
          rowsAffected = Number(inner?.rowsAffected ?? 1);
          break;
        }
        const cleanSnippet = rawBodyText
          ? rawBodyText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240)
          : '';
        lastHttpFailure =
          inner?.message ||
          resData?.message ||
          resData?.error ||
          `HTTP ${status}${statusText ? ` ${statusText}` : ''} (${candidate.url}): ${cleanSnippet || 'Server rejected deletion.'}`;
        console.error(`[SyncManager] Delete failed -> ${lastHttpFailure}`);
      } catch (err: any) {
        lastNetworkFailure = `Fetch Error (${candidate.url}): ${err?.message || 'Unable to reach server'}`;
      }
    }

    if (!confirmed) {
      if (!isWordPress) {
        // Local fallback adapter for non-WordPress preview environments without a live backend
        const targetLower = new Set(preTombstones.map((s) => s.trim().toLowerCase()));
        const filterStorageKey = (sk: string) => {
          try {
            const raw = safeStorage.getItem(sk);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return;
            const next = parsed.filter((item: any) => {
              const idVal = String(item?.id || '').trim().toLowerCase();
              const pVal = String(item?.parentId || '').trim().toLowerCase();
              const tVal = String(item?.tutorId || '').trim().toLowerCase();
              const jVal = String(item?.jobId || '').trim().toLowerCase();
              if (targetLower.has(idVal) || targetLower.has(pVal) || targetLower.has(tVal) || targetLower.has(jVal)) {
                rowsAffected += 1;
                return false;
              }
              return true;
            });
            safeStorage.setItem(sk, JSON.stringify(next));
            this.notifyListeners(sk, next);
          } catch {}
        };
        const directSk = STATE_PROP_TO_STORAGE_KEY[stateProp];
        if (directSk) filterStorageKey(directSk);
        if (stateProp === 'jobs') {
          filterStorageKey('ador_applications');
          filterStorageKey('ador_signed_contracts');
        } else if (stateProp === 'tutors' || stateProp === 'tutorRegistrations') {
          filterStorageKey('ador_tutors');
          filterStorageKey('ador_tutor_registrations');
          filterStorageKey('ador_applications');
          filterStorageKey('ador_signed_contracts');
        } else if (stateProp === 'parents' || stateProp === 'payments') {
          filterStorageKey('ador_parent_registrations');
          filterStorageKey('ador_payments');
          filterStorageKey('ador_parent_tutoring_requests');
        }
        confirmed = true;
        rowsAffected = Math.max(1, rowsAffected);
        lastUpdated = now;
      } else {
        throw new Error(lastHttpFailure || lastNetworkFailure || 'Unable to delete record from the backend database.');
      }
    }

    if (serverDeletedMap) {
      this.deletedIds = recordPersistedDeletedIds(serverDeletedMap);
    }
    this.markDeletedIds(deletedIdsList, Math.max(lastUpdated || now, now));
    this.fetchedAdminTabs.clear();

    if (serverCounts) {
      this.cachedAdminCounts = { ...this.cachedAdminCounts, ...serverCounts };
      try {
        safeStorage.setItem('ador_admin_counts_v1', JSON.stringify(this.cachedAdminCounts));
        window.dispatchEvent(new CustomEvent('ador_admin_counts_updated', { detail: this.cachedAdminCounts }));
      } catch {}
    }

    return {
      deletedIdsList,
      rowsAffected,
      lastUpdated,
    };
    } finally {
      this.endMutation();
    }
  }

  /**
   * Atomically approves a tutor on the backend (`/api/approve-tutor` / `ador_approve_tutor`)
   * so ONLY accreditation status fields change in place without ever touching/dropping the record.
   * Falls back to `commitStateMutationToServer` only if a legacy server returns 404/405.
   */
  public async approveTutorOnServer(params: {
    tutorId: string;
    email?: string;
    tutor?: any;
    tutorRegistration?: any;
  }): Promise<any> {
    const cleanId = String(params.tutorId || '').trim();
    const cleanEmail = String(params.email || '').trim().toLowerCase();
    if (!cleanId && !cleanEmail) {
      throw new Error('Missing tutor ID or email for approval.');
    }
    if (typeof window === 'undefined') {
      return { success: true };
    }

    if (this.pushDebounceTimer) {
      clearTimeout(this.pushDebounceTimer);
      this.pushDebounceTimer = null;
    }

    const idsToUnmark = Array.from(new Set([cleanId, ...(cleanEmail ? [cleanEmail] : [])].filter(Boolean)));
    this.unmarkDeletedIds(idsToUnmark);

    const compactTutor = params.tutor
      ? (await this.compactCollectionItemsForServer([params.tutor]))[0]
      : undefined;
    const compactReg = params.tutorRegistration
      ? (await this.compactCollectionItemsForServer([params.tutorRegistration]))[0]
      : undefined;

    this.beginMutation();
    try {
      const { isWordPress, approveTutorUrl, ajaxUrl, headers } = getRestEndpoints();
      const adminHeaders = getScopedSessionHeaders(headers, 'admin');
      const now = Date.now();
      const bodyStr = JSON.stringify({
        _clientId: this.clientId,
        _sessionRole: 'admin',
        _sessionToken: getRoleSessionToken('admin') || '',
        tutorId: cleanId,
        email: cleanEmail,
        ...(compactTutor ? { tutor: compactTutor } : {}),
        ...(compactReg ? { tutorRegistration: compactReg } : {}),
      });

      const wpAjaxApprove = ajaxUrl
        ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_approve_tutor&_t=${now}`]
        : [];
      const restApprove = [`${approveTutorUrl}${approveTutorUrl.includes('?') ? '&' : '?'}_t=${now}`];
      const nodeApprove = [`/api/approve-tutor?_t=${now}`];

      const targets = isWordPress
        ? [...wpAjaxApprove, ...restApprove]
        : [...nodeApprove, ...restApprove, ...wpAjaxApprove];

      let lastFailure = '';
      let sawNotFound = false;

      for (const targetUrl of targets) {
        try {
          const res = await fetchWithTimeout(
            targetUrl,
            {
              method: 'POST',
              headers: adminHeaders,
              body: bodyStr,
              cache: 'no-store',
              credentials: 'same-origin',
            },
            7000
          );
          const rawText = await res.text();
          let parsed: any = null;
          try {
            parsed = rawText ? JSON.parse(rawText) : null;
          } catch {
            parsed = null;
          }
          if (res.status === 404 || res.status === 405) {
            sawNotFound = true;
            continue;
          }
          const inner = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
          if (res.ok && (!parsed || parsed.success !== false)) {
            if (inner && typeof inner === 'object') {
              this.applyAuthoritativeServerState(inner, false);
            }
            this.fetchedAdminTabs.clear();
            this.lastServerPulledHash.delete('ador_tutors');
            this.lastServerPulledHash.delete('ador_tutor_registrations');
            return inner || { success: true };
          }
          lastFailure =
            inner?.message ||
            inner?.error ||
            parsed?.message ||
            `HTTP ${res.status} ${res.statusText}`;
        } catch (err: any) {
          lastFailure = err?.message || 'Network error while approving tutor.';
        }
      }

      if (sawNotFound) {
        // Fallback only if legacy server hasn't mounted the dedicated approve-tutor route
        return await this.commitStateMutationToServer({
          collection: 'tutors',
          tutors: compactTutor ? [compactTutor] : undefined,
          tutorRegistrations: compactReg ? [compactReg] : undefined,
          unmarkDeletedIds: idsToUnmark,
        });
      }

      throw new Error(lastFailure || 'Unable to persist tutor approval to the backend database.');
    } finally {
      this.endMutation();
    }
  }

  public async normalizeSequentialIdsOnServer(): Promise<any> {
    if (typeof window === 'undefined') {
      return { success: true, changed: false };
    }
    this.beginMutation();
    try {
      const { isWordPress, normalizeSequencesUrl, ajaxUrl, headers } = getRestEndpoints();
      const adminHeaders = getScopedSessionHeaders(headers, 'admin');
      const now = Date.now();
      const bodyStr = JSON.stringify({
        _clientId: this.clientId,
        _sessionRole: 'admin',
        _sessionToken: getRoleSessionToken('admin') || '',
      });
      const wpAjaxNorm = ajaxUrl
        ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_normalize_sequences&_t=${now}`]
        : [];
      const restNorm = [`${normalizeSequencesUrl}${normalizeSequencesUrl.includes('?') ? '&' : '?'}_t=${now}`];
      const nodeNorm = [`/api/admin/normalize-sequences?_t=${now}`];
      const targets = isWordPress
        ? [...wpAjaxNorm, ...restNorm]
        : [...nodeNorm, ...restNorm, ...wpAjaxNorm];

      let lastError = '';
      for (const targetUrl of targets) {
        try {
          const res = await fetchWithTimeout(
            targetUrl,
            {
              method: 'POST',
              headers: adminHeaders,
              body: bodyStr,
              cache: 'no-store',
              credentials: 'same-origin',
            },
            8000
          );
          if (res.status === 404 || res.status === 405) continue;
          const rawText = await res.text();
          let parsed: any = null;
          try {
            parsed = rawText ? JSON.parse(rawText) : null;
          } catch {
            parsed = null;
          }
          const inner = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
          if (res.ok && (!parsed || parsed.success !== false)) {
            if (inner && typeof inner === 'object') {
              this.applyAuthoritativeServerState(inner, true);
            }
            this.fetchedAdminTabs.clear();
            this.lastServerPulledHash.clear();
            return inner || { success: true };
          }
          lastError = inner?.message || inner?.error || parsed?.message || `HTTP ${res.status}`;
        } catch (err: any) {
          lastError = err?.message || 'Network error while normalizing IDs.';
        }
      }
      throw new Error(lastError || 'Unable to normalize sequential IDs on server.');
    } finally {
      this.endMutation();
    }
  }

  private async executePendingServerPush(): Promise<void> {
    if (this.pushDebounceTimer) {
      clearTimeout(this.pushDebounceTimer);
      this.pushDebounceTimer = null;
    }
    if (Object.keys(this.pendingPushPayload).length === 0) return;

    const rawPending = { ...this.pendingPushPayload };
    this.inFlightPushPayload = {
      ...this.inFlightPushPayload,
      ...rawPending,
    };
    this.pendingPushPayload = {};
    this.beginMutation();
    try {
      const pushIdent = resolveActiveTabSessionIdentity(
        this.activeDashboardRole && this.activeDashboardRole !== 'guest' ? this.activeDashboardRole : undefined
      );
      const payloadToPush: Record<string, any> = {
        _clientId: this.clientId,
        _sessionToken: pushIdent.token || '',
      };
      if (pushIdent.role && pushIdent.role !== 'guest') {
        payloadToPush._sessionRole = pushIdent.role;
      }
      if (pushIdent.userId && pushIdent.userId !== 'guest') {
        payloadToPush._sessionUserId = pushIdent.userId;
      }
      if (pushIdent.email) {
        payloadToPush._sessionEmail = pushIdent.email;
      }
      for (const [k, v] of Object.entries(rawPending)) {
        if (k === '_replace' || k === 'deletedIds') continue;
        if (Array.isArray(v)) {
          const cleanArr = v.filter((item: any) => !isRecordDeletedByMap(item, this.deletedIds));
          payloadToPush[k] = await this.compactCollectionItemsForServer(cleanArr);
        } else {
          payloadToPush[k] = v;
        }
      }

      const { isWordPress, syncUrl, ajaxUrl, headers } = getRestEndpoints();
      const scopedPushHeaders = getScopedSessionHeaders(headers, pushIdent.role, pushIdent.userId, pushIdent.email);
      const cb = Date.now();
      const rand = Math.random().toString(36).slice(2, 7);
      const bodyStr = JSON.stringify(payloadToPush);
      const pushTargets = isWordPress
        ? [
            ...(ajaxUrl
              ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_sync_mutation&_t=${cb}&_r=${rand}`]
              : []),
            `${syncUrl}${syncUrl.includes('?') ? '&' : '?'}_t=${cb}&_r=${rand}`,
          ]
        : [
            `/api/state?_t=${cb}&_r=${rand}`,
            `${syncUrl}${syncUrl.includes('?') ? '&' : '?'}_t=${cb}&_r=${rand}`,
          ];

      let res: Response | null = null;
      for (const targetUrl of pushTargets) {
        const candidateRes = await fetchWithTimeoutSafe(
          targetUrl,
          {
            method: 'POST',
            headers: scopedPushHeaders,
            body: bodyStr,
            cache: 'no-store',
            credentials: 'same-origin',
          },
          6000
        );
        if (candidateRes && candidateRes.ok) {
          res = candidateRes;
          break;
        }
      }
      if (res && res.ok) {
        try {
          const rawText = await res.text();
          const resData = rawText ? JSON.parse(rawText) : null;
          if (resData && typeof resData === 'object') {
            this.inFlightPushPayload = {};
            this.applyAuthoritativeServerState(resData, false);
          }
        } catch {
          // Ignore JSON parse errors
        }
      }
    } catch {
      // Non-blocking network fallback
    } finally {
      this.inFlightPushPayload = {};
      this.endMutation();
    }
  }

  public async flushNow(): Promise<void> {
    await this.executePendingServerPush();
  }

  private queueServerPush(storageKey: string, value: any) {
    const stateProp = STORAGE_KEY_TO_STATE_PROP[storageKey];
    if (!stateProp || typeof window === 'undefined') return;

    this.pendingPushPayload[stateProp] = Array.isArray(value)
      ? rehydrateVaultPointersInList(value)
      : value;

    if (this.pushDebounceTimer) {
      clearTimeout(this.pushDebounceTimer);
    }

    this.pushDebounceTimer = setTimeout(() => {
      this.executePendingServerPush();
    }, 10);
  }

  public broadcast(key: string, value: any, syncToBackend = true) {
    const cleanValue = Array.isArray(value)
      ? value.filter((item: any) => !isRecordDeletedByMap(item, this.deletedIds))
      : value;

    let serialized = '';
    try {
      serialized = JSON.stringify(cleanValue);
      if (this.lastBroadcastHash.get(key) === serialized) {
        return;
      }
      this.lastBroadcastHash.set(key, serialized);
    } catch {
      // Continue if serialization check fails
    }

    // Notify in-tab listeners immediately so React state in App.tsx and active portals stays in lockstep
    this.notifyListeners(key, cleanValue);

    if (this.channel) {
      try {
        this.channel.postMessage({
          type: 'STATE_UPDATE',
          key,
          value: cleanValue,
          timestamp: Date.now(),
        });
      } catch {
        // Ignore cloning errors
      }
    }

    // Strictly honor syncToBackend=false so local cache broadcasts & deletes never fire racing POST /sync pushes
    if (syncToBackend) {
      this.queueServerPush(key, cleanValue);
    }
  }

  public subscribe(callback: SyncEventCallback): () => void {
    this.listeners.add(callback);
    if (
      typeof window !== 'undefined' &&
      this.activeMutations === 0 &&
      !this.pullInFlight &&
      this.hasInitialPullCompleted &&
      Date.now() - this.lastPullCompletedAt > 8000
    ) {
      this.pullUnifiedStateFromServer(false);
    }
    return () => {
      this.listeners.delete(callback);
    };
  }

  private pendingNotifications: Map<string, any> = new Map();
  private notifyTimeout: ReturnType<typeof setTimeout> | null = null;

  private notifyListeners(key: string, value: any) {
    const activeDeletedMap = { ...getPersistedDeletedIds(), ...this.deletedIds };
    const sanitizedValue = Array.isArray(value)
      ? value.filter((item: any) => !isRecordDeletedByMap(item, activeDeletedMap))
      : value;

    try {
      this.lastBroadcastHash.set(key, JSON.stringify(sanitizedValue));
    } catch {
      // Ignore
    }

    this.pendingNotifications.set(key, sanitizedValue);

    if (this.notifyTimeout) {
      clearTimeout(this.notifyTimeout);
    }

    this.notifyTimeout = setTimeout(() => {
      const entries = Array.from(this.pendingNotifications.entries());
      this.pendingNotifications.clear();
      this.notifyTimeout = null;

      const latestDeletedMap = { ...getPersistedDeletedIds(), ...this.deletedIds };
      const now = Date.now();
      entries.forEach(([k, v]) => {
        const finalVal = Array.isArray(v)
          ? v.filter((item: any) => !isRecordDeletedByMap(item, latestDeletedMap))
          : v;
        this.listeners.forEach((listener) => {
          try {
            listener({ key: k, value: finalVal, timestamp: now });
          } catch (e) {
            console.error('Error in sync listener:', e);
          }
        });
      });
    }, 25);
  }

  private inFlightQualificationFetches = new Map<string, Promise<string>>();

  /**
   * Lazily fetches a single qualification document's attachment payload on Preview/Download
   * so list endpoints stay tiny and never ship megabytes of inline base64 data.
   */
  public async fetchQualificationAttachment(docId: string): Promise<string> {
    const cleanId = String(docId || '').trim();
    if (!cleanId || typeof window === 'undefined') return '';
    const existing = this.inFlightQualificationFetches.get(cleanId);
    if (existing) return existing;

    const reqPromise = (async (): Promise<string> => {
      try {
        const { isWordPress, restUrl, ajaxUrl, headers } = getRestEndpoints();
        const cb = Date.now();
        const qs = `id=${encodeURIComponent(cleanId)}&_t=${cb}`;
        const candidates = isWordPress
          ? [
              ...(ajaxUrl
                ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_qualification_file&${qs}`]
                : []),
              `${restUrl}qualification-file?${qs}`,
            ]
          : [`${restUrl}qualification-file?${qs}`];

        for (let i = 0; i < candidates.length; i += 1) {
          try {
            const res = await fetchWithTimeout(
              candidates[i],
              {
                method: 'GET',
                headers,
                cache: 'no-store',
                credentials: 'same-origin',
              },
              i === 0 ? 5000 : 3500
            );
            if (!res || !res.ok) continue;
            const parsed = await res.json().catch(() => null);
            const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
            const resolvedUrl = typeof data?.fileUrl === 'string' ? data.fileUrl.trim() : '';
            if (resolvedUrl) {
              return resolvedUrl;
            }
          } catch {
            // Try next candidate
          }
        }
        return '';
      } finally {
        this.inFlightQualificationFetches.delete(cleanId);
      }
    })();

    this.inFlightQualificationFetches.set(cleanId, reqPromise);
    return reqPromise;
  }
}

export const syncManager = new CrossTabSyncManager();

/**
 * Persists user credentials to both localStorage and the unified server database
 * so the exact same password works across desktop, mobile, and tablet devices.
 */
export async function syncCredentialsToServer(params: {
  email: string;
  password: string;
  role?: string;
  name?: string;
  previousEmail?: string;
}): Promise<void> {
  const cleanEmail = String(params.email || '').trim().toLowerCase();
  const cleanPass = String(params.password || '').trim();
  const cleanPrev = String(params.previousEmail || '').trim().toLowerCase();
  if (!cleanEmail || !cleanPass) return;

  try {
    if (cleanPrev && cleanPrev !== cleanEmail) {
      localStorage.removeItem(`ador_password_${cleanPrev}`);
      localStorage.removeItem(`ador_user_role_${cleanPrev}`);
    }
    localStorage.setItem(`ador_password_${cleanEmail}`, cleanPass);
    if (params.role) {
      localStorage.setItem(`ador_user_role_${cleanEmail}`, params.role);
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const { isWordPress, credUrl, ajaxUrl, headers } = getRestEndpoints();
    const cb = Date.now();
    const body = JSON.stringify({
      email: cleanEmail,
      password: cleanPass,
      role: params.role || 'user',
      name: params.name || '',
      previousEmail: cleanPrev || undefined,
    });
    const useKeepalive = body.length < 60000;
    const credTargets = isWordPress
      ? [
          ...(ajaxUrl ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_credentials&_t=${cb}`] : []),
          `${credUrl}${credUrl.includes('?') ? '&' : '?'}_t=${cb}`,
        ]
      : [
          `/api/auth/credentials?_t=${cb}`,
          `${credUrl}${credUrl.includes('?') ? '&' : '?'}_t=${cb}`,
        ];
    for (let i = 0; i < credTargets.length; i += 1) {
      const targetUrl = credTargets[i];
      const res = await fetchWithTimeoutSafe(
        targetUrl,
        {
          method: 'POST',
          headers,
          body,
          cache: 'no-store',
          credentials: 'same-origin',
          keepalive: useKeepalive,
        },
        i === 0 ? 2200 : 1800
      );
      if (res && res.ok) break;
    }
  } catch {
    // Offline fallback
  }
}

let sessionMutationEpoch = 0;

/**
 * Persists the active authenticated user session with a long-lived token across localStorage,
 * sessionStorage, cookies, and the centralized server session store so browser refreshes never lose session state.
 */
export async function syncSessionToServer(user: any, activeView?: string): Promise<void> {
  if (!user || typeof user !== 'object' || !user.role || user.role === 'guest' || typeof window === 'undefined') {
    return;
  }
  try {
    if (window.sessionStorage?.getItem('ador_exited_portal') === 'true') {
      return;
    }
  } catch {}
  const normRole = normalizeSessionRole(user.role);
  if (!normRole) return;
  const callEpoch = sessionMutationEpoch;
  const token = writeRoleSessionState(user, getRoleSessionToken(normRole), activeView || normRole);
  try {
    const { isWordPress, restUrl, ajaxUrl, headers } = getRestEndpoints();
    const scopedHeaders = getScopedSessionHeaders(headers, normRole, String(user.id || ''), String(user.email || ''));
    const cb = Date.now();
    const body = JSON.stringify({
      token,
      role: normRole,
      userId: String(user.id || '').trim(),
      email: String(user.email || '').trim().toLowerCase(),
      user,
      activeView: activeView || normRole,
    });
    const sessionTargets = isWordPress
      ? [
          ...(ajaxUrl ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_session&_t=${cb}`] : []),
          `${restUrl}session?_t=${cb}`,
        ]
      : [
          `/api/auth/session?_t=${cb}`,
          `${restUrl}session?_t=${cb}`,
        ];
    for (let i = 0; i < sessionTargets.length; i += 1) {
      if (sessionMutationEpoch !== callEpoch) return;
      const targetUrl = sessionTargets[i];
      const res = await fetchWithTimeoutSafe(
        targetUrl,
        {
          method: 'POST',
          headers: scopedHeaders,
          body,
          cache: 'no-store',
          credentials: 'same-origin',
          keepalive: body.length < 60000,
        },
        i === 0 ? 2200 : 1800
      );
      if (res && res.ok) {
        const parsed = await res.json().catch(() => null);
        const resData = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (resData?.session?.token) {
          writeRoleSessionState(user, resData.session.token, activeView || normRole);
        }
        break;
      }
    }
  } catch {
    // Non-blocking fallback
  }
}

export async function clearSessionOnServer(roleHint?: string, userIdHint?: string, emailHint?: string): Promise<void> {
  sessionMutationEpoch += 1;
  syncManager.resetCachesForSessionChange();
  if (typeof window === 'undefined') return;
  const resolved = resolveActiveTabSessionIdentity(roleHint, userIdHint, emailHint);
  const normRole = normalizeSessionRole(roleHint || resolved.role) || '';
  const token = normRole ? getRoleSessionToken(normRole) : resolved.token;

  if (normRole) {
    clearRoleSessionState(normRole);
  }
  safeStorage.removeItem('ador_auth_session_token');
  safeStorage.removeItem('ador_current_user');
  try {
    window.localStorage?.removeItem('ador_auth_session_token');
    window.localStorage?.removeItem('ador_current_user');
    window.sessionStorage?.removeItem('ador_auth_session_token');
    window.sessionStorage?.removeItem('ador_current_user');
    window.sessionStorage?.removeItem('ador_tab_session_binding_v1');
    window.sessionStorage?.removeItem('ador_session_authenticated');
  } catch {}
  try {
    const { isWordPress, restUrl, ajaxUrl, headers } = getRestEndpoints();
    const scopedHeaders = getScopedSessionHeaders(headers, normRole || undefined, resolved.userId, resolved.email);
    const cb = Date.now();
    const body = JSON.stringify({
      token,
      role: normRole || undefined,
      userId: resolved.userId || undefined,
      email: resolved.email || undefined,
      clear: true,
    });
    const sessionTargets = isWordPress
      ? [
          ...(ajaxUrl ? [`${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_session&_t=${cb}`] : []),
          `${restUrl}session?_t=${cb}`,
        ]
      : [
          `/api/auth/session?_t=${cb}`,
          `${restUrl}session?_t=${cb}`,
        ];
    for (let i = 0; i < sessionTargets.length; i += 1) {
      const targetUrl = sessionTargets[i];
      const res = await fetchWithTimeoutSafe(
        targetUrl,
        {
          method: 'POST',
          headers: scopedHeaders,
          body,
          cache: 'no-store',
          credentials: 'same-origin',
          keepalive: true,
        },
        i === 0 ? 2200 : 1800
      );
      if (res && res.ok) break;
    }
  } catch {}
}

export interface DeletedAccountEntry {
  role: 'parent' | 'tutor';
  email?: string;
  id?: string;
  emails?: string[];
  ids?: string[];
  deletedAt: number;
}

export interface ExpiredAccountNotice {
  role: 'parent' | 'tutor';
  email?: string;
  at?: number;
}

const DELETED_ACCOUNTS_KEY = 'ador_deleted_accounts';
const EXPIRED_NOTICE_SESSION_KEY = 'ador_expired_account_notice';

export function getPersistedDeletedAccounts(): Record<string, DeletedAccountEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = safeStorage.getItem(DELETED_ACCOUNTS_KEY) || localStorage.getItem(DELETED_ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function recordPersistedDeletedAccounts(
  entries: Record<string, DeletedAccountEntry>
): Record<string, DeletedAccountEntry> {
  if (typeof window === 'undefined' || !entries || typeof entries !== 'object') return {};
  const merged: Record<string, DeletedAccountEntry> = { ...getPersistedDeletedAccounts() };
  let changed = false;
  for (const [rawKey, entry] of Object.entries(entries)) {
    const k = String(rawKey || '').trim().toLowerCase();
    if (!k || !entry || typeof entry !== 'object') continue;
    const role = entry.role === 'parent' || entry.role === 'tutor' ? entry.role : null;
    if (!role) continue;
    const ts = Number(entry.deletedAt || 0);
    const prevTs = Number(merged[k]?.deletedAt || 0);
    if (ts >= prevTs) {
      merged[k] = { ...entry, role, deletedAt: ts || Date.now() };
      changed = true;
    }
  }
  if (changed) {
    try {
      const serialized = JSON.stringify(merged);
      safeStorage.setItem(DELETED_ACCOUNTS_KEY, serialized);
      localStorage.setItem(DELETED_ACCOUNTS_KEY, serialized);
    } catch {}
  }
  return merged;
}

export function clearPersistedDeletedAccounts(keysOrIds: string[]): void {
  if (typeof window === 'undefined' || !Array.isArray(keysOrIds) || keysOrIds.length === 0) return;
  const targets = new Set(keysOrIds.map((v) => String(v || '').trim().toLowerCase()).filter(Boolean));
  if (targets.size === 0) return;
  const map = { ...getPersistedDeletedAccounts() };
  let changed = false;
  for (const [k, entry] of Object.entries(map)) {
    const kLow = k.toLowerCase();
    const idKey = kLow.startsWith('id:') ? kLow.slice(3) : '';
    const entryEmail = String(entry?.email || '').trim().toLowerCase();
    const entryId = String(entry?.id || '').trim().toLowerCase();
    const entryEmails = Array.isArray(entry?.emails)
      ? entry.emails.map((e) => String(e || '').trim().toLowerCase())
      : [];
    if (
      targets.has(kLow) ||
      (idKey && targets.has(idKey)) ||
      (entryEmail && targets.has(entryEmail)) ||
      (entryId && targets.has(entryId)) ||
      entryEmails.some((em) => targets.has(em))
    ) {
      delete map[k];
      changed = true;
    }
  }
  if (changed) {
    try {
      const serialized = JSON.stringify(map);
      safeStorage.setItem(DELETED_ACCOUNTS_KEY, serialized);
      localStorage.setItem(DELETED_ACCOUNTS_KEY, serialized);
    } catch {}
  }
}

export function findDeletedAccountEntry(
  role: 'parent' | 'tutor' | '',
  id?: string,
  email?: string
): DeletedAccountEntry | null {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanId = String(id || '').trim().toLowerCase();
  if (!cleanEmail && !cleanId) return null;
  const map = getPersistedDeletedAccounts();
  const matchesRoleAndEmail = (entry?: DeletedAccountEntry | null): boolean => {
    if (!entry || (role && entry.role !== role)) return false;
    if (cleanEmail) {
      const entryEmail = String(entry.email || '').trim().toLowerCase();
      const entryEmails = Array.isArray(entry.emails)
        ? entry.emails.map((e) => String(e || '').trim().toLowerCase())
        : [];
      if (entryEmail && entryEmail !== cleanEmail && !entryEmails.includes(cleanEmail)) {
        return false;
      }
    }
    return true;
  };

  if (cleanEmail && matchesRoleAndEmail(map[cleanEmail])) {
    return map[cleanEmail];
  }
  if (cleanId && matchesRoleAndEmail(map[`id:${cleanId}`])) {
    return map[`id:${cleanId}`];
  }
  for (const entry of Object.values(map)) {
    if (!matchesRoleAndEmail(entry)) continue;
    if (
      cleanEmail &&
      (String(entry.email || '').trim().toLowerCase() === cleanEmail ||
        (Array.isArray(entry.emails) &&
          entry.emails.some((e) => String(e || '').trim().toLowerCase() === cleanEmail)))
    ) {
      return entry;
    }
    if (
      !cleanEmail &&
      cleanId &&
      (String(entry.id || '').trim().toLowerCase() === cleanId ||
        (Array.isArray(entry.ids) &&
          entry.ids.some((x) => String(x || '').trim().toLowerCase() === cleanId)))
    ) {
      return entry;
    }
  }
  return null;
}

export function getStoredExpiredAccountNotice(): ExpiredAccountNotice | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage?.getItem(EXPIRED_NOTICE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.role === 'parent' || parsed.role === 'tutor')) {
      return parsed;
    }
  } catch {}
  return null;
}

export function setStoredExpiredAccountNotice(notice: ExpiredAccountNotice | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!notice) {
      window.sessionStorage?.removeItem(EXPIRED_NOTICE_SESSION_KEY);
    } else {
      window.sessionStorage?.setItem(
        EXPIRED_NOTICE_SESSION_KEY,
        JSON.stringify({ ...notice, at: notice.at || Date.now() })
      );
    }
  } catch {}
}

export function clearStoredExpiredAccountNotice(): void {
  setStoredExpiredAccountNotice(null);
}

/**
 * Non-destructive session reset for revoked/mismatched sessions when the account itself
 * was NOT deleted by an administrator (never marks deleted_accounts or removes credentials).
 */
export function dispatchSessionResetEvent(
  role: 'parent' | 'tutor' | 'admin',
  email?: string,
  userId?: string,
  reason?: string
): void {
  if (typeof window === 'undefined') return;
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanUserId = String(userId || '').trim();
  const isWordPress = Boolean(
    (window as any).ADOR_WP_CONFIG &&
      ((window as any).ADOR_WP_CONFIG.ajaxUrl ||
        (window as any).ADOR_WP_CONFIG.restUrl ||
        (window as any).ADOR_WP_CONFIG.nonce)
  );
  syncManager.resetCachesForSessionChange();
  clearRoleSessionState(role);
  clearSessionOnServer(role, cleanUserId, cleanEmail).catch(() => {});
  wipeUserScopedSessionState({
    role,
    email: cleanEmail || undefined,
    userId: cleanUserId || undefined,
    isRevoked: false,
    clearPrivateCollections: isWordPress,
  });
  try {
    window.dispatchEvent(
      new CustomEvent('ador_session_reset', {
        detail: {
          role,
          email: cleanEmail || undefined,
          userId: cleanUserId || undefined,
          reason: reason || 'session_revoked',
        },
      })
    );
  } catch {}
}

export function dispatchAccountExpiredEvent(
  role: 'parent' | 'tutor',
  email?: string,
  userId?: string
): void {
  if (typeof window === 'undefined') return;
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanUserId = String(userId || '').trim();
  const entryRecord: Record<string, DeletedAccountEntry> = {};
  if (cleanEmail) {
    entryRecord[cleanEmail] = { role, email: cleanEmail, id: cleanUserId || undefined, deletedAt: Date.now() };
  }
  if (cleanUserId && cleanUserId !== 'guest') {
    entryRecord[`id:${cleanUserId.toLowerCase()}`] = {
      role,
      email: cleanEmail || undefined,
      id: cleanUserId,
      deletedAt: Date.now(),
    };
  }
  if (Object.keys(entryRecord).length > 0) {
    recordPersistedDeletedAccounts(entryRecord);
  }
  syncManager.resetCachesForSessionChange();
  setStoredExpiredAccountNotice({ role, email: cleanEmail || undefined, at: Date.now() });
  clearRoleSessionState(role);
  clearSessionOnServer(role, cleanUserId, cleanEmail).catch(() => {});
  wipeUserScopedSessionState({
    role,
    email: cleanEmail || undefined,
    userId: cleanUserId || undefined,
    isRevoked: true,
    clearPrivateCollections: true,
  });
  try {
    window.dispatchEvent(
      new CustomEvent('ador_account_expired', {
        detail: { role, email: cleanEmail || undefined, userId: cleanUserId || undefined },
      })
    );
  } catch {}
}

/**
 * Fetches the authoritative credential record from the unified server database
 * before verifying sign-in so mobile and desktop never diverge.
 */
export async function fetchServerCredential(email: string): Promise<{
  email: string;
  password: string;
  role: string;
  name?: string;
  accountDeleted?: boolean;
  reason?: string;
  deletedAt?: number;
} | null> {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return null;

  try {
    const { isWordPress, credUrl, ajaxUrl, headers } = getRestEndpoints();
    const cb = Date.now();
    const credTargets = isWordPress
      ? [
          ...(ajaxUrl
            ? [
                `${ajaxUrl}${ajaxUrl.includes('?') ? '&' : '?'}action=ador_credentials&email=${encodeURIComponent(cleanEmail)}&_t=${cb}`,
              ]
            : []),
          `${credUrl}${credUrl.includes('?') ? '&' : '?'}email=${encodeURIComponent(cleanEmail)}&_t=${cb}`,
        ]
      : [
          `/api/auth/credentials?email=${encodeURIComponent(cleanEmail)}&_t=${cb}`,
          `${credUrl}${credUrl.includes('?') ? '&' : '?'}email=${encodeURIComponent(cleanEmail)}&_t=${cb}`,
        ];

    for (let i = 0; i < credTargets.length; i += 1) {
      const targetUrl = credTargets[i];
      const res = await fetchWithTimeoutSafe(
        targetUrl,
        {
          method: 'GET',
          headers,
          cache: 'no-store',
          credentials: 'same-origin',
        },
        i === 0 ? 2200 : 1800
      );
      if (res && res.ok) {
        const parsed = await res.json().catch(() => null);
        const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (data?.accountDeleted === true) {
          const delRole: 'parent' | 'tutor' = data.role === 'parent' ? 'parent' : 'tutor';
          const delAt = Number(data.deletedAt || Date.now());
          recordPersistedDeletedAccounts({
            [cleanEmail]: { role: delRole, email: cleanEmail, deletedAt: delAt },
          });
          try {
            localStorage.removeItem(`ador_password_${cleanEmail}`);
            localStorage.removeItem(`ador_user_role_${cleanEmail}`);
          } catch {}
          return {
            email: cleanEmail,
            password: '',
            role: delRole,
            accountDeleted: true,
            reason: data.reason || 'account_expired',
            deletedAt: delAt,
          };
        }
        if (data?.credential && typeof data.credential.password === 'string') {
          try {
            localStorage.setItem(`ador_password_${cleanEmail}`, data.credential.password);
            if (data.credential.role) {
              localStorage.setItem(`ador_user_role_${cleanEmail}`, data.credential.role);
            }
          } catch {
            // Ignore
          }
          return data.credential;
        }
      }
    }
  } catch {
    // Offline fallback
  }
  return null;
}
