import { safeStorage, getPersistedDeletedIds, isRecordDeletedByMap } from './safeStorage';

export function sanitizeJobTitle(title: string | undefined | null): string {
  if (!title) return '';
  return String(title)
    .replace(/\bTutorinng\b/gi, (match) => (match[0] === 'T' ? 'Tutoring' : 'tutoring'))
    .replace(/tutorin+g/gi, (match) => (match[0] === 'T' ? 'Tutoring' : 'tutoring'))
    .trim();
}

function parseSafeSeqNum(digits: string): number | null {
  if (!digits || digits.length >= 8) return null;
  const num = parseInt(digits, 10);
  if (isNaN(num) || num <= 0 || num >= 10000000) return null;
  return num;
}

export function extractSequentialNumericId(
  id: string | undefined | null,
  prefix: 'AP' | 'AT' | 'JOB'
): number {
  if (!id) return Number.MAX_SAFE_INTEGER;
  const clean = String(id).trim();
  const pattern =
    prefix === 'AP'
      ? /^AP[-_]?(\d+)$/i
      : prefix === 'AT'
      ? /^AT[-_]?(\d+)$/i
      : /^JOB[-_]?(\d+)$/i;
  const match = clean.match(pattern);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const num = parseSafeSeqNum(match[1]);
  return num === null ? Number.MAX_SAFE_INTEGER : num;
}

export function compareBySequentialId(
  a: { id?: string; shortTutorId?: string; parentId?: string } | null | undefined,
  b: { id?: string; shortTutorId?: string; parentId?: string } | null | undefined,
  prefix: 'AP' | 'AT' | 'JOB'
): number {
  const resolvePrimaryCandidate = (rec: any): string => {
    if (!rec || typeof rec !== 'object') return '';
    const directId = String(rec.id || '').trim();
    if (extractSequentialNumericId(directId, prefix) !== Number.MAX_SAFE_INTEGER) {
      return directId;
    }
    if (prefix === 'AT') {
      const shortId = String(rec.shortTutorId || '').trim();
      if (extractSequentialNumericId(shortId, 'AT') !== Number.MAX_SAFE_INTEGER) {
        return shortId;
      }
    }
    if (prefix === 'AP') {
      const pId = String(rec.parentId || '').trim();
      if (extractSequentialNumericId(pId, 'AP') !== Number.MAX_SAFE_INTEGER) {
        return pId;
      }
    }
    return directId;
  };
  const idA = resolvePrimaryCandidate(a);
  const idB = resolvePrimaryCandidate(b);
  const numA = extractSequentialNumericId(idA, prefix);
  const numB = extractSequentialNumericId(idB, prefix);
  if (numA !== numB) {
    return numA - numB;
  }
  return idA.localeCompare(idB, undefined, { numeric: true, sensitivity: 'base' });
}

export function normalizeSequentialId(
  id: string | undefined | null,
  prefix: 'AP' | 'AT' | 'JOB'
): string | null {
  if (!id) return null;
  const clean = String(id).trim();
  const pattern =
    prefix === 'AP' ? /^AP[-_]?(\d+)$/i : prefix === 'AT' ? /^AT[-_]?(\d+)$/i : /^JOB[-_]?(\d+)$/i;
  const match = clean.match(pattern);
  if (!match) return null;
  const num = parseSafeSeqNum(match[1]);
  if (num === null) return null;
  return `${prefix}${String(num).padStart(3, '0')}`;
}

export function formatShortTutorId(id: string | undefined | null, fallbackIndex?: number): string {
  const normalized = normalizeSequentialId(id, 'AT');
  if (normalized) return normalized;
  const seq = (fallbackIndex ?? 0) + 1;
  return `AT${String(seq).padStart(3, '0')}`;
}

export function formatShortParentId(id: string | undefined | null, fallbackIndex?: number): string {
  const normalized = normalizeSequentialId(id, 'AP');
  if (normalized) return normalized;
  const seq = (fallbackIndex ?? 0) + 1;
  return `AP${String(seq).padStart(3, '0')}`;
}

export function formatShortJobId(id: string | undefined | null, fallbackIndex?: number): string {
  const normalized = normalizeSequentialId(id, 'JOB');
  if (normalized) return normalized;
  const seq = (fallbackIndex ?? 0) + 1;
  return `JOB${String(seq).padStart(3, '0')}`;
}

const IDGEN_BLOCKED_MOCK_EMAILS = new Set([
  'tutor03@gmail.com',
  'tutor0@gmail.com',
  'sarah.j@example.com',
  'david.c@example.com',
  'elena.r@example.com',
  'almaz.m@gmail.com',
  'dawit.y@gmail.com',
  'daniel.k@gmail.com',
  'kassahun.b@gmail.com',
  'bethlehem.t@gmail.com',
  'dawit.b@gmail.com',
  'henok.t@adortutorial.com',
  'ruhamahailu@gmail.com',
]);

export function isLiveOpenJobStatus(status: unknown, isClosed?: boolean): boolean {
  if (isClosed === true) return false;
  if (status === undefined || status === null || String(status).trim() === '') return true;
  const norm = String(status).trim().toLowerCase();
  return norm === 'published' || norm === 'open' || norm === 'active';
}

function isMockOrBlockedRecord(rec: any): boolean {
  if (!rec || typeof rec !== 'object') return true;
  const email = String(rec.email || rec.parentEmail || rec.tutorEmail || '').trim().toLowerCase();
  if (email && IDGEN_BLOCKED_MOCK_EMAILS.has(email)) return true;
  const idStr = String(rec.id || rec.tutorId || '').trim().toLowerCase();
  if (idStr === 'tutor03' || idStr === 'tutor0' || idStr === 'tutor03@gmail.com') return true;
  const nameStr = String(rec.fullName || rec.parentFullName || rec.name || '').trim().toLowerCase();
  if (nameStr === 'i love it' || nameStr === 'henok tadesse') return true;
  if (rec.isMock === true || rec.mock === true) return true;
  return false;
}

function isSoftDeletedRecord(rec: any): boolean {
  if (!rec || typeof rec !== 'object') return true;
  if (rec.deletedAt || rec.isDeleted || rec.deleted) return true;
  const st = String(rec.status || '').trim().toLowerCase();
  const pst = String(rec.profileStatus || '').trim().toUpperCase();
  return st === 'deleted' || pst === 'DELETED';
}

function findLowestAvailableSeqNum(usedNums: Set<number>): number {
  let candidate = 1;
  while (usedNums.has(candidate)) {
    candidate++;
  }
  return candidate;
}

export function getNextTutorId(existingTutors?: { id: string }[]): string {
  const usedNums = new Set<number>();
  const deletedMap = getPersistedDeletedIds();
  const checkList = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const t of list) {
      if (!t || isSoftDeletedRecord(t) || isRecordDeletedByMap(t, deletedMap) || isMockOrBlockedRecord(t)) continue;
      if (t.role && String(t.role).toLowerCase() !== 'tutor' && t.tutorId === undefined && t.specialties === undefined && t.qualificationTier === undefined) continue;
      const m = String(t?.id || '').trim().match(/^AT[-_]?(\d+)$/i);
      if (m) {
        const val = parseSafeSeqNum(m[1]);
        if (val !== null) usedNums.add(val);
      }
    }
  };

  if (Array.isArray(existingTutors)) {
    checkList(existingTutors);
  } else {
    try {
      checkList(JSON.parse(safeStorage.getItem('ador_tutors') || '[]'));
      checkList(JSON.parse(safeStorage.getItem('ador_tutor_registrations') || '[]'));
      checkList(JSON.parse(safeStorage.getItem('ador_pending_registrations_v1') || '[]'));
      const portalState = JSON.parse(safeStorage.getItem('ador_portal_state') || '{}');
      checkList(portalState?.tutors || []);
      checkList(portalState?.tutorRegistrations || []);
    } catch {}
  }

  const nextNum = findLowestAvailableSeqNum(usedNums);
  return `AT${String(nextNum).padStart(3, '0')}`;
}

export function getNextParentId(existingParents?: { id: string }[]): string {
  const usedNums = new Set<number>();
  const deletedMap = getPersistedDeletedIds();
  const checkList = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const p of list) {
      if (!p || isSoftDeletedRecord(p) || isRecordDeletedByMap(p, deletedMap) || isMockOrBlockedRecord(p)) continue;
      if (p.role && String(p.role).toLowerCase() !== 'parent' && p.parentFullName === undefined && p.studentFullName === undefined) continue;
      const m = String(p?.id || '').trim().match(/^AP[-_]?(\d+)$/i);
      if (m) {
        const val = parseSafeSeqNum(m[1]);
        if (val !== null) usedNums.add(val);
      }
    }
  };

  if (Array.isArray(existingParents)) {
    checkList(existingParents);
  } else {
    try {
      checkList(JSON.parse(safeStorage.getItem('ador_parent_registrations') || '[]'));
      checkList(JSON.parse(safeStorage.getItem('ador_pending_registrations_v1') || '[]'));
      const portalState = JSON.parse(safeStorage.getItem('ador_portal_state') || '{}');
      checkList(portalState?.parents || []);
      checkList(portalState?.parentRegistrations || []);
    } catch {}
  }

  const nextNum = findLowestAvailableSeqNum(usedNums);
  return `AP${String(nextNum).padStart(3, '0')}`;
}

export function getNextJobId(existingJobs?: { id: string }[]): string {
  const usedNums = new Set<number>();
  const deletedMap = getPersistedDeletedIds();
  const checkList = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const j of list) {
      if (!j || isSoftDeletedRecord(j) || isRecordDeletedByMap(j, deletedMap) || isMockOrBlockedRecord(j)) continue;
      const m = String(j?.id || '').trim().match(/^JOB[-_]?(\d+)$/i);
      if (m) {
        const val = parseSafeSeqNum(m[1]);
        if (val !== null) usedNums.add(val);
      }
    }
  };

  if (Array.isArray(existingJobs)) {
    checkList(existingJobs);
  } else {
    try {
      checkList(JSON.parse(safeStorage.getItem('ador_jobs') || '[]'));
      checkList(JSON.parse(safeStorage.getItem('ador_portal_state') || '{}')?.jobs || []);
    } catch {}
  }

  const nextNum = findLowestAvailableSeqNum(usedNums);
  return `JOB${String(nextNum).padStart(3, '0')}`;
}

export function buildEmailBoundTutorId(email: string | undefined | null, existingTutors?: { id: string; email?: string }[]): string {
  const clean = String(email || '').trim().toLowerCase();
  const deletedMap = getPersistedDeletedIds();
  if (!clean) return getNextTutorId(existingTutors);

  const searchList = (list: any[]): string | null => {
    if (!Array.isArray(list)) return null;
    const found = list.find(
      (t) =>
        t &&
        !isRecordDeletedByMap(t, deletedMap) &&
        !isMockOrBlockedRecord(t) &&
        String(t.email || '').trim().toLowerCase() === clean
    );
    const normalized = normalizeSequentialId(found?.id, 'AT');
    if (normalized) return normalized;
    return null;
  };

  if (Array.isArray(existingTutors)) {
    const matched = searchList(existingTutors);
    if (matched) return matched;
    return getNextTutorId(existingTutors);
  }

  try {
    const combined = [
      ...(JSON.parse(safeStorage.getItem('ador_tutors') || '[]') || []),
      ...(JSON.parse(safeStorage.getItem('ador_tutor_registrations') || '[]') || []),
    ];
    const matched = searchList(combined);
    if (matched) return matched;
  } catch {}
  return getNextTutorId(existingTutors);
}

export function buildEmailBoundParentId(email: string | undefined | null, existingParents?: { id: string; email?: string }[]): string {
  const clean = String(email || '').trim().toLowerCase();
  const deletedMap = getPersistedDeletedIds();
  if (!clean) return getNextParentId(existingParents);

  const searchList = (list: any[]): string | null => {
    if (!Array.isArray(list)) return null;
    const found = list.find(
      (p) =>
        p &&
        !isRecordDeletedByMap(p, deletedMap) &&
        !isMockOrBlockedRecord(p) &&
        String(p.email || '').trim().toLowerCase() === clean
    );
    const normalized = normalizeSequentialId(found?.id, 'AP');
    if (normalized) return normalized;
    return null;
  };

  if (Array.isArray(existingParents)) {
    const matched = searchList(existingParents);
    if (matched) return matched;
    return getNextParentId(existingParents);
  }

  try {
    const savedParents = JSON.parse(safeStorage.getItem('ador_parent_registrations') || '[]') || [];
    const matched = searchList(savedParents);
    if (matched) return matched;
  } catch {}
  return getNextParentId(existingParents);
}

export function reindexCollection<T extends { id: string }>(list: T[], prefix: 'AP' | 'AT' | 'JOB' | 'job'): T[] {
  if (!Array.isArray(list)) return [];
  const resolvedPrefix = prefix === 'job' || prefix === 'JOB' ? 'JOB' : prefix;
  return list.map((item, index) => {
    const seq = index + 1;
    const newId = `${resolvedPrefix}${String(seq).padStart(3, '0')}`;
    return { ...item, id: newId };
  });
}
