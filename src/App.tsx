import React, { useState, useEffect, useMemo, useRef, useCallback, Suspense } from 'react';
import { 
  ActiveView, 
  SupportedLanguage, 
  PaymentRecord, 
  TutorProfile, 
  TutoringJob, 
  JobApplication, 
  MonthlyReport,
  CurrentUser,
  ParentRegistration19,
  TutorRegistration21,
  SubAdminUser,
  AdminDesignation,
  TutorMonthlyPayout,
  EducationalBlogPost
} from './types';
import { 
  INITIAL_PAYMENTS, 
  INITIAL_TUTORS, 
  INITIAL_JOBS, 
  INITIAL_APPLICATIONS, 
  INITIAL_REPORTS,
  INITIAL_SUBADMINS,
  INITIAL_TUTOR_PAYOUTS
} from './data/initialData';
import { TRANSLATIONS } from './data/translations';
import { getAuthTranslations } from './data/authTranslations';
import { AlertCircle, UserPlus } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { PublicWebsite } from './components/PublicWebsite';
import { ToastContainer, ToastMessage } from './components/Toast';
import { PreviewPluginDownloadButton } from './components/PreviewPluginDownloadButton';
import { ErrorBoundary, isChunkOrModuleLoadError, triggerGuardedHardReload } from './components/ErrorBoundary';
import { DashboardSkeleton } from './components/DashboardSkeleton';
import { PortalGatewayPage } from './components/PortalGatewayPage';
import { UserUniquenessCheckItem } from './utils/ethiopianValidation';
import type { TutorProfileUpdatePayload } from './components/TutorProfileUpdateModal';

function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await importer();
      } catch (err) {
        lastError = err;
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
      }
    }
    if (isChunkOrModuleLoadError(lastError)) {
      triggerGuardedHardReload();
    }
    throw lastError;
  });
}

import { ReceiptModal } from './components/ReceiptModal';
import { NewJobModal } from './components/NewJobModal';
import { PublicApplyModal } from './components/PublicApplyModal';
import { RoleSelectModal } from './components/RoleSelectModal';
import { AccessDeniedModal } from './components/AccessDeniedModal';
import { TutorRegistrationModal } from './components/TutorRegistrationModal';
import { SignInModal } from './components/SignInModal';
const ParentRegistrationModal = lazyWithRetry(() => import('./components/ParentRegistrationModal').then(m => ({ default: m.ParentRegistrationModal })));
const AdminRegistrationModal = lazyWithRetry(() => import('./components/AdminRegistrationModal').then(m => ({ default: m.AdminRegistrationModal })));
const TutorPendingApprovalScreen = lazyWithRetry(() => import('./components/TutorPendingApprovalScreen').then(m => ({ default: m.TutorPendingApprovalScreen })));
const ParentPendingApprovalScreen = lazyWithRetry(() => import('./components/ParentPendingApprovalScreen').then(m => ({ default: m.ParentPendingApprovalScreen })));
const loadParentPortal = () => import('./components/ParentPortal').then(m => ({ default: m.ParentPortal }));
const loadTutorPortal = () => import('./components/TutorPortal').then(m => ({ default: m.TutorPortal }));
const loadAdminPortal = () => import('./components/AdminPortal').then(m => ({ default: m.AdminPortal }));
const ParentPortal = lazyWithRetry(loadParentPortal);
const TutorPortal = lazyWithRetry(loadTutorPortal);
const AdminPortal = lazyWithRetry(loadAdminPortal);
const FirebasePasswordResetModal = lazyWithRetry(() => import('./components/FirebasePasswordResetModal').then(m => ({ default: m.FirebasePasswordResetModal })));
import {
  syncManager,
  syncSessionToServer,
  clearSessionOnServer,
  fetchWithTimeoutSafe,
  findDeletedAccountEntry,
  ExpiredAccountNotice,
  getStoredExpiredAccountNotice,
  setStoredExpiredAccountNotice,
  clearStoredExpiredAccountNotice,
  clearPersistedDeletedAccounts,
  dispatchAccountExpiredEvent,
  dispatchSessionResetEvent,
} from './utils/syncManager';
import {
  safeStorage,
  PENDING_REGISTRATIONS_KEY,
  getStoredRegistrations,
  saveRegistration,
  updateStoredRegistrationStatus,
  removeStoredRegistration,
  purgeDeletedRecordFromStorage,
  getPersistedDeletedIds,
  isRecordDeletedByMap,
  areEntityArraysEqual,
  wipeUserScopedSessionState,
  writeRoleSessionState,
  getRoleSessionToken,
  clearRoleSessionState,
  normalizeSessionRole,
} from './utils/safeStorage';
import { purgeEntityFromVault, getCachedVaultRecord, resolveVaultDataUrlAsync } from './utils/documentVaultDb';
import { applyProfilePhotoToRecord, pickProfilePhotoFromRecord } from './utils/profilePhoto';
import { redirectToAdorTutorsTelegram } from './utils/telegramRedirect';
import {
  parseDeepRoute,
  findJobByRouteParam,
  getJobCanonicalPath,
  syncDocumentSeoAndSchema,
  sanitizeSafeDocumentUrl,
  resolveSitePath,
  AdminDeskTab,
  ParentDeskTab,
  TutorDeskTab,
  ADMIN_DESK_TO_SLUG,
  PARENT_DESK_TO_SLUG,
  TUTOR_DESK_TO_SLUG,
  resolveAdminTabFromParam,
  resolveParentTabFromParam,
  resolveTutorTabFromParam,
  pushDeepLinkState,
  DOM_ID_TO_SECTION_PARAM,
  scrollToWebsiteSection,
  getDeskSlugForRole,
  scrollToDashboardDesk,
  DedicatedGatewayRoute,
  GATEWAY_ROUTE_META,
  pushGatewayRouteState,
  isBackForwardBrowserNavigation,
} from './utils/seoAndRouting';
import { KeyRound, Briefcase, X, ArrowRight } from 'lucide-react';
import {
  getNextJobId,
  getNextParentId,
  getNextTutorId,
  formatShortJobId,
  formatShortTutorId,
  formatShortParentId,
  normalizeSequentialId,
  buildEmailBoundTutorId,
  buildEmailBoundParentId,
  isLiveOpenJobStatus,
  compareBySequentialId,
} from './utils/idGenerator';

// Strict identity resolver: When an authenticated user has an email address,
// we MUST resolve strictly by email so a colliding or stale userId never loads
// another tutor's or parent's profile (e.g., tutor03@gmail.com).
function findEntityByEmailOrSafeId<T extends { id?: string; email?: string }>(
  list: T[],
  userId?: string,
  userEmail?: string
): T | undefined {
  if (!Array.isArray(list) || list.length === 0) return undefined;
  const isActive = (item: any) =>
    Boolean(item) &&
    String(item.status || '').trim().toLowerCase() !== 'deleted' &&
    !item.deletedAt;
  const cleanEmail = (userEmail || '').trim().toLowerCase();
  if (cleanEmail) {
    if (MOCK_EMAILS_SET.has(cleanEmail)) {
      return undefined;
    }
    return list.find(item => isActive(item) && (item.email || '').trim().toLowerCase() === cleanEmail);
  }
  const cleanId = (userId || '').trim();
  if (cleanId) {
    if (MOCK_IDS_SET.has(cleanId) || cleanId.toLowerCase() === 'tutor03') return undefined;
    return list.find(item => {
      if (!isActive(item) || (item.id || '').trim().toLowerCase() !== cleanId.toLowerCase()) return false;
      return !isLegacyMockRecord(item);
    });
  }
  return undefined;
}

function isSameEntityAccount(
  rec: { id?: string; email?: string } | null | undefined,
  targetId?: string,
  targetEmail?: string
): boolean {
  if (!rec) return false;
  const recEmail = String(rec.email || '').trim().toLowerCase();
  const cleanEmail = String(targetEmail || '').trim().toLowerCase();
  if (recEmail && cleanEmail) {
    return recEmail === cleanEmail;
  }
  const recId = String(rec.id || '').trim();
  return Boolean(targetId && recId === targetId);
}

const ADOR_APP_RELEASE_VERSION = '8.5.0';
const MOCK_EMAILS_SET = new Set([
  'tutor03@gmail.com',
  'tutor0@gmail.com',
  'almaz.m@gmail.com',
  'dawit.y@gmail.com',
  'daniel.k@gmail.com',
  'kassahun.b@gmail.com',
  'bethlehem.t@gmail.com',
  'dawit.b@gmail.com',
  'henok.t@adortutorial.com',
  'ruhamahailu@gmail.com',
]);
const MOCK_STUDENT_NAMES_SET = new Set([
  'samuel kassahun',
  'liya daniel',
  'yafet dawit',
  'katriel frezer',
  'bezawit zerihun',
  'samuel kassahun (grade 11)',
  'samuel kassahun (grade 12)',
  'samuel kassahun (grade 11 physics)',
  'samuel kassahun (grade 12 physics)',
  'liya daniel (grade 10 igcse)',
  'yafet dawit (grade 8)',
  'yafet dawit (grade 10 igcse)',
]);
const MOCK_IDS_SET = new Set([
  'pay-001',
  'pay-002',
  'pay-003',
  'pay-004',
  'app-501',
  'app-502',
  'rep-901',
  'rep-902',
  'rep-903',
  'payout-101',
  'payout-102',
  'payout-103',
  'att-1',
  'att-2',
  'inq-101',
  'inq-102',
  'rev-init-101',
  'rev-init-102',
  'rev-init-103',
]);

function isUserAccountDeletedOrExpired(
  user: CurrentUser | null | undefined,
  parentsList?: any[],
  tutorsList?: any[],
  tutorRegsList?: any[],
  deletedMapArg?: Record<string, number>
): boolean {
  if (!user || (user.role !== 'parent' && user.role !== 'tutor')) {
    return false;
  }
  const role = user.role;
  const emailKey = String(user.email || '').trim().toLowerCase();
  const idKey = String(user.id || '').trim();
  const deletedMap = deletedMapArg || getPersistedDeletedIds();

  const isActiveRecord = (rec: any): boolean =>
    Boolean(rec) &&
    String(rec.status || '').trim().toLowerCase() !== 'deleted' &&
    !rec.deletedAt &&
    !isRecordDeletedByMap(rec, deletedMap);

  const matchesIdentity = (rec: any): boolean => {
    if (!rec || typeof rec !== 'object') return false;
    const rEmail = String(rec.email || rec.parentEmail || rec.tutorEmail || '').trim().toLowerCase();
    const rId = String(rec.id || rec.parentId || rec.tutorId || '').trim();
    // Strict email isolation: never treat another account sharing a sequential ID as the same user
    if (emailKey) {
      if (rEmail) return rEmail === emailKey;
      return false;
    }
    if (idKey && rId && rId.toLowerCase() === idKey.toLowerCase()) return true;
    return false;
  };

  let allParents = Array.isArray(parentsList) ? parentsList : [];
  let allTutors = Array.isArray(tutorsList) ? tutorsList : [];
  let allTutorRegs = Array.isArray(tutorRegsList) ? tutorRegsList : [];
  if (!parentsList && role === 'parent') {
    try {
      const raw = safeStorage.getItem('ador_parent_registrations');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) allParents = parsed;
      }
    } catch {}
  }
  if ((!tutorsList || !tutorRegsList) && role === 'tutor') {
    try {
      if (!tutorsList) {
        const rawT = safeStorage.getItem('ador_tutors');
        if (rawT) {
          const parsed = JSON.parse(rawT);
          if (Array.isArray(parsed)) allTutors = parsed;
        }
      }
      if (!tutorRegsList) {
        const rawR = safeStorage.getItem('ador_tutor_registrations');
        if (rawR) {
          const parsed = JSON.parse(rawR);
          if (Array.isArray(parsed)) allTutorRegs = parsed;
        }
      }
    } catch {}
  }

  const roleRecords = role === 'parent' ? allParents : [...allTutors, ...allTutorRegs];
  const matchedActive = roleRecords.find((r) => matchesIdentity(r) && isActiveRecord(r));
  const delEntry = findDeletedAccountEntry(role, idKey, emailKey);

  // If a newer active record exists (e.g. user re-registered after deletion), allow access
  if (matchedActive) {
    const activeCreated = Number((matchedActive as any).createdAt || 0);
    const activeRestored = Number((matchedActive as any).restoredAt || 0);
    const delAt = Number(delEntry?.deletedAt || 0);
    if (delAt <= 0 || activeRestored > delAt || activeCreated > delAt + 500) {
      return false;
    }
  }

  if (delEntry) {
    return true;
  }

  if (!emailKey && idKey && isRecordDeletedByMap({ id: idKey }, deletedMap)) {
    return true;
  }

  const hasDeletedRecord = roleRecords.some((r) => matchesIdentity(r) && !isActiveRecord(r));
  if (hasDeletedRecord && !matchedActive) {
    return true;
  }

  return false;
}

function isLegacyMockRecord(item: any): boolean {
  if (!item || typeof item !== 'object') return false;
  if (item.id && MOCK_IDS_SET.has(String(item.id).trim())) return true;
  const ref = String(item.reference || '').trim();
  const stName = String(item.studentName || '').trim().toLowerCase();
  if (ref.startsWith('INTAKE-') || stName === 'student0001') return true;
  const emailCandidates = [
    item.email,
    item.parentEmail,
    item.tutorEmail,
  ];
  for (const em of emailCandidates) {
    if (em && MOCK_EMAILS_SET.has(String(em).trim().toLowerCase())) return true;
  }
  const studentCandidates = [item.studentName, item.studentFullName];
  for (const st of studentCandidates) {
    if (st && MOCK_STUDENT_NAMES_SET.has(String(st).trim().toLowerCase())) return true;
  }
  const nameCandidates = [item.name, item.fullName, item.tutorName, item.parentName];
  for (const nm of nameCandidates) {
    const cleanName = String(nm || '').trim().toLowerCase();
    if (
      cleanName === 'kassahun bekele' ||
      cleanName === 'bethlehem tadesse' ||
      cleanName === 'almaz mengistu' ||
      cleanName === 'dawit yohannes' ||
      cleanName === 'daniel kebede' ||
      cleanName === 'henok tadesse' ||
      cleanName === 'dawit bekele' ||
      cleanName === 'katriel frezer' ||
      cleanName === 'bezawit zerihun' ||
      cleanName === 'w/ro ruhama hailu' ||
      cleanName === 'ruhama hailu'
    ) {
      return true;
    }
  }
  return false;
}

function isAutoGeneratedIntakePayment(item: any): boolean {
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
}

if (typeof window !== 'undefined') {
  try {
    const prevVersion = safeStorage.getItem('ador_app_release_version');
    if (prevVersion !== ADOR_APP_RELEASE_VERSION) {
      safeStorage.setItem('ador_app_release_version', ADOR_APP_RELEASE_VERSION);
      // Preserve valid authenticated user sessions across app updates; only clear legacy mock accounts
      try {
        const existingUserRaw = safeStorage.getItem('ador_current_user');
        if (existingUserRaw) {
          const parsedExisting = JSON.parse(existingUserRaw);
          if (isLegacyMockRecord(parsedExisting)) {
            safeStorage.removeItem('ador_current_user');
            safeStorage.removeItem('ador_active_view');
          }
        }
      } catch {}
    }

    // One-time clean storage migration to purge any cached legacy mock/demo records
    if (safeStorage.getItem('ador_mock_purge_v7') !== 'done') {
      safeStorage.setItem('ador_mock_purge_v7', 'done');
      const legacyDemoKeys = [
        'mock_records',
        'dummy_students',
        'ador_demo_mode',
        'ador_demo_users',
        'ador_demo_students',
        'ador_demo_payments',
        'ador_password_tutor03@gmail.com',
        'ador_password_tutor0@gmail.com',
        'ador_user_role_tutor03@gmail.com',
        'ador_user_role_tutor0@gmail.com',
      ];
      legacyDemoKeys.forEach((k) => {
        safeStorage.removeItem(k);
        try {
          window.localStorage.removeItem(k);
        } catch {}
      });
      try {
        for (let i = window.localStorage.length - 1; i >= 0; i--) {
          const key = window.localStorage.key(i);
          if (key && key.startsWith('ador_demo_')) {
            window.localStorage.removeItem(key);
          }
        }
      } catch {}

      const collectionKeys = [
        'ador_payments',
        'ador_tutors',
        'ador_applications',
        'ador_reports',
        'ador_tutor_payouts',
        'ador_daily_attendance_logs',
        'ador_parent_inquiries',
        'ador_parent_tutoring_requests',
        'ador_parent_registrations',
        'ador_tutor_registrations',
        'ador_pending_registrations_v1',
      ];
      collectionKeys.forEach((colKey) => {
        try {
          const raw = safeStorage.getItem(colKey) || window.localStorage.getItem(colKey);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              const filtered = parsed.filter((entry) => !isLegacyMockRecord(entry));
              safeStorage.setItem(colKey, JSON.stringify(filtered));
            }
          }
        } catch {}
      });

      // Reset current user if it was logged into a purged mock demo account
      try {
        const rawUser = safeStorage.getItem('ador_current_user');
        if (rawUser) {
          const parsedUser = JSON.parse(rawUser);
          if (isLegacyMockRecord(parsedUser)) {
            safeStorage.removeItem('ador_current_user');
          }
        }
      } catch {}

      safeStorage.setItem('ador_mock_purge_v6', 'done');
    }

    if (safeStorage.getItem('ador_mock_purge_v8') !== 'done') {
      safeStorage.setItem('ador_mock_purge_v8', 'done');
      try {
        for (let i = 0; i < window.localStorage.length; i++) {
          const key = window.localStorage.key(i);
          if (key) {
            const val = window.localStorage.getItem(key);
            if (val && (val.includes('doc-558851') || val.includes('558851366812f2347d31'))) {
              try {
                const parsed = JSON.parse(val);
                const cleanObj = (function sanitize(o: any): any {
                  if (typeof o === 'string') {
                    if (o.includes('doc-558851') || o.includes('558851366812f2347d31')) return '';
                    return o;
                  } else if (Array.isArray(o)) {
                    return o.map(sanitize);
                  } else if (o && typeof o === 'object') {
                    const res: any = {};
                    for (const [k, v] of Object.entries(o)) {
                      res[k] = sanitize(v);
                    }
                    return res;
                  }
                  return o;
                })(parsed);
                safeStorage.setItem(key, JSON.stringify(cleanObj));
              } catch {
                safeStorage.removeItem(key);
              }
            }
          }
        }
      } catch {}
    }
  } catch {}
}

function deduplicateJobs(list: any[]): TutoringJob[] {
  if (!Array.isArray(list)) return [];
  const seenIds = new Set<string>();
  const result: TutoringJob[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const rawId = String(item.id || '').trim();
    const normalizedId = normalizeSequentialId(rawId, 'JOB') || getNextJobId(result);
    if (seenIds.has(normalizedId)) continue;
    seenIds.add(normalizedId);

    const sanitizedTitle = String(item.title || '')
      .trim()
      .replace(/tutorin+g/gi, (m) => (m[0] === 'T' ? 'Tutoring' : 'tutoring'));
    const isBaselineId = ['JOB001', 'JOB002', 'JOB003', 'JOB004'].includes(normalizedId);
    const normalizedStatus = isBaselineId && item.isClosed !== true && !item.status ? 'published' : (item.status || 'published');

    result.push({
      ...(item as TutoringJob),
      id: normalizedId,
      title: sanitizedTitle || item.title,
      curriculum: typeof item.curriculum === 'string' ? item.curriculum.trim() : item.curriculum,
      status: normalizedStatus,
    });
  }
  return result;
}

function deduplicateById<T extends { id: string }>(list: any[]): T[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object' || !item.id) continue;
    const id = String(item.id).trim();
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(item as T);
  }
  return result;
}

function normalizeApplicationsList(list: any[]): JobApplication[] {
  return deduplicateById<JobApplication>(list).map((app) => {
    const normJob = normalizeSequentialId(app.jobId, 'JOB');
    const normTutor = normalizeSequentialId(app.tutorId, 'AT');
    if ((normJob && normJob !== app.jobId) || (normTutor && normTutor !== app.tutorId)) {
      return {
        ...app,
        jobId: normJob || app.jobId,
        tutorId: normTutor || app.tutorId,
      };
    }
    return app;
  });
}

export default function App() {
  // Current Authenticated User & RBAC state — synchronized across desktop & mobile
  const [currentUser, setCurrentUser] = useState<CurrentUser>(() => {
    try {
      const saved = safeStorage.getItem('ador_current_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          parsed.role &&
          parsed.role !== 'guest' &&
          parsed.email &&
          !isLegacyMockRecord(parsed)
        ) {
          if (isUserAccountDeletedOrExpired(parsed)) {
            const delRole: 'parent' | 'tutor' = parsed.role === 'parent' ? 'parent' : 'tutor';
            setStoredExpiredAccountNotice({
              role: delRole,
              email: String(parsed.email || '').trim().toLowerCase(),
              at: Date.now(),
            });
            safeStorage.removeItem('ador_current_user');
            safeStorage.removeItem('ador_auth_session_token');
            clearRoleSessionState(delRole);
            clearSessionOnServer(delRole, parsed.id, parsed.email).catch(() => {});
          } else {
            try {
              window.sessionStorage?.setItem('ador_session_authenticated', 'true');
            } catch {}
            writeRoleSessionState(parsed, undefined, parsed.role);
            return parsed;
          }
        } else {
          safeStorage.removeItem('ador_current_user');
        }
      }
    } catch (e) {
      // fallback
    }
    // Default to guest
    return {
      id: 'guest',
      role: 'guest',
      name: 'Guest Visitor',
      email: '',
    };
  });

  const authEpochRef = useRef<number>(0);
  const isSigningOutRef = useRef<boolean>(false);
  const userOpenedSignInRef = useRef<boolean>(false);
  const currentUserRef = useRef<CurrentUser>(currentUser);
  currentUserRef.current = currentUser;

  const [activeGatewayRoute, setActiveGatewayRoute] = useState<DedicatedGatewayRoute | null>(() => {
    if (typeof window === 'undefined') return null;
    let hasExited = false;
    try {
      hasExited =
        window.sessionStorage?.getItem('ador_exited_portal') === 'true' ||
        window.sessionStorage?.getItem('ador_exited_to_website') === 'true';
    } catch {}
    const parsed = parseDeepRoute(
      window.location.pathname,
      window.location.hash,
      window.location.search
    );
    if (!parsed.gatewayRoute) return null;
    if (
      (parsed.gatewayRoute === 'tutor-portal' || parsed.gatewayRoute === 'parent-portal') &&
      (hasExited || (currentUser.role === 'guest' && isBackForwardBrowserNavigation()))
    ) {
      return null;
    }
    if (
      (parsed.gatewayRoute === 'tutor-portal' && currentUser.role === 'tutor') ||
      (parsed.gatewayRoute === 'parent-portal' && currentUser.role === 'parent')
    ) {
      return null;
    }
    return parsed.gatewayRoute;
  });

  // Active View State: preserve authenticated or pending-verification portal view when stored or deep-linked
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (typeof window !== 'undefined') {
      let hasExitedPortal = false;
      let hasExitedToWebsite = false;
      try {
        hasExitedPortal = window.sessionStorage?.getItem('ador_exited_portal') === 'true';
        hasExitedToWebsite = window.sessionStorage?.getItem('ador_exited_to_website') === 'true';
      } catch {}
      if (hasExitedPortal || hasExitedToWebsite) {
        return 'website';
      }
      if (currentUser.role === 'guest' && isBackForwardBrowserNavigation()) {
        return 'website';
      }
      const parsed = parseDeepRoute(
        window.location.pathname,
        window.location.hash,
        window.location.search
      );
      if (parsed.gatewayRoute) {
        if (
          (parsed.gatewayRoute === 'tutor-portal' && currentUser.role === 'tutor') ||
          (parsed.gatewayRoute === 'parent-portal' && currentUser.role === 'parent')
        ) {
          return currentUser.role as ActiveView;
        }
        return 'website';
      }
      if (parsed.jobSlugOrId || parsed.serviceSlug || parsed.sectionId || parsed.modal) {
        return 'website';
      }
      if (currentUser.role !== 'guest') {
        if (parsed.view !== 'website' && parsed.view === currentUser.role) {
          return parsed.view;
        }
        const savedView = safeStorage.getItem('ador_active_view');
        if (savedView === currentUser.role) {
          return currentUser.role as ActiveView;
        }
        const rawHash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
        const rawPath = window.location.pathname.toLowerCase();
        if (
          rawHash === currentUser.role ||
          rawHash === `dashboard/${currentUser.role}` ||
          rawPath.includes(`/dashboard/${currentUser.role}`) ||
          rawPath.includes(`/${currentUser.role}-portal`) ||
          rawPath.includes(`/${currentUser.role}/portal`) ||
          savedView !== 'website'
        ) {
          return currentUser.role as ActiveView;
        }
      }
    }
    return 'website';
  });

  // Deep-link states for specialized services, dashboard desks, missing jobs, and post-auth redirects
  const [selectedServiceSlug, setSelectedServiceSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const parsed = parseDeepRoute(window.location.pathname, window.location.hash, window.location.search);
    return parsed.serviceSlug || null;
  });

  const [adminDeskTab, setAdminDeskTab] = useState<AdminDeskTab>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseDeepRoute(window.location.pathname, window.location.hash, window.location.search);
      if (parsed.view === 'admin' && parsed.deskSlug) {
        return resolveAdminTabFromParam(parsed.deskSlug) || 'parent_desk';
      }
    }
    return 'parent_desk';
  });

  const [parentDeskTab, setParentDeskTab] = useState<ParentDeskTab>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseDeepRoute(window.location.pathname, window.location.hash, window.location.search);
      if (parsed.view === 'parent' && parsed.deskSlug) {
        return resolveParentTabFromParam(parsed.deskSlug) || 'payments';
      }
    }
    return 'payments';
  });

  const [tutorDeskTab, setTutorDeskTab] = useState<TutorDeskTab>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseDeepRoute(window.location.pathname, window.location.hash, window.location.search);
      if (parsed.view === 'tutor' && parsed.deskSlug) {
        return resolveTutorTabFromParam(parsed.deskSlug) || 'jobs';
      }
    }
    return 'jobs';
  });

  const [pendingDeepRoute, setPendingDeepRoute] = useState<{
    view: 'admin' | 'parent' | 'tutor';
    deskSlug?: string;
    jobId?: string;
  } | null>(null);
  const pendingDeepRouteRef = useRef<{
    view: 'admin' | 'parent' | 'tutor';
    deskSlug?: string;
    jobId?: string;
  } | null>(null);
  const setPendingDeepRouteSynced = (
    next: { view: 'admin' | 'parent' | 'tutor'; deskSlug?: string; jobId?: string } | null
  ) => {
    pendingDeepRouteRef.current = next;
    setPendingDeepRoute(next);
  };
  const [missingJobNoticeId, setMissingJobNoticeId] = useState<string | null>(null);
  const [hasHydratedServerState, setHasHydratedServerState] = useState<boolean>(() =>
    syncManager.isHydrated()
  );

  // Multilingual State (Supported: en, am, om, ti, so, ar, fr, es, de, zh, sw)
  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    const saved = safeStorage.getItem('ador_lang');
    return (saved as SupportedLanguage) || 'en';
  });

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  // Dark / Light Mode Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = safeStorage.getItem('ador_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      if (document.body) document.body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      root.removeAttribute('data-theme');
      if (document.body) document.body.classList.remove('dark');
    }
    safeStorage.setItem('ador_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Core Data Collections with non-destructive localStorage & ador_pending_registrations_v1 hydration
  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_payments');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((p: PaymentRecord) => {
              if (!p || isAutoGeneratedIntakePayment(p) || isLegacyMockRecord(p) || isRecordDeletedByMap(p, deletedMap)) return false;
              if (!p.parentId && !p.parentEmail) return false;
              return true;
            })
            .map((p: PaymentRecord, idx: number) => ({
              ...p,
              parentId: normalizeSequentialId(p.parentId, 'AP') || formatShortParentId(p.parentId, idx),
            }));
        }
      }
    } catch {}
    return INITIAL_PAYMENTS.filter((p) => !isRecordDeletedByMap(p, deletedMap));
  });

  // Registrations submitted through 19 & 21 flows (merged with ador_pending_registrations_v1 and keyed by email first so no two accounts collide)
  const [parentRegistrations, setParentRegistrations] = useState<ParentRegistration19[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    const map = new Map<string, ParentRegistration19>();
    const addParentEntry = (item: any) => {
      if (!item || !item.id || isLegacyMockRecord(item) || isRecordDeletedByMap(item, deletedMap)) return;
      const emailKey = String(item.email || '').trim().toLowerCase();
      const mapKey = emailKey || String(item.id).trim();
      if (map.has(mapKey)) return;
      const existingIdStr = String(item.id || '').trim();
      const normId =
        normalizeSequentialId(existingIdStr, 'AP') ||
        (emailKey
          ? buildEmailBoundParentId(emailKey, Array.from(map.values()))
          : getNextParentId(Array.from(map.values())));
      map.set(mapKey, { ...(item as ParentRegistration19), id: normId });
    };
    try {
      const saved = safeStorage.getItem('ador_parent_registrations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
      parsed.forEach((item) => addParentEntry(item));
        }
      }
    } catch {}
    getStoredRegistrations().forEach((entry) => {
      if (entry && entry.id && (entry.role === 'parent' || entry.parentFullName)) {
        addParentEntry(entry);
      }
    });
    return Array.from(map.values()).sort((a, b) => compareBySequentialId(a, b, 'AP'));
  });

  const [tutorRegistrations, setTutorRegistrations] = useState<TutorRegistration21[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    const map = new Map<string, TutorRegistration21>();
    const addTutorRegEntry = (item: any) => {
      if (!item || !item.id || isLegacyMockRecord(item) || isRecordDeletedByMap(item, deletedMap)) return;
      const emailKey = String(item.email || '').trim().toLowerCase();
      const mapKey = emailKey || String(item.id).trim();
      if (map.has(mapKey)) return;
      const existingIdStr = String(item.id || '').trim();
      const currentPool = Array.from(map.values()) as any;
      const normId =
        normalizeSequentialId(existingIdStr, 'AT') ||
        (emailKey ? buildEmailBoundTutorId(emailKey, currentPool) : getNextTutorId(currentPool));
      map.set(mapKey, { ...(item as TutorRegistration21), id: normId });
    };
    try {
      const saved = safeStorage.getItem('ador_tutor_registrations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => addTutorRegEntry(item));
        }
      }
    } catch {}
    getStoredRegistrations().forEach((entry) => {
      if (entry && entry.id && (entry.role === 'tutor' || entry.fullName)) {
        addTutorRegEntry(entry);
      }
    });
    return Array.from(map.values()).sort((a, b) => compareBySequentialId(a, b, 'AT'));
  });

  const [tutors, setTutors] = useState<TutorProfile[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    let baseList: TutorProfile[] = INITIAL_TUTORS.filter((t) => !isLegacyMockRecord(t) && !isRecordDeletedByMap(t, deletedMap));
    try {
      const saved = safeStorage.getItem('ador_tutors');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleanParsed = parsed.filter(
            (t: TutorProfile) => t && !isLegacyMockRecord(t) && !isRecordDeletedByMap(t, deletedMap)
          );
          const acc: TutorProfile[] = [];
          for (const t of cleanParsed) {
            const existingIdStr = String(t.id || '').trim();
            const tEmail = String(t.email || '').trim().toLowerCase();
            const normId =
              normalizeSequentialId(existingIdStr, 'AT') ||
              (tEmail ? buildEmailBoundTutorId(tEmail, acc) : getNextTutorId(acc));
            acc.push({
              ...t,
              id: normId,
            });
          }
          baseList = acc;
        }
      }
    } catch {}
    // Merge any stored tutor registrations so newly registered tutors never vanish on refresh
    const merged = [...baseList];
    const extraRegs: any[] = [...getStoredRegistrations()];
    try {
      const savedTutorRegs = safeStorage.getItem('ador_tutor_registrations');
      if (savedTutorRegs) {
        const parsedRegs = JSON.parse(savedTutorRegs);
        if (Array.isArray(parsedRegs)) extraRegs.push(...parsedRegs);
      }
    } catch {}
    for (const reg of extraRegs) {
      if (reg && reg.id && !isLegacyMockRecord(reg) && !isRecordDeletedByMap(reg, deletedMap) && (reg.role === 'tutor' || reg.fullName)) {
        const regEmail = String(reg.email || '').trim().toLowerCase();
        const exists = merged.some(t => {
          const tEmail = String(t.email || '').trim().toLowerCase();
          if (tEmail && regEmail) return tEmail === regEmail;
          return !tEmail && !regEmail && t.id === reg.id;
        });
        if (!exists) {
          const regIdStr = String(reg.id || '').trim();
          const resolvedId =
            normalizeSequentialId(regIdStr, 'AT') ||
            (regEmail ? buildEmailBoundTutorId(regEmail, merged) : getNextTutorId(merged));
          const isDeclined =
            reg.profileStatus === 'DECLINED' ||
            reg.accreditationStatus === 'declined' ||
            reg.status === 'declined' ||
            reg.status === 'rejected' ||
            reg.membershipStatus === 'declined';
          const isFeeVerified =
            !isDeclined && (reg.membership500Status === 'VERIFIED' || reg.membershipStatus === 'verified');
          const isReceiptSubmitted =
            !isDeclined &&
            !isFeeVerified &&
            (reg.membership500Status === 'RECEIPT_SUBMITTED' || reg.membershipStatus === 'pending_verification');
          const isProfileApproved =
            !isDeclined &&
            (isFeeVerified ||
              isReceiptSubmitted ||
              reg.profileStatus === 'PROFILE_APPROVED' ||
              reg.accreditationStatus === 'approved' ||
              reg.status === 'approved');
          const regAvatar = pickProfilePhotoFromRecord(reg);
          merged.unshift({
            id: resolvedId,
            name: reg.fullName || reg.name || 'Registered Tutor',
            email: reg.email || '',
            phone: reg.phoneNumber || reg.phone || '',
            avatarUrl: regAvatar,
            profilePictureUrl: regAvatar,
            profilePhotoUrl: regAvatar,
            photoUrl: regAvatar,
            photo: regAvatar,
            avatar: regAvatar,
            profileImage: regAvatar,
            specialties: reg.tutorTeachingPreferences || ['General Tutoring'],
            education: `${reg.qualificationTier || 'Degree'} in ${reg.fieldOfStudy || 'Education'}`,
            profileStatus: isDeclined ? 'DECLINED' : isProfileApproved ? 'PROFILE_APPROVED' : 'PENDING_VERIFICATION',
            membership500Status: isDeclined
              ? 'DECLINED'
              : isFeeVerified
              ? 'VERIFIED'
              : isReceiptSubmitted
              ? 'RECEIPT_SUBMITTED'
              : 'UNPAID',
            accreditationStatus: (isDeclined ? 'declined' : isProfileApproved ? 'approved' : 'pending') as any,
            membershipStatus: (isDeclined
              ? 'declined'
              : isFeeVerified
              ? 'verified'
              : isReceiptSubmitted
              ? 'pending_verification'
              : 'unpaid') as any,
            membershipMethod: reg.membershipMethod || 'Commercial Bank of Ethiopia (CBE)',
            membershipReference: reg.membershipReference || `REG-${String(reg.id).slice(-6)}`,
            membershipReceiptUrl: reg.membershipReceiptUrl,
            membershipDate: reg.registrationDate || new Date().toISOString().split('T')[0],
            highestTierDocUrl: reg.highestTierDocUrl,
            tempoUrl: reg.tempoUrl,
            transcriptUrl: reg.transcriptUrl,
            entranceExamUrl: reg.entranceExamUrl,
            cvResumeUrl: reg.cvResumeUrl,
            nationalIdUrl: reg.nationalIdUrl,
            universityStudentIdUrl: reg.universityStudentIdUrl,
            coverLetterText: reg.coverLetterText,
            documentMeta: reg.documentMeta,
          });
        }
      }
    }
    return merged.sort((a, b) => compareBySequentialId(a, b, 'AT'));
  });

  const [jobs, setJobs] = useState<TutoringJob[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_jobs');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = deduplicateJobs(parsed).filter((j) => !isRecordDeletedByMap(j, deletedMap));
          if (cleaned.length !== parsed.length) {
            safeStorage.setItem('ador_jobs', JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch {}
    return deduplicateJobs(INITIAL_JOBS).filter((j) => !isRecordDeletedByMap(j, deletedMap));
  });

  const [applications, setApplications] = useState<JobApplication[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_applications');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        return normalizeApplicationsList(parsed).filter((a) => !isRecordDeletedByMap(a, deletedMap));
      }
    } catch {}
    return normalizeApplicationsList(INITIAL_APPLICATIONS).filter((a) => !isRecordDeletedByMap(a, deletedMap));
  });

  // Immediately sanitize any pre-existing duplicate or legacy job keys in state or localStorage on mount
  useEffect(() => {
    const deletedMap = getPersistedDeletedIds();
    setJobs(prev => {
      const cleaned = deduplicateJobs(prev).filter((j) => !isRecordDeletedByMap(j, deletedMap));
      if (JSON.stringify(cleaned) !== JSON.stringify(prev)) {
        safeStorage.setItem('ador_jobs', JSON.stringify(cleaned));
        return cleaned;
      }
      return prev;
    });
  }, []);

  // Requirement 6: Do NOT automatically unpublish or archive jobs when an educator applies or gets assigned.
  // Jobs remain active ('open') until an administrator explicitly clicks "Delete Job" or toggles "Mark Filled / Archived".

  const [reports, setReports] = useState<MonthlyReport[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_reports');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed.filter((r) => !isRecordDeletedByMap(r, deletedMap)) : [];
      }
    } catch {}
    return INITIAL_REPORTS.filter((r) => !isRecordDeletedByMap(r, deletedMap));
  });

  // Sub-Administrators & Role Assignments State
  const [subAdmins, setSubAdmins] = useState<SubAdminUser[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_subadmins');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed.filter((s) => !isRecordDeletedByMap(s, deletedMap)) : [];
      }
    } catch {}
    return INITIAL_SUBADMINS.filter((s) => !isRecordDeletedByMap(s, deletedMap));
  });

  // Tutor Monthly Payout Receipts State (Admin to Tutor)
  const [payouts, setPayouts] = useState<TutorMonthlyPayout[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_tutor_payouts');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed.filter((p) => !isRecordDeletedByMap(p, deletedMap)) : [];
      }
    } catch {}
    return INITIAL_TUTOR_PAYOUTS.filter((p) => !isRecordDeletedByMap(p, deletedMap));
  });

  useEffect(() => {
    persistAndBroadcast('ador_tutor_payouts', payouts);
  }, [payouts]);

  // Educational Blog Posts State (Official Website Blog & Admin Blog Desk)
  const [educationalBlogPosts, setEducationalBlogPosts] = useState<EducationalBlogPost[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_educational_blog_posts');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((p) => p && !isRecordDeletedByMap(p, deletedMap));
        }
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    persistAndBroadcast('ador_educational_blog_posts', educationalBlogPosts);
  }, [educationalBlogPosts]);

  // Modals & Notifications State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isNewJobModalOpen, setIsNewJobModalOpen] = useState(false);
  const [selectedJobForApply, setSelectedJobForApply] = useState<TutoringJob | null>(null);

  // Auth & RBAC Modals — never auto-open Sign-In when visiting the root Hero page unless explicitly in #reset-password
  const [isSignInOpen, setIsSignInOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const hash = window.location.hash.toLowerCase();
    if (hash === '#reset-password' || hash === '#forgot-password') return true;
    return false;
  });
  const [signInTargetRole, setSignInTargetRole] = useState<'parent' | 'tutor' | 'admin'>('parent');
  const [isRoleSelectOpen, setIsRoleSelectOpen] = useState(false);
  const [isParentRegOpen, setIsParentRegOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined' || currentUser.role !== 'guest') return false;
    const parsed = parseDeepRoute(window.location.pathname, window.location.hash, window.location.search);
    return parsed.gatewayRoute === 'parent-registration';
  });
  const [isTutorRegOpen, setIsTutorRegOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined' || currentUser.role !== 'guest') return false;
    const parsed = parseDeepRoute(window.location.pathname, window.location.hash, window.location.search);
    return parsed.gatewayRoute === 'tutor-registration';
  });
  const [isAdminRegOpen, setIsAdminRegOpen] = useState(false);
  const [accessDeniedView, setAccessDeniedView] = useState<ActiveView | null>(null);
  const [expiredAccountNotice, setExpiredAccountNotice] = useState<ExpiredAccountNotice | null>(() =>
    getStoredExpiredAccountNotice()
  );
  const clearExpiredNotice = () => {
    clearStoredExpiredAccountNotice();
    setExpiredAccountNotice(null);
  };
  const [isFirebaseResetModalOpen, setIsFirebaseResetModalOpen] = useState(false);
  const [firebaseResetOobCode, setFirebaseResetOobCode] = useState('');
  const [hasPendingReset, setHasPendingReset] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const raw = localStorage.getItem('ador_password_reset_state');
      if (raw) {
        const parsed = JSON.parse(raw);
        return Boolean(parsed && parsed.isForgotMode && Date.now() - (parsed.lastUpdated || 0) < 3 * 3600 * 1000);
      }
    } catch (e) {}
    return false;
  });

  // Receipt Modal State
  const [receiptModal, setReceiptModal] = useState<{
    isOpen: boolean;
    title: string;
    url: string;
    details?: any;
  }>({
    isOpen: false,
    title: 'Payment Receipt Verification',
    url: '',
  });

  // Aggregate all ACTIVE registered accounts across roles (excluding deleted/purged records so deleted users can re-register)
  const allExistingUsers: UserUniquenessCheckItem[] = useMemo(() => {
    const deletedMap = getPersistedDeletedIds();
    const isDeletedRec = (rec: any) =>
      !rec ||
      String(rec.status || '').trim().toLowerCase() === 'deleted' ||
      Boolean(rec.deletedAt) ||
      isRecordDeletedByMap(rec, deletedMap);
    const list: UserUniquenessCheckItem[] = [];
    tutors.forEach(t => {
      if (!isDeletedRec(t)) {
        list.push({ id: t.id, email: t.email, name: t.name, phone: t.phone, role: 'tutor', status: t.profileStatus });
      }
    });
    tutorRegistrations.forEach(t => {
      if (!isDeletedRec(t)) {
        list.push({ id: t.id, email: t.email, telegramUsername: t.telegramUsername, name: t.fullName, phone: t.phoneNumber, role: 'tutor', status: t.status });
      }
    });
    parentRegistrations.forEach(p => {
      if (!isDeletedRec(p)) {
        list.push({ id: p.id, email: p.email, telegramUsername: p.telegramUsername, name: p.parentFullName, phone: p.phoneNumber1, role: 'parent', status: p.status });
      }
    });
    subAdmins.forEach(s => {
      if (!isDeletedRec(s)) {
        list.push({ id: s.id, email: s.email, telegramUsername: s.telegramUsername, name: s.name, phone: s.phone, role: 'admin', status: s.status });
      }
    });
    // Baseline institutional admin accounts only (zero mock parents or tutors)
    list.push(
      { email: 'admin@adortutorial.com', name: 'Super Admin', role: 'admin' },
      { email: 'academic@adortutorial.com', name: 'Academic Coordinator', role: 'admin' },
      { email: 'finance@adortutorial.com', name: 'Finance Officer', role: 'admin' },
      { email: 'counselor@adortutorial.com', name: 'Student Counselor', role: 'admin' },
      { email: 'eyerusalemmelaku1@gmail.com', name: 'Eyerusalem Melaku', role: 'admin' }
    );
    return list;
  }, [tutors, tutorRegistrations, parentRegistrations, subAdmins]);

  // Resolve current tutor profile when user is a tutor (strictly email-first to prevent ID collision across accounts)
  const currentTutorProfile: TutorProfile = useMemo(() => {
    const cleanEmail = (currentUser.email || '').trim().toLowerCase();
    let found = findEntityByEmailOrSafeId(tutors, currentUser.id, cleanEmail);
    let regFound = findEntityByEmailOrSafeId(tutorRegistrations, currentUser.id, cleanEmail);
    if (!found || !regFound) {
      try {
        if (!found) {
          const rawTutors = safeStorage.getItem('ador_tutors');
          if (rawTutors) {
            found = findEntityByEmailOrSafeId(JSON.parse(rawTutors), currentUser.id, cleanEmail);
          }
        }
        if (!regFound) {
          const rawRegs = safeStorage.getItem('ador_tutor_registrations');
          if (rawRegs) {
            regFound = findEntityByEmailOrSafeId(JSON.parse(rawRegs), currentUser.id, cleanEmail);
          }
        }
      } catch {}
    }
    const fTime = Number((found as any)?.updatedAt || 0);
    const rTime = Number((regFound as any)?.updatedAt || 0);
    const primarySource: any = fTime >= rTime ? (found || regFound) : (regFound || found);
    const secondarySource: any = fTime >= rTime ? regFound : found;

    const isDeclined =
      primarySource?.profileStatus === 'DECLINED' ||
      primarySource?.accreditationStatus === 'declined' ||
      primarySource?.status === 'declined' ||
      primarySource?.status === 'rejected' ||
      primarySource?.membershipStatus === 'declined' ||
      currentUser.status === 'declined' ||
      currentUser.profileStatus === 'DECLINED';

    const isMembership500Verified =
      !isDeclined &&
      (primarySource?.membership500Status === 'VERIFIED' ||
        (!primarySource?.membership500Status &&
          primarySource?.membershipStatus === 'verified' &&
          Boolean(primarySource?.membershipReceiptUrl)) ||
        (primarySource?.membership500Status !== 'UNPAID' &&
          primarySource?.membershipStatus !== 'unpaid' &&
          (secondarySource?.membership500Status === 'VERIFIED' ||
            (!secondarySource?.membership500Status &&
              secondarySource?.membershipStatus === 'verified' &&
              Boolean(secondarySource?.membershipReceiptUrl)))) ||
        (!found && !regFound && currentUser.membership500Status === 'VERIFIED'));

    const isReceiptSubmitted =
      !isDeclined &&
      !isMembership500Verified &&
      (primarySource?.membership500Status === 'RECEIPT_SUBMITTED' ||
        (!primarySource?.membership500Status && primarySource?.membershipStatus === 'pending_verification') ||
        (primarySource?.membership500Status !== 'UNPAID' &&
          primarySource?.membershipStatus !== 'unpaid' &&
          (secondarySource?.membership500Status === 'RECEIPT_SUBMITTED' ||
            (!secondarySource?.membership500Status &&
              secondarySource?.membershipStatus === 'pending_verification'))) ||
        (!found && !regFound && currentUser.membership500Status === 'RECEIPT_SUBMITTED'));

    const isProfileApproved =
      !isDeclined &&
      (isMembership500Verified ||
        isReceiptSubmitted ||
        found?.profileStatus === 'PROFILE_APPROVED' ||
        found?.accreditationStatus === 'approved' ||
        (regFound as any)?.profileStatus === 'PROFILE_APPROVED' ||
        (regFound as any)?.accreditationStatus === 'approved' ||
        regFound?.status === 'approved' ||
        currentUser.profileStatus === 'PROFILE_APPROVED');

    const resolvedProfileStatus = isDeclined
      ? ('DECLINED' as const)
      : isProfileApproved
      ? ('PROFILE_APPROVED' as const)
      : ('PENDING_VERIFICATION' as const);

    const resolvedMembership500Status = isDeclined
      ? ('DECLINED' as const)
      : isMembership500Verified
      ? ('VERIFIED' as const)
      : isReceiptSubmitted
      ? ('RECEIPT_SUBMITTED' as const)
      : ('UNPAID' as const);

    const resolvedAccreditationStatus = isDeclined
      ? ('declined' as const)
      : isProfileApproved
      ? ('approved' as const)
      : ('pending' as const);

    const resolvedMembershipStatus = isDeclined
      ? ('declined' as const)
      : isMembership500Verified
      ? ('verified' as const)
      : isReceiptSubmitted
      ? ('pending_verification' as const)
      : ('unpaid' as const);

    const pickBestTutorPhoto = (...cands: Array<string | undefined | null>): string => {
      for (const c of cands) {
        if (typeof c === 'string' && c.trim() !== '' && !c.startsWith('data:image/svg+xml') && !c.startsWith('/uploads/')) {
          return c.trim();
        }
      }
      return '';
    };

    if (found) {
      const latestAvatar =
        (fTime >= rTime
          ? pickProfilePhotoFromRecord(found) || pickProfilePhotoFromRecord(regFound)
          : pickProfilePhotoFromRecord(regFound) || pickProfilePhotoFromRecord(found)) ||
        pickProfilePhotoFromRecord(currentUser);
      return {
        ...found,
        id: regFound?.id && regFound.email?.toLowerCase() === cleanEmail ? regFound.id : found.id,
        name: found.name && found.name !== 'asdfgyhj' ? found.name : (regFound?.fullName || currentUser.name || found.name),
        email: cleanEmail || found.email,
        avatarUrl: latestAvatar,
        profilePictureUrl: latestAvatar,
        profilePhotoUrl: latestAvatar,
        photoUrl: latestAvatar,
        photo: latestAvatar,
        avatar: latestAvatar,
        profileImage: latestAvatar,
        profileStatus: resolvedProfileStatus,
        membership500Status: resolvedMembership500Status,
        accreditationStatus: resolvedAccreditationStatus,
        membershipStatus: resolvedMembershipStatus,
        membershipMethod: found.membershipMethod || (regFound as any)?.membershipMethod || 'Commercial Bank of Ethiopia (CBE)',
        membershipReference: found.membershipReference || (regFound as any)?.membershipReference || '',
        membershipReceiptUrl: found.membershipReceiptUrl || (regFound as any)?.membershipReceiptUrl,
      } as any;
    }
    const resolvedId =
      normalizeSequentialId(regFound?.id, 'AT') ||
      normalizeSequentialId(currentUser.id, 'AT') ||
      buildEmailBoundTutorId(cleanEmail, [...tutors, ...tutorRegistrations]);
    const fallbackAvatar = pickProfilePhotoFromRecord(regFound) || pickProfilePhotoFromRecord(currentUser);
    return {
      id: resolvedId,
      name: regFound?.fullName || currentUser.name || (cleanEmail ? cleanEmail.split('@')[0] : 'Ador Tutor'),
      phone: regFound?.phoneNumber || currentUser.phone || '',
      email: currentUser.email || regFound?.email || '',
      avatarUrl: fallbackAvatar,
      profilePictureUrl: fallbackAvatar,
      profilePhotoUrl: fallbackAvatar,
      photoUrl: fallbackAvatar,
      photo: fallbackAvatar,
      avatar: fallbackAvatar,
      profileImage: fallbackAvatar,
      education: regFound ? `${regFound.qualificationTier} in ${regFound.fieldOfStudy}` : 'Registered Tutor Applicant',
      specialties: regFound?.tutorTeachingPreferences || ['Mathematics', 'Science'],
      rating: 5.0,
      studentsCount: 0,
      totalHours: 0,
      hourlyRate: 350,
      status: 'active',
      bio: 'Ador Tutorial Center accredited educator.',
      profileStatus: resolvedProfileStatus,
      membership500Status: resolvedMembership500Status,
      accreditationStatus: resolvedAccreditationStatus as any,
      membershipStatus: resolvedMembershipStatus as any,
      membershipMethod: (regFound as any)?.membershipMethod || 'Commercial Bank of Ethiopia (CBE)',
      membershipReference: (regFound as any)?.membershipReference || '',
      membershipReceiptUrl: (regFound as any)?.membershipReceiptUrl,
      verifiedBadges: isMembership500Verified ? ['ID Verified', 'Academic Degree Certified'] : [],
    };
  }, [tutors, tutorRegistrations, currentUser]);

  // Dynamic Role Redirection Post-Approval: automatically promote session state when admin approves tutor or parent
  useEffect(() => {
    if (currentUser.role === 'tutor') {
      const cleanEmail = (currentUser.email || '').trim().toLowerCase();
      const matchedTutor = findEntityByEmailOrSafeId(tutors, currentUser.id, cleanEmail);
      const matchedReg = findEntityByEmailOrSafeId(tutorRegistrations, currentUser.id, cleanEmail);
      const canonicalId = matchedTutor?.id || matchedReg?.id;
      const tTime = Number((matchedTutor as any)?.updatedAt || 0);
      const rTime = Number((matchedReg as any)?.updatedAt || 0);
      const primary: any = tTime >= rTime ? (matchedTutor || matchedReg) : (matchedReg || matchedTutor);
      const secondary: any = tTime >= rTime ? matchedReg : matchedTutor;

      const isDeclined =
        primary?.profileStatus === 'DECLINED' ||
        primary?.accreditationStatus === 'declined' ||
        primary?.status === 'declined' ||
        primary?.membershipStatus === 'declined';
      const isFeeVerified =
        !isDeclined &&
        (primary?.membership500Status === 'VERIFIED' ||
          primary?.membershipStatus === 'verified' ||
          (primary?.membership500Status !== 'UNPAID' &&
            primary?.membershipStatus !== 'unpaid' &&
            (secondary?.membership500Status === 'VERIFIED' || secondary?.membershipStatus === 'verified')));
      const isReceiptSubmitted =
        !isDeclined &&
        !isFeeVerified &&
        (primary?.membership500Status === 'RECEIPT_SUBMITTED' ||
          primary?.membershipStatus === 'pending_verification' ||
          (primary?.membership500Status !== 'UNPAID' &&
            primary?.membershipStatus !== 'unpaid' &&
            (secondary?.membership500Status === 'RECEIPT_SUBMITTED' ||
              secondary?.membershipStatus === 'pending_verification')));
      const isProfileApproved =
        !isDeclined &&
        (isFeeVerified ||
          isReceiptSubmitted ||
          matchedTutor?.profileStatus === 'PROFILE_APPROVED' ||
          matchedTutor?.accreditationStatus === 'approved' ||
          matchedReg?.profileStatus === 'PROFILE_APPROVED' ||
          matchedReg?.accreditationStatus === 'approved' ||
          matchedReg?.status === 'approved');

      const nextProfileStatus = isDeclined
        ? ('DECLINED' as const)
        : isProfileApproved
        ? ('PROFILE_APPROVED' as const)
        : (currentUser.profileStatus || ('PENDING_VERIFICATION' as const));
      const nextMembership500Status = isDeclined
        ? ('DECLINED' as const)
        : isFeeVerified
        ? ('VERIFIED' as const)
        : isReceiptSubmitted
        ? ('RECEIPT_SUBMITTED' as const)
        : (matchedTutor || matchedReg ? ('UNPAID' as const) : (currentUser.membership500Status || ('UNPAID' as const)));
      const nextIsVerified = isFeeVerified;

      const nextTutorAvatar =
        (tTime >= rTime
          ? pickProfilePhotoFromRecord(matchedTutor) || pickProfilePhotoFromRecord(matchedReg)
          : pickProfilePhotoFromRecord(matchedReg) || pickProfilePhotoFromRecord(matchedTutor)) ||
        pickProfilePhotoFromRecord(currentUser);

      if (
        nextProfileStatus !== currentUser.profileStatus ||
        nextMembership500Status !== currentUser.membership500Status ||
        nextIsVerified !== Boolean(currentUser.isVerified) ||
        (canonicalId && canonicalId !== currentUser.id) ||
        (nextTutorAvatar && nextTutorAvatar !== currentUser.avatarUrl)
      ) {
        setCurrentUser(prev => ({
          ...prev,
          id: canonicalId || prev.id,
          name: matchedTutor?.name || matchedReg?.fullName || prev.name,
          avatarUrl: nextTutorAvatar || prev.avatarUrl,
          profilePictureUrl: nextTutorAvatar || (prev as any).profilePictureUrl,
          profilePhotoUrl: nextTutorAvatar || (prev as any).profilePhotoUrl,
          profileStatus: nextProfileStatus,
          membership500Status: nextMembership500Status,
          isVerified: nextIsVerified,
        }));
      }
    } else if (currentUser.role === 'parent') {
      const cleanEmail = (currentUser.email || '').trim().toLowerCase();
      const matchedParent = findEntityByEmailOrSafeId(parentRegistrations, currentUser.id, cleanEmail);
      const canonicalId = matchedParent?.id;
      const matchedPayment = payments.find(
        p => (p.parentId === currentUser.id || (canonicalId && p.parentId === canonicalId)) && p.status === 'approved'
      );
      const isNowVerified = matchedParent?.status === 'verified' || Boolean(matchedPayment);
      const nextAvatar = pickProfilePhotoFromRecord(matchedParent) || pickProfilePhotoFromRecord(currentUser);
      if ((isNowVerified && currentUser.isVerified === false) || (canonicalId && canonicalId !== currentUser.id) || (nextAvatar && nextAvatar !== currentUser.avatarUrl)) {
        setCurrentUser(prev => ({
          ...prev,
          id: canonicalId || prev.id,
          name: matchedParent?.parentFullName || prev.name,
          avatarUrl: nextAvatar || prev.avatarUrl,
          profilePictureUrl: nextAvatar || (prev as any).profilePictureUrl,
          profilePhotoUrl: nextAvatar || (prev as any).profilePhotoUrl,
          isVerified: isNowVerified ? true : prev.isVerified,
        }));
      }
    } else if (currentUser.role === 'admin') {
      const cleanEmail = (currentUser.email || '').trim().toLowerCase();
      const matchedAdmin =
        findEntityByEmailOrSafeId(subAdmins, currentUser.id, cleanEmail) ||
        ((!currentUser.adminDesignation || currentUser.adminDesignation === 'super_admin')
          ? subAdmins.find((s) => s.id === 'admin-super-1' || s.designation === 'super_admin')
          : undefined);
      const nextAdminAvatar = pickProfilePhotoFromRecord(matchedAdmin);
      if (nextAdminAvatar && nextAdminAvatar !== currentUser.avatarUrl) {
        setCurrentUser(prev => ({
          ...prev,
          avatarUrl: nextAdminAvatar,
          profilePictureUrl: nextAdminAvatar,
          profilePhotoUrl: nextAdminAvatar,
        }));
      }
    }
  }, [tutors, tutorRegistrations, parentRegistrations, payments, subAdmins, currentUser]);

  // Guard protected views: Unregistered / guest users must land cleanly on the public website.
  // Explicitly authorize pending-verification tutors (role === 'tutor', isVerified === false) and parents on their portal views.
  useEffect(() => {
    if (currentUser.role === 'guest' && activeView !== 'website') {
      setActiveView('website');
      safeStorage.setItem('ador_active_view', 'website');
    }
  }, [currentUser.role, activeView]);

  // Sync window.location.hash with activeView
  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const handleHashChange = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      let hasExitedPortal = false;
      let hasExitedToWebsite = false;
      try {
        hasExitedPortal = window.sessionStorage?.getItem('ador_exited_portal') === 'true';
        hasExitedToWebsite = window.sessionStorage?.getItem('ador_exited_to_website') === 'true';
      } catch {}

      if (rawHash === 'pending') {
        if (currentUser.role === 'guest' || hasExitedPortal || hasExitedToWebsite) {
          window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
          setActiveView('website');
        } else if (currentUser.role === 'tutor' || currentUser.role === 'parent') {
          setActiveView(currentUser.role);
        }
        return;
      }
      const normalizedView =
        rawHash === 'dashboard/tutor'
          ? 'tutor'
          : rawHash === 'dashboard/parent'
            ? 'parent'
            : rawHash === 'dashboard/admin'
              ? 'admin'
              : rawHash;
      if (
        normalizedView === 'parent' ||
        normalizedView === 'tutor' ||
        normalizedView === 'admin' ||
        normalizedView === 'website' ||
        normalizedView === 'home'
      ) {
        const targetView: ActiveView =
          normalizedView === 'home' || normalizedView === 'website' ? 'website' : (normalizedView as ActiveView);
        if (targetView === 'website') {
          setActiveView('website');
        } else if (currentUser.role === 'guest' || hasExitedPortal || hasExitedToWebsite) {
          window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
          setIsSignInOpen(false);
          setActiveGatewayRoute(null);
          setActiveView('website');
        } else if (currentUser.role === 'admin') {
          if (targetView === 'admin') {
            setActiveView('admin');
          }
        } else if (currentUser.role === targetView) {
          setActiveView(targetView);
        }
      } else if (rawHash === 'reset-password' || rawHash === 'forgot-password') {
        if (hasExitedPortal || hasExitedToWebsite) {
          window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
          setIsSignInOpen(false);
          setActiveView('website');
        } else {
          setIsSignInOpen(true);
        }
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentUser]);

  // Deep Dynamic Routing & State Hydration on initial mount and browser Back/Forward (popstate).
  // Supports WordPress-safe query params (?section=, ?service=, ?job=, ?dashboard=&desk=) and legacy paths/hashes.
  useEffect(() => {
    const applyTargetDeskForView = (view: ActiveView, deskSlug?: string): string | undefined => {
      if (!deskSlug) return undefined;
      if (view === 'admin') {
        const resolved = resolveAdminTabFromParam(deskSlug);
        if (resolved) {
          setAdminDeskTab(resolved);
          return ADMIN_DESK_TO_SLUG[resolved];
        }
      } else if (view === 'parent') {
        const resolved = resolveParentTabFromParam(deskSlug);
        if (resolved) {
          setParentDeskTab(resolved);
          return PARENT_DESK_TO_SLUG[resolved];
        }
      } else if (view === 'tutor') {
        const resolved = resolveTutorTabFromParam(deskSlug);
        if (resolved) {
          setTutorDeskTab(resolved);
          return TUTOR_DESK_TO_SLUG[resolved];
        }
      }
      return undefined;
    };

    const exitCleanlyToWebsite = () => {
      if ((window as any).ADOR_WP_CONFIG) {
        (window as any).ADOR_WP_CONFIG.initialView = 'website';
        (window as any).ADOR_WP_CONFIG.initialGatewayRoute = '';
      }
      try {
        window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
      } catch {}
      setPendingDeepRouteSynced(null);
      setActiveGatewayRoute(null);
      setActiveView('website');
      userOpenedSignInRef.current = false;
      setIsSignInOpen(false);
      setIsRoleSelectOpen(false);
      setIsParentRegOpen(false);
      setIsTutorRegOpen(false);
      setAccessDeniedView(null);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    };

    const applyDeepRouteFromLocation = (ev?: PopStateEvent) => {
      if (typeof window === 'undefined') return;
      const isPopState = Boolean(ev);
      const isBackNav = isPopState || isBackForwardBrowserNavigation();
      let hasExitedPortal = false;
      let hasExitedToWebsite = false;
      try {
        hasExitedPortal = window.sessionStorage?.getItem('ador_exited_portal') === 'true';
        hasExitedToWebsite = window.sessionStorage?.getItem('ador_exited_to_website') === 'true';
      } catch {
        hasExitedPortal = false;
        hasExitedToWebsite = false;
      }

      const parsed = parseDeepRoute(
        window.location.pathname,
        window.location.hash,
        window.location.search
      );

      const historyStateObj = window.history.state as {
        openModal?: DedicatedGatewayRoute | null;
        exitedPortal?: boolean;
      } | null;
      const hasExplicitOpenModal = Boolean(
        historyStateObj && typeof historyStateObj === 'object' && 'openModal' in historyStateObj
      );
      const historyOpenModal = hasExplicitOpenModal ? historyStateObj?.openModal ?? null : undefined;
      const isPostExitNavigation = isBackNav || hasExitedPortal || hasExitedToWebsite || Boolean(historyStateObj?.exitedPortal);

      // Dedicated Registration & Portal Gateway Routes (/tutor-registration/, /parent-registration/, /tutor-portal/, /parent/portal/)
      if (parsed.gatewayRoute) {
        setSelectedServiceSlug(null);
        setSelectedJobForApply(null);
        setMissingJobNoticeId(null);

        if (parsed.gatewayRoute === 'tutor-registration' || parsed.gatewayRoute === 'parent-registration') {
          if (isPopState && (hasExitedPortal || hasExitedToWebsite)) {
            exitCleanlyToWebsite();
            return;
          }
          setActiveGatewayRoute(parsed.gatewayRoute);
          setActiveView('website');
          setIsSignInOpen(false);
          const shouldOpenTutorReg =
            parsed.gatewayRoute === 'tutor-registration' &&
            currentUser.role === 'guest' &&
            (!hasExplicitOpenModal || historyOpenModal === 'tutor-registration');
          const shouldOpenParentReg =
            parsed.gatewayRoute === 'parent-registration' &&
            currentUser.role === 'guest' &&
            (!hasExplicitOpenModal || historyOpenModal === 'parent-registration');
          setIsTutorRegOpen((prev) => (isPopState ? shouldOpenTutorReg : prev && parsed.gatewayRoute === 'tutor-registration' ? true : shouldOpenTutorReg));
          setIsParentRegOpen((prev) => (isPopState ? shouldOpenParentReg : prev && parsed.gatewayRoute === 'parent-registration' ? true : shouldOpenParentReg));
          if (isPopState || !hasExplicitOpenModal) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
          }
          return;
        }

        if (parsed.gatewayRoute === 'tutor-portal' || parsed.gatewayRoute === 'parent-portal') {
          const targetRole = parsed.gatewayRoute === 'tutor-portal' ? 'tutor' : 'parent';
          const resolvedDeskSlug = applyTargetDeskForView(targetRole, parsed.deskSlug);
          if (currentUser.role === 'guest') {
            if (isPostExitNavigation) {
              // Browser Back after portal exit/logout: never trap guest in login gateway — cleanly return to official website
              exitCleanlyToWebsite();
              return;
            }
            setPendingDeepRouteSynced({
              view: targetRole,
              deskSlug: parsed.deskSlug,
            });
            setActiveGatewayRoute(parsed.gatewayRoute);
            setActiveView('website');
            setIsParentRegOpen(false);
            setIsTutorRegOpen(false);
            setSignInTargetRole(targetRole);
            const shouldAutoOpenSignIn = historyOpenModal === undefined || historyOpenModal === parsed.gatewayRoute;
            if (shouldAutoOpenSignIn) {
              userOpenedSignInRef.current = true;
            }
            setIsSignInOpen(shouldAutoOpenSignIn);
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
            return;
          }

          if (isPostExitNavigation && (hasExitedToWebsite || hasExitedPortal || currentUser.role !== targetRole)) {
            // Post-exit Back navigation while signed in: keep user cleanly on official website without login/switch prompts
            exitCleanlyToWebsite();
            return;
          }

          if (currentUser.role === targetRole) {
            setActiveGatewayRoute(null);
            setPendingDeepRouteSynced(null);
            setIsSignInOpen(false);
            setIsParentRegOpen(false);
            setIsTutorRegOpen(false);
            setActiveView(targetRole);
            if (parsed.deskSlug) {
              scrollToDashboardDesk(resolvedDeskSlug || getDeskSlugForRole(targetRole, parsed.deskSlug), {
                highlight: true,
                maxWaitMs: 3500,
              });
            }
          } else {
            exitCleanlyToWebsite();
          }
          return;
        }
      }

      setActiveGatewayRoute(null);

      // Registration routes (/register/tutor, /register/parent)
      if (parsed.modal === 'register-tutor') {
        if (isPopState && (hasExitedPortal || hasExitedToWebsite)) {
          exitCleanlyToWebsite();
          return;
        }
        if (currentUser.role === 'tutor') {
          setIsTutorRegOpen(false);
          pushDeepLinkState({ dashboard: 'tutor', desk: TUTOR_DESK_TO_SLUG[tutorDeskTab] }, true);
          setActiveView('tutor');
          return;
        }
        if (currentUser.role === 'guest') {
          setActiveView('website');
          setIsTutorRegOpen(true);
        }
        return;
      }

      if (parsed.modal === 'register-parent') {
        if (isPopState && (hasExitedPortal || hasExitedToWebsite)) {
          exitCleanlyToWebsite();
          return;
        }
        if (currentUser.role === 'parent') {
          setIsParentRegOpen(false);
          pushDeepLinkState({ dashboard: 'parent', desk: PARENT_DESK_TO_SLUG[parentDeskTab] }, true);
          setActiveView('parent');
          return;
        }
        if (currentUser.role === 'guest') {
          setActiveView('website');
          setIsParentRegOpen(true);
        }
        return;
      }

      // Multi-Tenant URL Tampering Guard
      if (currentUser.role === 'tutor' || currentUser.role === 'parent') {
        const searchParams = new URLSearchParams(window.location.search);
        const requestedId = (searchParams.get('id') || searchParams.get('tutorId') || searchParams.get('parentId') || '').trim();
        const requestedEmail = (searchParams.get('email') || '').trim().toLowerCase();
        const ownId = (currentUser.id || '').trim().toLowerCase();
        const ownEmail = (currentUser.email || '').trim().toLowerCase();

        const isIdTampered = Boolean(requestedId && requestedId.toLowerCase() !== ownId && requestedId.toLowerCase() !== ownEmail);
        const isEmailTampered = Boolean(requestedEmail && requestedEmail !== ownEmail);

        if (isIdTampered || isEmailTampered) {
          const defaultDesk = currentUser.role === 'tutor' ? TUTOR_DESK_TO_SLUG[tutorDeskTab] : PARENT_DESK_TO_SLUG[parentDeskTab];
          pushDeepLinkState({ dashboard: currentUser.role, desk: defaultDesk }, true);
          setActiveView(currentUser.role);
          showToast(
            'error',
            '403 Forbidden: You are only authorized to access your own authenticated dashboard.',
            'Unauthorized Route Blocked'
          );
          return;
        }
      }

      // 1. Dashboard & Desk Deep Links (?dashboard=admin&desk=..., ?dashboard=parent&desk=..., ?dashboard=tutor&desk=...)
      if (parsed.view !== 'website') {
        const resolvedDeskSlug = applyTargetDeskForView(parsed.view, parsed.deskSlug);
        if (currentUser.role === 'guest') {
          if (isPostExitNavigation) {
            // Browser Back after exiting/logging out of Admin, Parent, or Tutor portal: cleanly stay on official website without login modal loop
            exitCleanlyToWebsite();
          } else {
            setPendingDeepRouteSynced({
              view: parsed.view,
              deskSlug: parsed.deskSlug,
            });
            setActiveView('website');
            setSignInTargetRole(parsed.view);
            setIsSignInOpen(true);
          }
          return;
        }

        if (hasExitedPortal || (hasExitedToWebsite && isPostExitNavigation)) {
          // User already exited/navigated away from portal: Back button returns straight to official website
          exitCleanlyToWebsite();
          return;
        }

        if (currentUser.role === parsed.view) {
          setSelectedServiceSlug(null);
          setSelectedJobForApply(null);
          setMissingJobNoticeId(null);
          setPendingDeepRouteSynced(null);
          setActiveView(parsed.view);
          if (parsed.deskSlug) {
            scrollToDashboardDesk(resolvedDeskSlug || getDeskSlugForRole(parsed.view, parsed.deskSlug), {
              highlight: true,
              maxWaitMs: 3500,
            });
          }
        } else if (isBackNav) {
          // Do not pop up AccessDeniedModal / Switch Account prompt during Back navigation
          exitCleanlyToWebsite();
        } else {
          setAccessDeniedView(parsed.view);
        }
        return;
      }

      // 2. Public Job Deep Link (?job=job001 or /jobs/<slug>)
      if (parsed.jobSlugOrId) {
        setActiveView('website');
        setSelectedServiceSlug(null);
        const matchedJob = findJobByRouteParam(jobs, parsed.jobSlugOrId);
        if (matchedJob) {
          setMissingJobNoticeId(null);
          setSelectedJobForApply(matchedJob);
        } else if (hasHydratedServerState || syncManager.isHydrated()) {
          setSelectedJobForApply(null);
          setMissingJobNoticeId(parsed.jobSlugOrId);
          scrollToWebsiteSection('jobs', { highlight: true });
        }
        return;
      }

      // 3. Specialized Service Card Deep Link (?service=exam-prep)
      if (parsed.serviceSlug) {
        setActiveView('website');
        setSelectedJobForApply(null);
        setMissingJobNoticeId(null);
        setSelectedServiceSlug(parsed.serviceSlug);
        scrollToWebsiteSection('services', { highlight: true });
        return;
      }

      // 4. Website Section Deep Link (?section=hero, ?section=about-us, ?section=specialized-services, ?section=registration, ?section=job-board, ?section=contact, #about-us, etc.)
      if (parsed.sectionId && parsed.view === 'website') {
        setActiveView('website');
        setSelectedServiceSlug(null);
        setSelectedJobForApply(null);
        setMissingJobNoticeId(null);
        scrollToWebsiteSection(parsed.sectionId, { highlight: true, maxWaitMs: 1800 });
        return;
      }

      // Preserve authenticated portal view when user hasn't exited to website (prevents post-login bounce to previous URL)
      if (
        !isPopState &&
        !hasExitedPortal &&
        !hasExitedToWebsite &&
        currentUser.role !== 'guest' &&
        safeStorage.getItem('ador_active_view') === currentUser.role
      ) {
        return;
      }

      // 5. Clean Root Website URL (no query params / no section hash)
      if (
        !parsed.sectionId &&
        !parsed.jobSlugOrId &&
        !parsed.serviceSlug &&
        !parsed.modal &&
        parsed.view === 'website'
      ) {
        if (isPopState && currentUser.role !== 'guest') {
          try {
            window.sessionStorage?.setItem('ador_exited_to_website', 'true');
          } catch {}
        }
        setActiveView('website');
        setSelectedServiceSlug(null);
        setSelectedJobForApply(null);
        setMissingJobNoticeId(null);
        setIsParentRegOpen(false);
        setIsTutorRegOpen(false);
        setIsRoleSelectOpen(false);
        setAccessDeniedView(null);
        const hashLower = window.location.hash.toLowerCase();
        if (
          isBackNav ||
          hasExitedPortal ||
          hasExitedToWebsite ||
          (!userOpenedSignInRef.current && hashLower !== '#reset-password' && hashLower !== '#forgot-password')
        ) {
          if (hashLower === '#reset-password' || hashLower === '#forgot-password') {
            try {
              window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
            } catch {}
          }
          userOpenedSignInRef.current = false;
          setIsSignInOpen(false);
        }
        if (!userOpenedSignInRef.current || isBackNav || isPopState) {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        }
      }
    };

    const handlePageShow = (ev: PageTransitionEvent) => {
      let hasExitedPortal = false;
      let hasExitedToWebsite = false;
      try {
        hasExitedPortal = window.sessionStorage?.getItem('ador_exited_portal') === 'true';
        hasExitedToWebsite = window.sessionStorage?.getItem('ador_exited_to_website') === 'true';
      } catch {}
      if (!hasExitedPortal && currentUserRef.current.role !== 'guest' && (ev.persisted || isBackForwardBrowserNavigation())) {
        const activeTabUser = currentUserRef.current;
        syncManager
          .revalidateActiveSession(activeTabUser.role, activeTabUser.id, activeTabUser.email)
          .then((ok) => {
            if (ok && !isSigningOutRef.current && !syncManager.isMutationActive()) {
              syncManager.pullUnifiedStateFromServer(true, { skipSince: true }).catch(() => {});
            }
          })
          .catch(() => {});
      }
      if (!ev.persisted && !isBackForwardBrowserNavigation()) return;
      if (hasExitedPortal) {
        const guestUser: CurrentUser = {
          id: 'guest',
          role: 'guest',
          name: 'Guest Visitor',
          email: '',
        };
        currentUserRef.current = guestUser;
        setCurrentUser(guestUser);
        exitCleanlyToWebsite();
        return;
      }
      if (hasExitedToWebsite || currentUserRef.current.role === 'guest') {
        const parsed = parseDeepRoute(
          window.location.pathname,
          window.location.hash,
          window.location.search
        );
        if (
          parsed.view !== 'website' ||
          parsed.gatewayRoute === 'parent-portal' ||
          parsed.gatewayRoute === 'tutor-portal'
        ) {
          exitCleanlyToWebsite();
        }
      }
    };

    applyDeepRouteFromLocation();
    window.addEventListener('popstate', applyDeepRouteFromLocation);
    window.addEventListener('hashchange', applyDeepRouteFromLocation);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('popstate', applyDeepRouteFromLocation);
      window.removeEventListener('hashchange', applyDeepRouteFromLocation);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [currentUser.role]);

  // Post-hydration resolver for ?job=<id> / /jobs/<slug> deep links so pasted URLs work after async DB fetch
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const parsed = parseDeepRoute(
      window.location.pathname,
      window.location.hash,
      window.location.search
    );
    if (!parsed.jobSlugOrId) {
      if (missingJobNoticeId) setMissingJobNoticeId(null);
      return;
    }
    const matchedJob = findJobByRouteParam(jobs, parsed.jobSlugOrId);
    if (matchedJob) {
      setMissingJobNoticeId(null);
      setActiveView('website');
      setSelectedJobForApply((prev) => (prev?.id === matchedJob.id ? prev : matchedJob));
    } else if (hasHydratedServerState || syncManager.isHydrated()) {
      setSelectedJobForApply(null);
      setActiveView('website');
      setMissingJobNoticeId(parsed.jobSlugOrId);
      scrollToWebsiteSection('jobs', { highlight: true });
    }
  }, [jobs, hasHydratedServerState]);

  // Synchronize Document SEO Metadata, Canonical Link & Rich JSON-LD Schema (EducationalOrganization + JobPosting)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let canonicalPath = '/';
    if (selectedJobForApply) {
      canonicalPath = getJobCanonicalPath(selectedJobForApply);
    } else if (isParentRegOpen && activeView === 'website') {
      canonicalPath = '/parent-registration/';
    } else if (isTutorRegOpen && activeView === 'website') {
      canonicalPath = '/tutor-registration/';
    } else if (isSignInOpen && activeView === 'website' && signInTargetRole === 'parent') {
      canonicalPath = '/parent/portal/';
    } else if (isSignInOpen && activeView === 'website' && signInTargetRole === 'tutor') {
      canonicalPath = '/tutor-portal/';
    } else if (activeGatewayRoute && activeView === 'website') {
      canonicalPath = GATEWAY_ROUTE_META[activeGatewayRoute].path;
    } else if (activeView === 'parent') {
      canonicalPath = '/dashboard/parent';
    } else if (activeView === 'tutor') {
      canonicalPath = '/dashboard/tutor';
    } else if (activeView === 'admin') {
      canonicalPath = '/dashboard/admin';
    } else {
      const parsed = parseDeepRoute(
        window.location.pathname,
        window.location.hash,
        window.location.search
      );
      canonicalPath = parsed.canonicalPath;
    }

    syncDocumentSeoAndSchema({
      canonicalPath,
      jobs,
      activeJob: selectedJobForApply,
    });
  }, [activeView, activeGatewayRoute, jobs, selectedJobForApply, isParentRegOpen, isTutorRegOpen, isSignInOpen, signInTargetRole, selectedServiceSlug, adminDeskTab, parentDeskTab, tutorDeskTab]);

  // Sync activeView & desk query params cleanly without ever stripping ?section=, ?service=, or ?job=
  useEffect(() => {
    if (safeStorage.getItem('ador_active_view') !== activeView) {
      safeStorage.setItem('ador_active_view', activeView);
    }
    if (typeof window !== 'undefined') {
      const currentHash = window.location.hash.replace('#', '').toLowerCase();
      if (!currentHash.includes('reset-password') && !currentHash.includes('oobcode')) {
        if (activeView !== 'website') {
          const parsed = parseDeepRoute(
            window.location.pathname,
            window.location.hash,
            window.location.search
          );
          const deskForView =
            activeView === 'admin'
              ? ADMIN_DESK_TO_SLUG[adminDeskTab]
              : activeView === 'parent'
                ? PARENT_DESK_TO_SLUG[parentDeskTab]
                : TUTOR_DESK_TO_SLUG[tutorDeskTab];
          const urlAlreadyMatches =
            parsed.view === activeView &&
            Boolean(window.location.search.includes(`dashboard=${activeView}`)) &&
            Boolean(parsed.deskSlug || !deskForView);
          if (!urlAlreadyMatches) {
            pushDeepLinkState({ dashboard: activeView, desk: parsed.deskSlug || deskForView }, true);
          }
        } else if (!activeGatewayRoute) {
          const isLegacyDashboardUrl =
            window.location.search.includes('dashboard=') ||
            window.location.search.includes('role=') ||
            currentHash === 'admin' ||
            currentHash === 'tutor' ||
            currentHash === 'parent' ||
            currentHash.startsWith('dashboard/') ||
            window.location.pathname.includes('/dashboard/');
          if (isLegacyDashboardUrl) {
            pushDeepLinkState({}, true);
          }
        }
      }
    }
  }, [activeView, activeGatewayRoute]);

  // Restore Session & Password Reset state on initial mount or explicit reset clear (without visibilitychange/focus re-entry loops)
  useEffect(() => {
    const rehydrateSessionAndState = () => {
      if (typeof window === 'undefined') return;
      try {
        let hasExitedPortal = false;
        try {
          hasExitedPortal = window.sessionStorage?.getItem('ador_exited_portal') === 'true';
        } catch {}

        // 1. Rehydrate active user session if stored (never resurrect after explicit sign-out)
        const savedUser = !hasExitedPortal && !isSigningOutRef.current ? safeStorage.getItem('ador_current_user') : null;
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          const uEmail = String(parsedUser?.email || '').trim().toLowerCase();
          if (
            isLegacyMockRecord(parsedUser) ||
            ((parsedUser?.role === 'tutor' || parsedUser?.role === 'parent') && !uEmail)
          ) {
            safeStorage.removeItem('ador_current_user');
          } else if (
            (parsedUser?.role === 'tutor' || parsedUser?.role === 'parent') &&
            isUserAccountDeletedOrExpired(parsedUser)
          ) {
            dispatchAccountExpiredEvent(parsedUser.role, uEmail);
          } else if (parsedUser && parsedUser.role && parsedUser.role !== 'guest') {
            writeRoleSessionState(parsedUser, undefined, parsedUser.role);
            setCurrentUser(prev =>
              prev.id === parsedUser.id &&
              prev.role === parsedUser.role &&
              (prev.email || '').trim().toLowerCase() === uEmail &&
              prev.name === parsedUser.name &&
              prev.avatarUrl === parsedUser.avatarUrl
                ? prev
                : parsedUser
            );
          }
        } else if (!hasExitedPortal && !isSigningOutRef.current) {
          // Fallback: check server session store via role-scoped token or HttpOnly cookie if sessionStorage was empty
          const reqEpoch = authEpochRef.current;
          const deepParsed = parseDeepRoute(
            window.location.pathname,
            window.location.hash,
            window.location.search
          );
          const hintedRole =
            normalizeSessionRole(deepParsed.view !== 'website' ? deepParsed.view : safeStorage.getItem('ador_active_view')) || '';
          const savedToken = hintedRole
            ? getRoleSessionToken(hintedRole)
            : safeStorage.getItem('ador_auth_session_token') || '';
          const wpCfg = (window as any).ADOR_WP_CONFIG;
          const isWp = Boolean(wpCfg && (wpCfg.ajaxUrl || wpCfg.restUrl || wpCfg.nonce));
          const cb = Date.now();
          const roleQuery = hintedRole ? `role=${encodeURIComponent(hintedRole)}&` : '';
          const tokenQuery = savedToken ? `token=${encodeURIComponent(savedToken)}&` : '';
          const ajaxBase = wpCfg?.ajaxUrl ? String(wpCfg.ajaxUrl) : '/wp-admin/admin-ajax.php';
          const sessionEndpoint = isWp
            ? `${ajaxBase}${ajaxBase.includes('?') ? '&' : '?'}action=ador_session&${roleQuery}${tokenQuery}_t=${cb}`
            : `/api/auth/session?${roleQuery}${tokenQuery}_t=${cb}`;
          const sessionHeaders: Record<string, string> = {
            'Cache-Control': 'no-cache',
            ...(hintedRole ? { 'X-Ador-Session-Role': hintedRole } : {}),
            ...(savedToken ? { 'X-Ador-Session-Token': savedToken } : {}),
          };
          fetchWithTimeoutSafe(
            sessionEndpoint,
            {
              method: 'GET',
              cache: 'no-store',
              credentials: 'same-origin',
              headers: sessionHeaders,
            },
            2000
          )
            .then(r => (r && r.ok ? r.json() : null))
            .then(raw => {
              let exitedNow = false;
              let exitedToWebsiteNow = false;
              try {
                exitedNow = window.sessionStorage?.getItem('ador_exited_portal') === 'true';
                exitedToWebsiteNow = window.sessionStorage?.getItem('ador_exited_to_website') === 'true';
              } catch {}
              if (authEpochRef.current !== reqEpoch || isSigningOutRef.current || exitedNow || exitedToWebsiteNow) {
                return;
              }
              const data = raw?.data && typeof raw.data === 'object' ? raw.data : raw;
              if (data?.accountDeleted === true) {
                const expRole: 'parent' | 'tutor' = data.role === 'parent' ? 'parent' : 'tutor';
                dispatchAccountExpiredEvent(expRole);
                return;
              }
              if (data?.sessionRevoked === true) {
                const resetRole = normalizeSessionRole(data.role || hintedRole) || 'parent';
                dispatchSessionResetEvent(resetRole, undefined, undefined, data.reason || 'session_revoked');
                return;
              }
              const srvUser = data?.session?.user;
              if (
                srvUser &&
                (srvUser.role === 'tutor' || srvUser.role === 'parent') &&
                isUserAccountDeletedOrExpired(srvUser)
              ) {
                dispatchAccountExpiredEvent(srvUser.role, String(srvUser.email || '').trim().toLowerCase());
                return;
              }
              if (srvUser && srvUser.role && srvUser.role !== 'guest' && !isLegacyMockRecord(srvUser)) {
                const srvView = data?.session?.activeView || srvUser.role;
                safeStorage.setItem('ador_current_user', JSON.stringify(srvUser));
                writeRoleSessionState(srvUser, data?.session?.token, srvView);
                setCurrentUser(prev => (prev.role === 'guest' ? srvUser : prev));
                const parsedNow = parseDeepRoute(
                  window.location.pathname,
                  window.location.hash,
                  window.location.search
                );
                const isNeutralRoot =
                  parsedNow.view === 'website' &&
                  !parsedNow.sectionId &&
                  !parsedNow.serviceSlug &&
                  !parsedNow.jobSlugOrId &&
                  !parsedNow.gatewayRoute &&
                  !parsedNow.modal;
                if (isNeutralRoot && (srvView === 'tutor' || srvView === 'parent' || srvView === 'admin')) {
                  safeStorage.setItem('ador_active_view', srvView);
                  setActiveView(prev => (prev === 'website' ? srvView : prev));
                }
              }
            })
            .catch(() => {});
        }
        // 2. Rehydrate language if changed
        const savedLang = safeStorage.getItem('ador_lang') as SupportedLanguage | null;
        if (savedLang) {
          setLanguage(prev => (prev === savedLang ? prev : savedLang));
        }
        // 3. Rehydrate password reset / verification state
        const hash = window.location.hash.toLowerCase();
        const raw = localStorage.getItem('ador_password_reset_state');
        if (raw) {
          const parsed = JSON.parse(raw);
          const isValid = Boolean(parsed && parsed.isForgotMode && Date.now() - (parsed.lastUpdated || 0) < 3 * 3600 * 1000);
          setHasPendingReset(prev => (prev === isValid ? prev : isValid));
        } else {
          setHasPendingReset(prev => (prev === false ? prev : false));
        }
        if (hash === '#reset-password' || hash === '#forgot-password') {
          setIsSignInOpen(prev => (prev === true ? prev : true));
        }
      } catch {
        setHasPendingReset(prev => (prev === false ? prev : false));
      }
    };

    rehydrateSessionAndState();

    window.addEventListener('ador_reset_cleared', rehydrateSessionAndState);
    return () => {
      window.removeEventListener('ador_reset_cleared', rehydrateSessionAndState);
    };
  }, []);

  const persistAndBroadcast = (key: string, data: any) => {
    const serialized = JSON.stringify(data);
    const prevSerialized = safeStorage.getItem(key);
    if (prevSerialized === serialized) {
      return;
    }
    safeStorage.setItem(key, serialized);
    if (syncManager.isHydrated()) {
      syncManager.broadcast(key, data, false);
    }
  };

  const didMountDeskSyncRef = useRef(false);

  const preloadPortalForRole = useCallback((role?: 'parent' | 'tutor' | 'admin') => {
    if (role === 'admin') {
      void loadAdminPortal();
    } else if (role === 'tutor') {
      void loadTutorPortal();
    } else if (role === 'parent') {
      void loadParentPortal();
    } else {
      void loadParentPortal();
      void loadTutorPortal();
      void loadAdminPortal();
    }
  }, []);

  // Warm the active dashboard bundle immediately on mount or when Sign-In opens so portals paint without Suspense stalls
  useEffect(() => {
    if (activeView === 'admin') {
      void loadAdminPortal();
    } else if (activeView === 'parent') {
      void loadParentPortal();
    } else if (activeView === 'tutor') {
      void loadTutorPortal();
    }
  }, [activeView]);

  useEffect(() => {
    if (!isSignInOpen) return;
    preloadPortalForRole(signInTargetRole);
  }, [isSignInOpen, signInTargetRole, preloadPortalForRole]);

  // Preload portal bundles during browser idle time so even the very first sign-in renders in ~0.1s
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const warm = () => {
      if (currentUserRef.current.role === 'admin') {
        void loadAdminPortal();
      } else if (currentUserRef.current.role === 'tutor') {
        void loadTutorPortal();
      } else {
        void loadParentPortal();
        void loadTutorPortal();
      }
    };
    const w = window as any;
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(warm, { timeout: 2500 });
      return () => {
        if (typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idleId);
      };
    }
    const timer = window.setTimeout(warm, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  // Hydrate unified cross-device state from WordPress MySQL / backend on mount (non-blocking stale-while-revalidate)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initialDesk =
      activeView === 'admin'
        ? adminDeskTab
        : activeView === 'parent'
          ? parentDeskTab
          : activeView === 'tutor'
            ? tutorDeskTab
            : '';
    syncManager.setDashboardContext(activeView, initialDesk);
    syncManager.pullUnifiedStateFromServer(true).finally(() => {
      setHasHydratedServerState(true);
    });
  }, []);

  // Keep syncManager scoped to active portal/tab and silently fetch secondary tab slices on switch
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!didMountDeskSyncRef.current) {
      didMountDeskSyncRef.current = true;
      return;
    }
    const activeDesk =
      activeView === 'admin'
        ? adminDeskTab
        : activeView === 'parent'
          ? parentDeskTab
          : activeView === 'tutor'
            ? tutorDeskTab
            : '';
    syncManager.setDashboardContext(activeView, activeDesk);
    if (activeView === 'admin') {
      if (!syncManager.isMutationActive() && Date.now() - Number((window as any).__adorLastSignInPullAt || 0) > 2500) {
        syncManager.pullScopedTabData(adminDeskTab);
      }
    } else if (activeView === 'parent' || activeView === 'tutor') {
      if (
        !syncManager.isMutationActive() &&
        Date.now() - Number((window as any).__adorLastSignInPullAt || 0) > 2500 &&
        Date.now() - syncManager.getLastPullAt() > 5000
      ) {
        syncManager.pullUnifiedStateFromServer(false);
      }
    }
    if (typeof performance !== 'undefined' && performance.now) {
      const routeStart = performance.now();
      requestAnimationFrame(() => {
        const signInStart = Number((window as any).__adorPerfSignInStart || 0);
        if (signInStart > 0 && activeView !== 'website') {
          console.debug(
            `[AdorPerf] signIn->dashboard(${activeView}) first paint: ${Math.round(performance.now() - signInStart)}ms`
          );
          (window as any).__adorPerfSignInStart = 0;
        } else {
          console.debug(
            `[AdorPerf] route(${activeView}) interactive paint: ${Math.round(performance.now() - routeStart)}ms`
          );
        }
      });
    }
  }, [activeView, adminDeskTab, parentDeskTab, tutorDeskTab]);

  useEffect(() => {
    if (!currentUser || !currentUser.role || currentUser.role === 'guest') {
      isSigningOutRef.current = false;
      if (safeStorage.getItem('ador_current_user') !== null) {
        safeStorage.removeItem('ador_current_user');
      }
      return;
    }
    if (isSigningOutRef.current) return;
    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.setItem('ador_session_authenticated', 'true');
    } catch {}
    const serialized = JSON.stringify(currentUser);
    if (safeStorage.getItem('ador_current_user') !== serialized) {
      safeStorage.setItem('ador_current_user', serialized);
    }
    writeRoleSessionState(currentUser, undefined, activeView);
    syncSessionToServer(currentUser, activeView).catch(() => {});
  }, [currentUser, activeView]);

  // Immediately revoke & block deleted/expired parent or tutor sessions across reloads, polls, and deletes
  const enforceExpiredAccountBlock = (role: 'parent' | 'tutor', email?: string, userId?: string) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanUserId = String(userId || '').trim();
    const notice: ExpiredAccountNotice = { role, email: cleanEmail || undefined, at: Date.now() };
    setStoredExpiredAccountNotice(notice);
    setExpiredAccountNotice(notice);
    isSigningOutRef.current = true;
    authEpochRef.current += 1;
    syncManager.resetCachesForSessionChange();
    clearRoleSessionState(role);
    clearSessionOnServer(role, cleanUserId, cleanEmail).catch(() => {});
    wipeUserScopedSessionState({
      role,
      email: cleanEmail || undefined,
      userId: cleanUserId || undefined,
      isRevoked: true,
      clearPrivateCollections: true,
    });
    // Wipe in-memory private collections so zero previous-user records remain visible in React state
    setPayments([]);
    setReports([]);
    setParentRegistrations([]);
    setTutors([]);
    setTutorRegistrations([]);
    setApplications([]);
    setPayouts([]);
    const guestUser: CurrentUser = { id: 'guest', role: 'guest', name: 'Guest Visitor', email: '' };
    currentUserRef.current = guestUser;
    setCurrentUser(guestUser);
    setAccessDeniedView(null);
    setActiveView('website');
    const portalRoute = role === 'tutor' ? 'tutor-portal' : 'parent-portal';
    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {}
    userOpenedSignInRef.current = true;
    setActiveGatewayRoute(portalRoute);
    setSignInTargetRole(role);
    setIsSignInOpen(true);
    pushGatewayRouteState(portalRoute, true, { openModal: portalRoute });
  };

  // Non-destructive reset when a session token is superseded/mismatched (preserves account & credentials)
  const resetSessionWithoutAccountDeletion = (role: 'parent' | 'tutor' | 'admin', email?: string, userId?: string) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanUserId = String(userId || '').trim();
    isSigningOutRef.current = true;
    authEpochRef.current += 1;
    syncManager.resetCachesForSessionChange();
    clearRoleSessionState(role);
    clearSessionOnServer(role, cleanUserId, cleanEmail).catch(() => {});
    wipeUserScopedSessionState({
      role,
      email: cleanEmail || undefined,
      userId: cleanUserId || undefined,
      isRevoked: false,
      clearPrivateCollections: true,
    });
    const guestUser: CurrentUser = { id: 'guest', role: 'guest', name: 'Guest Visitor', email: '' };
    currentUserRef.current = guestUser;
    setCurrentUser(guestUser);
    setAccessDeniedView(null);
    setActiveView('website');
    const portalRoute = role === 'tutor' ? 'tutor-portal' : 'parent-portal';
    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {}
    if (role === 'parent' || role === 'tutor') {
      userOpenedSignInRef.current = true;
      setActiveGatewayRoute(portalRoute);
      setSignInTargetRole(role);
      setIsSignInOpen(true);
      pushGatewayRouteState(portalRoute, true, { openModal: portalRoute });
    } else {
      setIsSignInOpen(true);
    }
    showToast('info', 'Your session changed or expired. Please sign in again to continue.', 'Sign In Required');
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onExpired = (evt: Event) => {
      const detail = (evt as CustomEvent<{ role?: string; email?: string; userId?: string }>).detail || {};
      const role: 'parent' | 'tutor' = detail.role === 'parent' ? 'parent' : 'tutor';
      enforceExpiredAccountBlock(role, detail.email, detail.userId);
    };
    const onSessionReset = (evt: Event) => {
      const detail = (evt as CustomEvent<{ role?: string; email?: string; userId?: string }>).detail || {};
      const role = normalizeSessionRole(detail.role) || 'parent';
      resetSessionWithoutAccountDeletion(role, detail.email, detail.userId);
    };
    window.addEventListener('ador_account_expired', onExpired);
    window.addEventListener('ador_session_reset', onSessionReset);
    return () => {
      window.removeEventListener('ador_account_expired', onExpired);
      window.removeEventListener('ador_session_reset', onSessionReset);
    };
  }, []);

  // Re-validate open Parent/Tutor/Admin tab immediately against server session on focus or visibilitychange
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (currentUser.role !== 'parent' && currentUser.role !== 'tutor' && currentUser.role !== 'admin') return;
    let lastCheck = 0;
    const revalidate = () => {
      if (document.visibilityState === 'hidden' || isSigningOutRef.current) return;
      const now = Date.now();
      if (now - lastCheck < 4000) return;
      lastCheck = now;
      if (syncManager.isMutationActive()) return;
      syncManager
        .revalidateActiveSession(currentUser.role, currentUser.id, currentUser.email)
        .then((ok) => {
          if (ok && !isSigningOutRef.current && !syncManager.isMutationActive()) {
            return syncManager.pullUnifiedStateFromServer(true, { skipSince: true });
          }
          return false;
        })
        .catch(() => {});
    };
    window.addEventListener('focus', revalidate);
    document.addEventListener('visibilitychange', revalidate);
    return () => {
      window.removeEventListener('focus', revalidate);
      document.removeEventListener('visibilitychange', revalidate);
    };
  }, [currentUser.role, currentUser.id, currentUser.email]);

  useEffect(() => {
    if (currentUser.role !== 'parent' && currentUser.role !== 'tutor') return;
    if (
      isUserAccountDeletedOrExpired(
        currentUser,
        parentRegistrations,
        tutors,
        tutorRegistrations,
        getPersistedDeletedIds()
      )
    ) {
      enforceExpiredAccountBlock(currentUser.role, currentUser.email, currentUser.id);
    }
  }, [currentUser, parentRegistrations, tutors, tutorRegistrations]);

  useEffect(() => {
    persistAndBroadcast('ador_subadmins', subAdmins);
  }, [subAdmins]);

  useEffect(() => {
    if (safeStorage.getItem('ador_lang') !== language) {
      safeStorage.setItem('ador_lang', language);
    }
  }, [language]);

  useEffect(() => {
    persistAndBroadcast('ador_payments', payments);
  }, [payments]);

  useEffect(() => {
    persistAndBroadcast('ador_tutors', tutors);
  }, [tutors]);

  useEffect(() => {
    persistAndBroadcast('ador_jobs', jobs);
  }, [jobs]);

  useEffect(() => {
    persistAndBroadcast('ador_applications', applications);
  }, [applications]);

  useEffect(() => {
    persistAndBroadcast('ador_reports', reports);
  }, [reports]);

  useEffect(() => {
    persistAndBroadcast('ador_parent_registrations', parentRegistrations);
  }, [parentRegistrations]);

  useEffect(() => {
    persistAndBroadcast('ador_tutor_registrations', tutorRegistrations);
  }, [tutorRegistrations]);

  // Synchronize incoming events from other windows, portals, tabs, or devices with deep equality & tombstone guards
  useEffect(() => {
    const unsubscribe = syncManager.subscribe(({ key, value }) => {
      if (value === undefined || value === null) return;
      try {
        const activeDeletedMap = getPersistedDeletedIds();
        const stripDeleted = (arr: any) =>
          Array.isArray(arr) ? arr.filter((item: any) => item && !isRecordDeletedByMap(item, activeDeletedMap)) : arr;

        if (key === 'ador_parent_registrations') {
          const cleanParents = stripDeleted(value);
          setParentRegistrations(prev => areEntityArraysEqual(prev, cleanParents) ? prev : cleanParents);
          if (Array.isArray(cleanParents)) {
            setCurrentUser(prev => {
              if (!prev || prev.role !== 'parent') return prev;
              const prevEmail = String(prev.email || '').trim().toLowerCase();
              const matched = cleanParents.find((p: any) => {
                if (!p) return false;
                const pEmail = String(p.email || '').trim().toLowerCase();
                if (prevEmail && pEmail) return pEmail === prevEmail;
                return p.id === prev.id;
              });
              if (!matched) return prev;
              const nextAvatar = pickProfilePhotoFromRecord(matched) || pickProfilePhotoFromRecord(prev);
              const nextName = matched.parentFullName || matched.name || prev.name;
              const nextVerified =
                matched.status === 'verified'
                  ? true
                  : matched.status === 'rejected' || matched.status === 'declined'
                  ? false
                  : prev.isVerified;
              if (nextAvatar === prev.avatarUrl && nextName === prev.name && nextVerified === prev.isVerified) {
                return prev;
              }
              return {
                ...prev,
                avatarUrl: nextAvatar,
                profilePictureUrl: nextAvatar,
                profilePhotoUrl: nextAvatar,
                name: nextName,
                isVerified: nextVerified,
              };
            });
          }
        } else if (key === 'ador_tutor_registrations') {
          const cleanRegs = stripDeleted(value);
          setTutorRegistrations(prev => areEntityArraysEqual(prev, cleanRegs) ? prev : cleanRegs);
          if (Array.isArray(cleanRegs)) {
            setTutors(prev => {
              const merged = prev.filter((t) => !isRecordDeletedByMap(t, activeDeletedMap));
              let changed = merged.length !== prev.length;
              for (const reg of cleanRegs) {
                if (reg && reg.id && !isRecordDeletedByMap(reg, activeDeletedMap) && (reg.role === 'tutor' || reg.fullName)) {
                  const regEmail = String(reg.email || '').trim().toLowerCase();
                  const existingIdx = merged.findIndex(t => {
                    const tEmail = String(t.email || '').trim().toLowerCase();
                    if (tEmail && regEmail) return tEmail === regEmail;
                    return t.id === reg.id;
                  });
                  const isDeclined =
                    reg.profileStatus === 'DECLINED' ||
                    reg.accreditationStatus === 'declined' ||
                    reg.status === 'declined' ||
                    reg.status === 'rejected' ||
                    reg.membershipStatus === 'declined';
                  const isFeeVerified =
                    !isDeclined && (reg.membership500Status === 'VERIFIED' || reg.membershipStatus === 'verified');
                  const isReceiptSubmitted =
                    !isDeclined &&
                    !isFeeVerified &&
                    (reg.membership500Status === 'RECEIPT_SUBMITTED' || reg.membershipStatus === 'pending_verification');
                  const isProfileApproved =
                    !isDeclined &&
                    (isFeeVerified ||
                      isReceiptSubmitted ||
                      reg.profileStatus === 'PROFILE_APPROVED' ||
                      reg.accreditationStatus === 'approved' ||
                      reg.status === 'approved');
                  if (existingIdx === -1) {
                    changed = true;
                    const newRegAvatar = pickProfilePhotoFromRecord(reg);
                    merged.unshift({
                      id: reg.id,
                      name: reg.fullName || reg.name || 'Registered Tutor',
                      email: reg.email || '',
                      phone: reg.phoneNumber || reg.phone || '',
                      avatarUrl: newRegAvatar,
                      profilePictureUrl: newRegAvatar,
                      profilePhotoUrl: newRegAvatar,
                      photoUrl: newRegAvatar,
                      photo: newRegAvatar,
                      avatar: newRegAvatar,
                      profileImage: newRegAvatar,
                      specialties: reg.tutorTeachingPreferences || ['General Tutoring'],
                      education: `${reg.qualificationTier || 'Degree'} in ${reg.fieldOfStudy || 'Education'}`,
                      profileStatus: isDeclined ? 'DECLINED' : isProfileApproved ? 'PROFILE_APPROVED' : 'PENDING_VERIFICATION',
                      membership500Status: isDeclined
                        ? 'DECLINED'
                        : isFeeVerified
                        ? 'VERIFIED'
                        : isReceiptSubmitted
                        ? 'RECEIPT_SUBMITTED'
                        : 'UNPAID',
                      accreditationStatus: (isDeclined ? 'declined' : isProfileApproved ? 'approved' : 'pending') as any,
                      membershipStatus: (isDeclined
                        ? 'declined'
                        : isFeeVerified
                        ? 'verified'
                        : isReceiptSubmitted
                        ? 'pending_verification'
                        : 'unpaid') as any,
                      membershipMethod: reg.membershipMethod || 'Commercial Bank of Ethiopia (CBE)',
                      membershipReference: reg.membershipReference || `REG-${String(reg.id).slice(-6)}`,
                      membershipReceiptUrl: reg.membershipReceiptUrl,
                      membershipDate: reg.registrationDate || new Date().toISOString().split('T')[0],
                      highestTierDocUrl: reg.highestTierDocUrl,
                      tempoUrl: reg.tempoUrl,
                      transcriptUrl: reg.transcriptUrl,
                      entranceExamUrl: reg.entranceExamUrl,
                      cvResumeUrl: reg.cvResumeUrl,
                      nationalIdUrl: reg.nationalIdUrl,
                      universityStudentIdUrl: reg.universityStudentIdUrl,
                      coverLetterText: reg.coverLetterText,
                      documentMeta: reg.documentMeta,
                      ...(reg.deletedDocFields ? { deletedDocFields: reg.deletedDocFields } : {}),
                      createdAt: reg.createdAt || reg.updatedAt || Date.now(),
                      updatedAt: reg.updatedAt || Date.now(),
                    } as any);
                  } else {
                    const existingTutor = merged[existingIdx] as any;
                    const regTime = Number(reg.updatedAt || 0);
                    const tTime = Number(existingTutor.updatedAt || 0);
                    if (regTime >= tTime) {
                      const latestAvatar = pickProfilePhotoFromRecord(reg) || pickProfilePhotoFromRecord(existingTutor);
                      const nextProfileStatus = isDeclined
                        ? 'DECLINED'
                        : isProfileApproved || existingTutor.profileStatus === 'PROFILE_APPROVED' || existingTutor.accreditationStatus === 'approved'
                        ? 'PROFILE_APPROVED'
                        : 'PENDING_VERIFICATION';
                      const nextMembership500Status = isDeclined
                        ? 'DECLINED'
                        : isFeeVerified || (reg.membership500Status !== 'UNPAID' && existingTutor.membership500Status === 'VERIFIED')
                        ? 'VERIFIED'
                        : isReceiptSubmitted || (reg.membership500Status !== 'UNPAID' && existingTutor.membership500Status === 'RECEIPT_SUBMITTED')
                        ? 'RECEIPT_SUBMITTED'
                        : 'UNPAID';
                      const nextTutor = {
                        ...existingTutor,
                        avatarUrl: latestAvatar,
                        profilePictureUrl: latestAvatar,
                        profilePhotoUrl: latestAvatar,
                        photoUrl: latestAvatar,
                        photo: latestAvatar,
                        avatar: latestAvatar,
                        profileImage: latestAvatar,
                        profileStatus: nextProfileStatus,
                        membership500Status: nextMembership500Status,
                        accreditationStatus: nextProfileStatus === 'DECLINED' ? 'declined' : nextProfileStatus === 'PROFILE_APPROVED' ? 'approved' : 'pending',
                        membershipStatus:
                          nextMembership500Status === 'DECLINED'
                            ? 'declined'
                            : nextMembership500Status === 'VERIFIED'
                            ? 'verified'
                            : nextMembership500Status === 'RECEIPT_SUBMITTED'
                            ? 'pending_verification'
                            : 'unpaid',
                        membershipMethod: reg.membershipMethod || existingTutor.membershipMethod,
                        membershipReference: reg.membershipReference || existingTutor.membershipReference,
                        membershipReceiptUrl: reg.membershipReceiptUrl ?? existingTutor.membershipReceiptUrl,
                        highestTierDocUrl: reg.highestTierDocUrl ?? existingTutor.highestTierDocUrl,
                        tempoUrl: reg.tempoUrl ?? existingTutor.tempoUrl,
                        transcriptUrl: reg.transcriptUrl ?? existingTutor.transcriptUrl,
                        entranceExamUrl: reg.entranceExamUrl ?? existingTutor.entranceExamUrl,
                        cvResumeUrl: reg.cvResumeUrl ?? existingTutor.cvResumeUrl,
                        nationalIdUrl: reg.nationalIdUrl ?? existingTutor.nationalIdUrl,
                        universityStudentIdUrl: reg.universityStudentIdUrl ?? existingTutor.universityStudentIdUrl,
                        documentMeta: { ...(existingTutor.documentMeta || {}), ...(reg.documentMeta || {}) },
                        deletedDocFields: { ...(existingTutor.deletedDocFields || {}), ...(reg.deletedDocFields || {}) },
                        updatedAt: Math.max(regTime, tTime),
                      };
                      if (JSON.stringify(nextTutor) !== JSON.stringify(existingTutor)) {
                        merged[existingIdx] = nextTutor;
                        changed = true;
                      }
                    }
                  }
                }
              }
              return changed ? merged : prev;
            });
            setCurrentUser(prev => {
              if (!prev || prev.role !== 'tutor') return prev;
              const prevEmail = String(prev.email || '').trim().toLowerCase();
              const matched = cleanRegs.find((r: any) =>
                r && (r.id === prev.id || (prevEmail && String(r.email || '').trim().toLowerCase() === prevEmail))
              );
              if (!matched) return prev;
              const nextAvatar = pickProfilePhotoFromRecord(matched) || pickProfilePhotoFromRecord(prev);
              const nextName = matched.fullName || matched.name || prev.name;
              const nextProfileStatus =
                matched.profileStatus === 'DECLINED' || matched.status === 'declined'
                  ? ('DECLINED' as const)
                  : matched.profileStatus === 'PROFILE_APPROVED' || matched.status === 'approved' || matched.accreditationStatus === 'approved'
                  ? ('PROFILE_APPROVED' as const)
                  : ('PENDING_VERIFICATION' as const);
              const nextMembership500Status =
                matched.membership500Status === 'VERIFIED' || matched.membershipStatus === 'verified'
                  ? ('VERIFIED' as const)
                  : matched.membership500Status === 'RECEIPT_SUBMITTED' || matched.membershipStatus === 'pending_verification'
                  ? ('RECEIPT_SUBMITTED' as const)
                  : ('UNPAID' as const);
              const nextVerified = nextMembership500Status === 'VERIFIED';
              if (
                nextAvatar === prev.avatarUrl &&
                nextName === prev.name &&
                nextVerified === prev.isVerified &&
                nextProfileStatus === prev.profileStatus &&
                nextMembership500Status === prev.membership500Status
              ) {
                return prev;
              }
              return {
                ...prev,
                avatarUrl: nextAvatar,
                profilePictureUrl: nextAvatar,
                profilePhotoUrl: nextAvatar,
                name: nextName,
                profileStatus: nextProfileStatus,
                membership500Status: nextMembership500Status,
                isVerified: nextVerified,
              };
            });
          }
        } else if (key === 'ador_payments') {
          const cleanIncoming = Array.isArray(value)
            ? value.filter((p: any) => p && !isAutoGeneratedIntakePayment(p) && !isLegacyMockRecord(p) && !isRecordDeletedByMap(p, activeDeletedMap))
            : value;
          setPayments(prev => areEntityArraysEqual(prev, cleanIncoming) ? prev : cleanIncoming);
        } else if (key === 'ador_tutors') {
          const cleanTutors = stripDeleted(value);
          setTutors(prev => areEntityArraysEqual(prev, cleanTutors) ? prev : cleanTutors);
          if (Array.isArray(cleanTutors)) {
            setCurrentUser(prev => {
              if (!prev || prev.role !== 'tutor') return prev;
              const prevEmail = String(prev.email || '').trim().toLowerCase();
              const matched = cleanTutors.find((t: any) =>
                t && (t.id === prev.id || (prevEmail && String(t.email || '').trim().toLowerCase() === prevEmail))
              );
              if (!matched) return prev;
              const nextAvatar = pickProfilePhotoFromRecord(matched) || pickProfilePhotoFromRecord(prev);
              const nextName = matched.name || matched.fullName || prev.name;
              const nextProfileStatus =
                matched.profileStatus === 'DECLINED' || matched.accreditationStatus === 'declined'
                  ? ('DECLINED' as const)
                  : matched.profileStatus === 'PROFILE_APPROVED' || matched.accreditationStatus === 'approved' || matched.membershipStatus === 'verified'
                  ? ('PROFILE_APPROVED' as const)
                  : ('PENDING_VERIFICATION' as const);
              const nextMembership500Status =
                matched.membership500Status === 'VERIFIED' || matched.membershipStatus === 'verified'
                  ? ('VERIFIED' as const)
                  : matched.membership500Status === 'RECEIPT_SUBMITTED' || matched.membershipStatus === 'pending_verification'
                  ? ('RECEIPT_SUBMITTED' as const)
                  : ('UNPAID' as const);
              const nextVerified = nextProfileStatus === 'PROFILE_APPROVED' && nextMembership500Status === 'VERIFIED';
              if (
                nextAvatar === prev.avatarUrl &&
                nextName === prev.name &&
                nextVerified === prev.isVerified &&
                nextProfileStatus === prev.profileStatus &&
                nextMembership500Status === prev.membership500Status
              ) {
                return prev;
              }
              return {
                ...prev,
                avatarUrl: nextAvatar,
                profilePictureUrl: nextAvatar,
                profilePhotoUrl: nextAvatar,
                name: nextName,
                profileStatus: nextProfileStatus,
                membership500Status: nextMembership500Status,
                isVerified: nextVerified,
              };
            });
          }
        } else if (key === 'ador_jobs') {
          const cleaned = deduplicateJobs(stripDeleted(value));
          setJobs(prev => areEntityArraysEqual(prev, cleaned) ? prev : cleaned);
        } else if (key === 'ador_applications') {
          const cleaned = normalizeApplicationsList(stripDeleted(value));
          setApplications(prev => areEntityArraysEqual(prev, cleaned) ? prev : cleaned);
        } else if (key === 'ador_reports') {
          const cleanReports = stripDeleted(value);
          setReports(prev => areEntityArraysEqual(prev, cleanReports) ? prev : cleanReports);
        } else if (key === 'ador_subadmins') {
          const cleanSubAdmins = stripDeleted(value);
          setSubAdmins(prev => areEntityArraysEqual(prev, cleanSubAdmins) ? prev : cleanSubAdmins);
          if (Array.isArray(cleanSubAdmins)) {
            setCurrentUser(prev => {
              if (!prev || prev.role !== 'admin') return prev;
              const prevEmail = String(prev.email || '').trim().toLowerCase();
              const isSuper = !prev.adminDesignation || prev.adminDesignation === 'super_admin';
              const matched = cleanSubAdmins.find((sa: any) =>
                sa &&
                (sa.id === prev.id ||
                  (prevEmail && String(sa.email || '').trim().toLowerCase() === prevEmail) ||
                  (isSuper && (sa.id === 'admin-super-1' || sa.designation === 'super_admin' || sa.role === 'super_admin')))
              );
              const nextAvatar = pickProfilePhotoFromRecord(matched);
              if (!matched || !nextAvatar || nextAvatar === prev.avatarUrl) {
                return prev;
              }
              return {
                ...prev,
                avatarUrl: nextAvatar,
                profilePictureUrl: nextAvatar,
                profilePhotoUrl: nextAvatar,
              };
            });
          }
        } else if (key === 'ador_tutor_payouts' || key === 'ador_payouts') {
          const cleanPayouts = stripDeleted(value);
          setPayouts(prev => areEntityArraysEqual(prev, cleanPayouts) ? prev : cleanPayouts);
        } else if (key === 'ador_educational_blog_posts') {
          const cleanPosts = stripDeleted(value);
          setEducationalBlogPosts(prev => areEntityArraysEqual(prev, cleanPosts) ? prev : cleanPosts);
        } else if (
          key === 'ador_parent_tutoring_requests' ||
          key === 'ador_daily_attendance_logs' ||
          key === 'ador_parent_inquiries' ||
          key === 'ador_tutor_resignations'
        ) {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('ador_storage_updated'));
          }
        }
      } catch (err) {
        console.warn('Error handling synchronized event payload', err);
      }
    });

    const handleCustomJobsEvent = (e: Event) => {
      const customEvt = e as CustomEvent;
      const activeDeletedMap = getPersistedDeletedIds();
      if (Array.isArray(customEvt.detail)) {
        const cleaned = deduplicateJobs(customEvt.detail.filter((j: any) => !isRecordDeletedByMap(j, activeDeletedMap)));
        setJobs(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
      } else if (customEvt.detail && typeof customEvt.detail === 'object' && customEvt.detail.id) {
        const jobItem = customEvt.detail as TutoringJob;
        if (isRecordDeletedByMap(jobItem, activeDeletedMap)) return;
        setJobs(prev => deduplicateJobs(prev.some(j => j.id === jobItem.id) ? prev : [jobItem, ...prev]));
      }
    };

    let storageUpdateRafId: number | null = null;
    const handleStorageUpdated = () => {
      if (storageUpdateRafId !== null) return;
      storageUpdateRafId = requestAnimationFrame(() => {
        storageUpdateRafId = null;
        const deletedMap = getPersistedDeletedIds();
        const cleanList = <T,>(arr: T[]): T[] =>
          arr.filter((item) => !isRecordDeletedByMap(item, deletedMap));
        try {
          const savedTutors = safeStorage.getItem('ador_tutors');
          if (savedTutors) {
            const parsed = JSON.parse(savedTutors);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(parsed);
              setTutors(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
          const savedTutorRegs = safeStorage.getItem('ador_tutor_registrations');
          if (savedTutorRegs) {
            const parsed = JSON.parse(savedTutorRegs);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(parsed);
              setTutorRegistrations(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
          const savedParentRegs = safeStorage.getItem('ador_parent_registrations');
          if (savedParentRegs) {
            const parsed = JSON.parse(savedParentRegs);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(parsed);
              setParentRegistrations(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
          const savedJobs = safeStorage.getItem('ador_jobs');
          if (savedJobs) {
            const parsed = JSON.parse(savedJobs);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(deduplicateJobs(parsed));
              setJobs(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
          const savedApps = safeStorage.getItem('ador_applications');
          if (savedApps) {
            const parsed = cleanList(normalizeApplicationsList(JSON.parse(savedApps)));
            setApplications(prev => (areEntityArraysEqual(prev, parsed) ? prev : parsed));
          }
          const savedPayments = safeStorage.getItem('ador_payments');
          if (savedPayments) {
            const parsed = JSON.parse(savedPayments);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(parsed).filter((p: any) => !isAutoGeneratedIntakePayment(p) && !isLegacyMockRecord(p));
              setPayments(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
          const savedReports = safeStorage.getItem('ador_reports');
          if (savedReports) {
            const parsed = JSON.parse(savedReports);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(parsed);
              setReports(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
          const savedPayouts = safeStorage.getItem('ador_tutor_payouts');
          if (savedPayouts) {
            const parsed = JSON.parse(savedPayouts);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(parsed);
              setPayouts(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
          const savedSubAdmins = safeStorage.getItem('ador_subadmins');
          if (savedSubAdmins) {
            const parsed = JSON.parse(savedSubAdmins);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(parsed);
              setSubAdmins(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
          const savedBlogPosts = safeStorage.getItem('ador_educational_blog_posts');
          if (savedBlogPosts) {
            const parsed = JSON.parse(savedBlogPosts);
            if (Array.isArray(parsed)) {
              const cleaned = cleanList(parsed);
              setEducationalBlogPosts(prev => (areEntityArraysEqual(prev, cleaned) ? prev : cleaned));
            }
          }
        } catch {
          // Ignore storage read errors
        }
      });
    };

    const handleDailyAttendanceVerified = (e: Event) => {
      const customEvt = e as CustomEvent;
      const log = customEvt.detail;
      if (!log) return;
      const addedHours = parseFloat(String(log.hours || '0')) || 1.5;
      setTutors(prev => {
        const next = prev.map(t => {
          const matchesTutor =
            (log.tutorId && t.id === log.tutorId) ||
            (log.tutorName && t.name.toLowerCase() === String(log.tutorName).toLowerCase());
          if (matchesTutor) {
            return {
              ...t,
              totalHours: Number(((t.totalHours || 0) + addedHours).toFixed(1)),
            };
          }
          return t;
        });
        safeStorage.setItem('ador_tutors', JSON.stringify(next));
        syncManager.broadcast('ador_tutors', next);
        return next;
      });
    };

    window.addEventListener('ador_jobs_updated', handleCustomJobsEvent);
    window.addEventListener('storage', handleStorageUpdated);
    window.addEventListener('ador_storage_updated', handleStorageUpdated);
    window.addEventListener('ador_daily_attendance_verified', handleDailyAttendanceVerified);

    return () => {
      unsubscribe();
      if (storageUpdateRafId !== null) {
        cancelAnimationFrame(storageUpdateRafId);
      }
      window.removeEventListener('ador_jobs_updated', handleCustomJobsEvent);
      window.removeEventListener('storage', handleStorageUpdated);
      window.removeEventListener('ador_storage_updated', handleStorageUpdated);
      window.removeEventListener('ador_daily_attendance_verified', handleDailyAttendanceVerified);
    };
  }, []);

  // Toast Helper
  const showToast = (type: 'success' | 'error' | 'info', message: string, title?: string) => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts(prev => [...prev, { id, type, message, title }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  // Clean / Wipe Demo Cache Trigger (?clean=true or #clean)
  useEffect(() => {
    const handleCleanCacheParam = () => {
      if (typeof window === 'undefined') return;
      const search = window.location.search.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (search.includes('clean=true') || hash === '#clean') {
        const preserveLang = safeStorage.getItem('ador_lang');
        localStorage.clear();
        if (preserveLang) safeStorage.setItem('ador_lang', preserveLang);
        showToast('info', 'Website demo cache and test session data wiped clean.', 'Demo State Cleaned');
      }
    };
    handleCleanCacheParam();
    window.addEventListener('hashchange', handleCleanCacheParam);
    return () => window.removeEventListener('hashchange', handleCleanCacheParam);
  }, []);

  // Direct user to their appropriate registration status after password reset
  // If approved -> full dashboard; if pending -> pending approval portal
  const handleDirectUserByRegistrationStatus = (targetEmail: string) => {
    const cleanEmail = targetEmail.trim().toLowerCase();

    // 1. Check if user is an Administrator / Staff
    const adminMatch = subAdmins.find(s => s.email.toLowerCase() === cleanEmail);
    if (adminMatch || cleanEmail.includes('admin@') || cleanEmail.includes('academic@') || cleanEmail.includes('finance@') || cleanEmail === 'eyerusalemmelaku1@gmail.com') {
      const designation: AdminDesignation = adminMatch?.designation || 'super_admin';
      const adminUser: CurrentUser = {
        id: adminMatch?.id || 'admin-' + Date.now(),
        role: 'admin',
        name: adminMatch?.name || 'Administrator',
        email: cleanEmail,
        adminDesignation: designation,
        isVerified: true,
        permissions: adminMatch?.permissions || {
          canVerifyPayments: true,
          canVerifyTutors: true,
          canPostJobs: true,
          canApproveReports: true,
          canManageApplications: true,
          canAssignRoles: designation === 'super_admin',
        }
      };
      try {
        window.sessionStorage?.removeItem('ador_exited_portal');
        window.sessionStorage?.removeItem('ador_exited_to_website');
      } catch {}
      writeRoleSessionState(adminUser, undefined, 'admin');
      setCurrentUser(adminUser);
      setActiveView('admin');
      pushDeepLinkState({ dashboard: 'admin', desk: ADMIN_DESK_TO_SLUG[adminDeskTab] }, true);
      showToast('success', `Password successfully reset! Welcome to your Admin Dashboard, ${adminUser.name}.`, 'Dashboard Access Granted');
      return;
    }

    // 2. Check if user is a Tutor
    const tutorMatch = findEntityByEmailOrSafeId(tutors, undefined, cleanEmail);
    const tutorRegMatch = findEntityByEmailOrSafeId(tutorRegistrations, undefined, cleanEmail);
    if (tutorMatch || tutorRegMatch) {
      const isApproved =
        tutorMatch?.membershipStatus === 'verified' ||
        tutorMatch?.accreditationStatus === 'approved' ||
        tutorRegMatch?.status === 'approved' ||
        (tutorRegMatch as any)?.status === 'verified' ||
        (tutorRegMatch as any)?.membershipStatus === 'verified';
      const tutorName = tutorMatch?.name || tutorRegMatch?.fullName || cleanEmail.split('@')[0];
      const tutorUser: CurrentUser = {
        id: tutorMatch?.id || tutorRegMatch?.id || buildEmailBoundTutorId(cleanEmail, [...tutors, ...tutorRegistrations]),
        role: 'tutor',
        name: tutorName,
        email: cleanEmail,
        phone: tutorMatch?.phone || tutorRegMatch?.phoneNumber || '',
        avatarUrl: tutorMatch?.avatarUrl || tutorRegMatch?.profilePictureUrl || '',
        isVerified: isApproved,
      };
      try {
        window.sessionStorage?.removeItem('ador_exited_portal');
        window.sessionStorage?.removeItem('ador_exited_to_website');
      } catch {}
      writeRoleSessionState(tutorUser, undefined, 'tutor');
      setCurrentUser(tutorUser);
      setActiveView('tutor');
      pushDeepLinkState({ dashboard: 'tutor', desk: TUTOR_DESK_TO_SLUG[tutorDeskTab] }, true);

      if (isApproved) {
        showToast('success', `Password successfully reset! Welcome to your Tutor Dashboard, ${tutorName}.`, 'Dashboard Access Granted');
      } else {
        showToast('info', `Password successfully reset! Directing to your Tutor Pending Approval Portal, ${tutorName}.`, 'Pending Approval Portal');
      }
      return;
    }

    // 3. Parent: Check if registered parent account is approved or pending
    const parentMatch = findEntityByEmailOrSafeId(parentRegistrations, undefined, cleanEmail);
    const isApproved = parentMatch?.status === 'verified';
    const parentName = parentMatch?.parentFullName || cleanEmail.split('@')[0];
    const parentUser: CurrentUser = {
      id: parentMatch?.id || buildEmailBoundParentId(cleanEmail, parentRegistrations),
      role: 'parent',
      name: parentName,
      email: cleanEmail,
      phone: parentMatch?.phoneNumber1 || '',
      isVerified: isApproved,
    };
    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {}
    writeRoleSessionState(parentUser, undefined, 'parent');
    setCurrentUser(parentUser);
    setActiveView('parent');
    pushDeepLinkState({ dashboard: 'parent', desk: PARENT_DESK_TO_SLUG[parentDeskTab] }, true);

    if (isApproved) {
      showToast('success', `Password successfully reset! Welcome to your Parent Dashboard, ${parentName}.`, 'Dashboard Access Granted');
    } else {
      showToast('info', `Password successfully reset! Directing to your Parent Pending Approval Portal, ${parentName}.`, 'Pending Approval Portal');
    }
  };

  // Listen for Firebase official password reset URL action codes (?mode=resetPassword&oobCode=XYZ or #oobCode=XYZ)
  useEffect(() => {
    const handleCheckResetUrl = () => {
      if (typeof window === 'undefined') return;
      try {
        const search = window.location.search;
        const hash = window.location.hash;
        let oobCode = '';
        let mode = '';

        if (search) {
          const params = new URLSearchParams(search);
          mode = params.get('mode') || '';
          oobCode = params.get('oobCode') || '';
        }

        if (!oobCode && hash) {
          if (hash.includes('?')) {
            const hashQuery = hash.split('?')[1];
            const hashParams = new URLSearchParams(hashQuery);
            mode = mode || hashParams.get('mode') || '';
            oobCode = hashParams.get('oobCode') || '';
          } else if (hash.includes('oobCode=')) {
            const match = hash.match(/oobCode=([^&#\s]+)/);
            if (match && match[1]) {
              oobCode = decodeURIComponent(match[1]);
              mode = 'resetPassword';
            }
          }
        }

        if (oobCode && (mode === 'resetPassword' || !mode)) {
          setFirebaseResetOobCode(oobCode);
          setIsFirebaseResetModalOpen(true);
        }
      } catch (e) {
        console.warn('URL check for reset code error:', e);
      }
    };

    handleCheckResetUrl();
    window.addEventListener('popstate', handleCheckResetUrl);
    window.addEventListener('hashchange', handleCheckResetUrl);
    return () => {
      window.removeEventListener('popstate', handleCheckResetUrl);
      window.removeEventListener('hashchange', handleCheckResetUrl);
    };
  }, []);

  const handleDismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Role-Specific Auth Triggers (Preserves PublicWebsite when opened from homepage; syncs gateway URL when already on a gateway page)
  const handleOpenRoleSignIn = (role?: 'parent' | 'tutor' | 'admin') => {
    const target = role || (activeView === 'tutor' ? 'tutor' : activeView === 'admin' ? 'admin' : 'parent');
    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {}
    userOpenedSignInRef.current = true;
    setIsRoleSelectOpen(false);
    setIsParentRegOpen(false);
    setIsTutorRegOpen(false);
    setAccessDeniedView(null);
    setSignInTargetRole(target);
    if ((target === 'parent' || target === 'tutor') && activeGatewayRoute) {
      const gwRoute: DedicatedGatewayRoute = target === 'tutor' ? 'tutor-portal' : 'parent-portal';
      setActiveGatewayRoute(gwRoute);
      setActiveView('website');
      if (typeof window !== 'undefined') {
        pushGatewayRouteState(gwRoute, true, { openModal: gwRoute });
      }
    }
    setIsSignInOpen(true);
  };

  // Sync role changes inside SignInModal with URL/activeGatewayRoute only when on a gateway route so homepage portal buttons stay mounted
  const handleSignInModalRoleChange = (nextRole: 'parent' | 'tutor') => {
    const gwRoute: DedicatedGatewayRoute = nextRole === 'tutor' ? 'tutor-portal' : 'parent-portal';
    setSignInTargetRole(nextRole);
    if (activeGatewayRoute) {
      setActiveGatewayRoute(gwRoute);
      if (typeof window !== 'undefined') {
        pushGatewayRouteState(gwRoute, true, { openModal: gwRoute });
      }
    }
    if (pendingDeepRouteRef.current) {
      setPendingDeepRouteSynced({ view: nextRole });
    }
  };

  // Strict Guardianship: Prevent signed-in tutors and parents from accessing registration fields or cross-registering
  const handleRequestOpenParentRegistration = () => {
    if (currentUser.role === 'tutor') {
      showToast('error', 'You are currently signed in as a Tutor. Tutors cannot register as parents or access parent registration. Please sign out first.', 'Registration Restricted');
      return;
    }
    if (currentUser.role === 'parent') {
      showToast('info', 'You are already registered and signed in with a Parent account. Please sign out first if you wish to create a separate account.', 'Already Signed In');
      return;
    }
    if (currentUser.role === 'admin') {
      showToast('info', 'You are currently signed in as Administrator. Please sign out first to access the registration form.', 'Administrator Session');
      return;
    }
    setIsSignInOpen(false);
    setIsTutorRegOpen(false);
    setActiveGatewayRoute('parent-registration');
    setActiveView('website');
    if (typeof window !== 'undefined') {
      pushGatewayRouteState('parent-registration', false, { openModal: 'parent-registration' });
    }
    setIsParentRegOpen(true);
  };

  const handleRequestOpenTutorRegistration = () => {
    if (currentUser.role === 'parent') {
      showToast('error', 'You are currently signed in with a Parent account. Parents cannot register as tutors. Please sign out first.', 'Registration Restricted');
      return;
    }
    if (currentUser.role === 'tutor') {
      showToast('info', 'You are already registered and signed in as a Tutor. Please sign out first if you wish to submit a new application.', 'Already Signed In');
      return;
    }
    if (currentUser.role === 'admin') {
      showToast('info', 'You are currently signed in as Administrator. Please sign out first to access the registration form.', 'Administrator Session');
      return;
    }
    setIsSignInOpen(false);
    setIsParentRegOpen(false);
    setActiveGatewayRoute('tutor-registration');
    setActiveView('website');
    if (typeof window !== 'undefined') {
      pushGatewayRouteState('tutor-registration', false, { openModal: 'tutor-registration' });
    }
    setIsTutorRegOpen(true);
  };

  const handleOpenRoleSignUp = (role?: 'parent' | 'tutor' | 'admin') => {
    if (!role) {
      // User pressed the general "Sign Up" button: show choice page with buttons for Sign Up as Parent and Sign Up as Tutor
      setIsRoleSelectOpen(true);
      return;
    }
    const target = role;
    if (target === 'tutor') {
      handleRequestOpenTutorRegistration();
    } else if (target === 'admin') {
      if (currentUser.role !== 'guest') {
        showToast('info', 'Please sign out first before registering a new staff account.', 'Already Signed In');
        return;
      }
      setIsAdminRegOpen(true);
    } else {
      handleRequestOpenParentRegistration();
    }
  };

  // Dedicated Gateway Route Handler (/tutor-registration/, /parent-registration/, /tutor-portal/, /parent/portal/)
  const handleNavigateGatewayRoute = (route: DedicatedGatewayRoute | null) => {
    setSelectedServiceSlug(null);
    setSelectedJobForApply(null);
    setMissingJobNoticeId(null);

    if (!route) {
      setActiveGatewayRoute(null);
      setIsSignInOpen(false);
      setActiveView('website');
      if (typeof window !== 'undefined') {
        if ((window as any).ADOR_WP_CONFIG) {
          (window as any).ADOR_WP_CONFIG.initialView = 'website';
          (window as any).ADOR_WP_CONFIG.initialGatewayRoute = '';
        }
        try {
          window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
        } catch {
          pushDeepLinkState({}, true);
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      }
      return;
    }

    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {}

    if (route === 'tutor-portal' && currentUser.role === 'tutor') {
      setIsSignInOpen(false);
      setActiveGatewayRoute(null);
      handleSelectView('tutor');
      return;
    }
    if (route === 'parent-portal' && currentUser.role === 'parent') {
      setIsSignInOpen(false);
      setActiveGatewayRoute(null);
      handleSelectView('parent');
      return;
    }

    if (route === 'tutor-registration') {
      setIsSignInOpen(false);
      setIsParentRegOpen(false);
      setActiveGatewayRoute('tutor-registration');
      setActiveView('website');
      const shouldOpenForm = currentUser.role === 'guest';
      setIsTutorRegOpen(shouldOpenForm);
      if (typeof window !== 'undefined') {
        pushGatewayRouteState('tutor-registration', false, { openModal: shouldOpenForm ? 'tutor-registration' : null });
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      }
      return;
    }

    if (route === 'parent-registration') {
      setIsSignInOpen(false);
      setIsTutorRegOpen(false);
      setActiveGatewayRoute('parent-registration');
      setActiveView('website');
      const shouldOpenForm = currentUser.role === 'guest';
      setIsParentRegOpen(shouldOpenForm);
      if (typeof window !== 'undefined') {
        pushGatewayRouteState('parent-registration', false, { openModal: shouldOpenForm ? 'parent-registration' : null });
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      }
      return;
    }

    const targetPortalRole: 'parent' | 'tutor' = route === 'tutor-portal' ? 'tutor' : 'parent';
    userOpenedSignInRef.current = true;
    setIsRoleSelectOpen(false);
    setIsParentRegOpen(false);
    setIsTutorRegOpen(false);
    setAccessDeniedView(null);
    setSignInTargetRole(targetPortalRole);
    setActiveGatewayRoute(route);
    setActiveView('website');
    setIsSignInOpen(true);
    if (typeof window !== 'undefined') {
      pushGatewayRouteState(route, false, { openModal: route });
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  };

  // --- Strict Role-Based Access Control (RBAC) Navigation Handler ---
  // Directive: "don't let tutors access parents and admins dashboard and vice versa"
  const handleSelectView = (targetView: ActiveView) => {
    // 1. Website view is always accessible and immediately closes any auth modal
    if (targetView === 'website') {
      setActiveGatewayRoute(null);
      userOpenedSignInRef.current = false;
      setIsSignInOpen(false);
      setAccessDeniedView(null);
      setSelectedServiceSlug(null);
      setSelectedJobForApply(null);
      setMissingJobNoticeId(null);
      setActiveView('website');
      safeStorage.setItem('ador_active_view', 'website');
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage?.setItem('ador_exited_to_website', 'true');
        } catch {}
        if ((window as any).ADOR_WP_CONFIG) {
          (window as any).ADOR_WP_CONFIG.initialView = 'website';
          (window as any).ADOR_WP_CONFIG.initialGatewayRoute = '';
        }
        try {
          window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
        } catch {
          pushDeepLinkState({}, true);
        }
      }
      return;
    }

    // 2. If Unregistered / Guest user tries to access a protected route, record pending deep route & prompt Auth
    if (currentUser.role === 'guest') {
      setActiveGatewayRoute(null);
      setActiveView('website');
      setPendingDeepRouteSynced({ view: targetView as 'admin' | 'parent' | 'tutor' });
      if (targetView === 'parent') {
        showToast('info', 'Please complete Parent Registration to access the Parent Portal.');
        handleRequestOpenParentRegistration();
        return;
      }
      if (targetView === 'tutor') {
        showToast('info', 'Please complete Tutor Registration to access the Tutor Workspace.');
        handleRequestOpenTutorRegistration();
        return;
      }
      if (targetView === 'admin') {
        try {
          window.sessionStorage?.removeItem('ador_exited_portal');
          window.sessionStorage?.removeItem('ador_exited_to_website');
        } catch {}
        showToast('info', 'Authorized Staff & Executive Administrator credentials required.');
        handleOpenRoleSignIn('admin');
        return;
      }
    }

    // 3. Strict Tutor Isolation: Tutors cannot access parent or admin dashboards
    if (currentUser.role === 'tutor') {
      if (targetView === 'parent' || targetView === 'admin') {
        setAccessDeniedView(targetView);
        return;
      }
    }

    // 4. Strict Parent Isolation: Parents cannot access tutor or admin dashboards
    if (currentUser.role === 'parent') {
      if (targetView === 'tutor' || targetView === 'admin') {
        setAccessDeniedView(targetView);
        return;
      }
    }

    // 4.5. Strict Admin Isolation: Admins stay locked in the Admin Console unless viewing the public website
    if (currentUser.role === 'admin' && (targetView === 'tutor' || targetView === 'parent')) {
      showToast('info', 'Administrators remain inside the Executive Admin Console. Sign out first if you wish to log in with a Tutor or Parent account.', 'Admin Console Locked');
      setActiveView('admin');
      return;
    }

    // 4.6. Block deleted/expired tutors and parents from entering dashboard or Pending page
    if (
      (currentUser.role === 'parent' || currentUser.role === 'tutor') &&
      isUserAccountDeletedOrExpired(
        currentUser,
        parentRegistrations,
        tutors,
        tutorRegistrations,
        getPersistedDeletedIds()
      )
    ) {
      enforceExpiredAccountBlock(currentUser.role, currentUser.email);
      return;
    }

    // 5. Authorized transition
    try {
      window.sessionStorage?.removeItem('ador_exited_to_website');
      window.sessionStorage?.removeItem('ador_exited_portal');
    } catch {}
    setActiveGatewayRoute(null);
    setActiveView(targetView);
    const deskSlug =
      targetView === 'parent'
        ? PARENT_DESK_TO_SLUG[parentDeskTab]
        : targetView === 'tutor'
          ? TUTOR_DESK_TO_SLUG[tutorDeskTab]
          : targetView === 'admin'
            ? ADMIN_DESK_TO_SLUG[adminDeskTab]
            : undefined;
    const isAlreadyPortalUrl =
      typeof window !== 'undefined' &&
      (window.location.search.includes('dashboard=') ||
        window.location.pathname.includes('-portal') ||
        window.location.pathname.includes('/parent/portal'));
    pushDeepLinkState({ dashboard: targetView as 'admin' | 'parent' | 'tutor', desk: deskSlug }, isAlreadyPortalUrl);
  };

  // Auth Handlers
  const handleSignIn = (user: CurrentUser) => {
    isSigningOutRef.current = false;
    authEpochRef.current += 1;
    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
      window.sessionStorage?.setItem('ador_session_authenticated', 'true');
      safeStorage.removeItem('ador_tutor_avatar');
      safeStorage.removeItem('ador_parent_avatar');
    } catch {
      // Ignore sessionStorage errors
    }
    let finalizedUser = { ...user };
    const emailKey = (user.email || '').trim().toLowerCase();
    if (
      (finalizedUser.role === 'parent' || finalizedUser.role === 'tutor') &&
      isUserAccountDeletedOrExpired(
        finalizedUser,
        parentRegistrations,
        tutors,
        tutorRegistrations,
        getPersistedDeletedIds()
      )
    ) {
      enforceExpiredAccountBlock(finalizedUser.role, emailKey);
      return;
    }
    clearExpiredNotice();
    if (finalizedUser.role === 'tutor') {
      let match = findEntityByEmailOrSafeId(tutors, user.id, emailKey);
      let regMatch = findEntityByEmailOrSafeId(tutorRegistrations, user.id, emailKey);
      if (!match || !regMatch) {
        try {
          if (!match) {
            const rawTutors = safeStorage.getItem('ador_tutors');
            if (rawTutors) {
              match = findEntityByEmailOrSafeId(JSON.parse(rawTutors), user.id, emailKey);
            }
          }
          if (!regMatch) {
            const rawRegs = safeStorage.getItem('ador_tutor_registrations');
            if (rawRegs) {
              regMatch = findEntityByEmailOrSafeId(JSON.parse(rawRegs), user.id, emailKey);
            }
          }
        } catch {}
      }
      const resolvedTutorId = regMatch?.id || match?.id || user.id || buildEmailBoundTutorId(emailKey, [...tutors, ...tutorRegistrations]);
      finalizedUser.id = resolvedTutorId;
      finalizedUser.email = emailKey || user.email;
      if (match || regMatch) {
        const isFeeVerified =
          match?.membership500Status === 'VERIFIED' ||
          match?.membershipStatus === 'verified' ||
          regMatch?.membership500Status === 'VERIFIED' ||
          (regMatch as any)?.membershipStatus === 'verified';
        const isReceiptSubmitted =
          !isFeeVerified &&
          (match?.membership500Status === 'RECEIPT_SUBMITTED' ||
            match?.membershipStatus === 'pending_verification' ||
            regMatch?.membership500Status === 'RECEIPT_SUBMITTED' ||
            (regMatch as any)?.membershipStatus === 'pending_verification');
        const isProfileApproved =
          isFeeVerified ||
          isReceiptSubmitted ||
          match?.profileStatus === 'PROFILE_APPROVED' ||
          match?.accreditationStatus === 'approved' ||
          regMatch?.profileStatus === 'PROFILE_APPROVED' ||
          regMatch?.accreditationStatus === 'approved' ||
          regMatch?.status === 'approved';
        finalizedUser.profileStatus = isProfileApproved ? 'PROFILE_APPROVED' : 'PENDING_VERIFICATION';
        finalizedUser.membership500Status = isFeeVerified
          ? 'VERIFIED'
          : isReceiptSubmitted
          ? 'RECEIPT_SUBMITTED'
          : 'UNPAID';
        finalizedUser.isVerified = isFeeVerified;
        finalizedUser.name =
          (match?.name && match.name !== 'asdfgyhj' ? match.name : '') ||
          regMatch?.fullName ||
          match?.name ||
          finalizedUser.name;
        finalizedUser.phone = match?.phone || regMatch?.phoneNumber || finalizedUser.phone;
      }
      finalizedUser.avatarUrl =
        pickProfilePhotoFromRecord(match) ||
        pickProfilePhotoFromRecord(regMatch) ||
        pickProfilePhotoFromRecord(user) ||
        (resolvedTutorId ? safeStorage.getItem(`ador_tutor_avatar_${resolvedTutorId}`) || '' : '') ||
        (emailKey ? safeStorage.getItem(`ador_tutor_avatar_${emailKey}`) || '' : '') ||
        '';
    } else if (finalizedUser.role === 'parent') {
      let match = findEntityByEmailOrSafeId(parentRegistrations, user.id, emailKey);
      if (!match) {
        try {
          const rawParents = safeStorage.getItem('ador_parent_registrations');
          if (rawParents) {
            match = findEntityByEmailOrSafeId(JSON.parse(rawParents), user.id, emailKey);
          }
        } catch {}
      }
      const resolvedParentId = match?.id || user.id || buildEmailBoundParentId(emailKey, parentRegistrations);
      finalizedUser.id = resolvedParentId;
      finalizedUser.email = emailKey || user.email;
      if (match) {
        finalizedUser.isVerified = match.status === 'verified';
        finalizedUser.name = match.parentFullName;
        finalizedUser.phone = match.phoneNumber1;
      }
      finalizedUser.avatarUrl =
        pickProfilePhotoFromRecord(match) ||
        pickProfilePhotoFromRecord(user) ||
        (resolvedParentId ? safeStorage.getItem(`ador_parent_avatar_${resolvedParentId}`) || '' : '') ||
        (emailKey ? safeStorage.getItem(`ador_parent_avatar_${emailKey}`) || '' : '') ||
        '';
    } else if (finalizedUser.role === 'admin') {
      const matchedAdmin =
        findEntityByEmailOrSafeId(subAdmins, user.id, emailKey) ||
        ((!finalizedUser.adminDesignation || finalizedUser.adminDesignation === 'super_admin')
          ? subAdmins.find((s) => s.id === 'admin-super-1' || s.designation === 'super_admin')
          : undefined);
      if (matchedAdmin?.id) {
        finalizedUser.id = matchedAdmin.id;
      }
      finalizedUser.avatarUrl =
        pickProfilePhotoFromRecord(matchedAdmin) ||
        pickProfilePhotoFromRecord(user) ||
        (emailKey ? safeStorage.getItem(`ador_admin_avatar_${emailKey}`) || '' : '') ||
        (finalizedUser.id ? safeStorage.getItem(`ador_admin_avatar_${finalizedUser.id}`) || '' : '') ||
        '';
    }
    safeStorage.setItem('ador_current_user', JSON.stringify(finalizedUser));
    safeStorage.setItem('ador_active_view', finalizedUser.role);
    writeRoleSessionState(finalizedUser, undefined, finalizedUser.role);
    currentUserRef.current = finalizedUser;
    if (typeof window !== 'undefined' && (window as any).ADOR_WP_CONFIG) {
      (window as any).ADOR_WP_CONFIG.initialView = finalizedUser.role;
      (window as any).ADOR_WP_CONFIG.initialGatewayRoute = '';
    }

    // Immediately upon login, verify the user's role & honor any pending deep-linked dashboard + desk
    const pendingRoute = pendingDeepRouteRef.current;
    const requestedDeskSlug = pendingRoute && pendingRoute.view === finalizedUser.role ? pendingRoute.deskSlug : undefined;
    setPendingDeepRouteSynced(null);

    // Clear all transient website/auth/modal states so post-login navigation lands cleanly on the target dashboard
    setActiveGatewayRoute(null);
    setSelectedServiceSlug(null);
    setSelectedJobForApply(null);
    setMissingJobNoticeId(null);
    setAccessDeniedView(null);
    userOpenedSignInRef.current = false;
    setIsSignInOpen(false);
    setIsRoleSelectOpen(false);
    setIsParentRegOpen(false);
    setIsTutorRegOpen(false);
    setIsAdminRegOpen(false);

    // Replace current entry cleanly so Back button never traps users in stale login/registration/previous page entries
    const shouldReplaceHistory = true;

    if (typeof window !== 'undefined') {
      (window as any).__adorLastSignInPullAt = Date.now();
    }
    const scheduleAfterFirstPaint = (fn: () => void) => {
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => {
          window.setTimeout(fn, 0);
        });
      } else {
        setTimeout(fn, 0);
      }
    };
    if (finalizedUser.role === 'parent') {
      void loadParentPortal();
      const resolvedTab = resolveParentTabFromParam(requestedDeskSlug) || parentDeskTab;
      syncManager.setDashboardContext('parent', resolvedTab);
      if (resolvedTab !== parentDeskTab) setParentDeskTab(resolvedTab);
      const targetSlug = PARENT_DESK_TO_SLUG[resolvedTab];
      pushDeepLinkState({ dashboard: 'parent', desk: targetSlug }, shouldReplaceHistory);
      setCurrentUser(finalizedUser);
      setActiveView('parent');
      scheduleAfterFirstPaint(() => {
        void syncManager.pullUnifiedStateFromServer(true, { skipSince: true });
      });
      if (requestedDeskSlug) {
        scrollToDashboardDesk(targetSlug, { highlight: true, maxWaitMs: 3500 });
      }
    } else if (finalizedUser.role === 'tutor') {
      void loadTutorPortal();
      const resolvedTab = resolveTutorTabFromParam(requestedDeskSlug) || tutorDeskTab;
      syncManager.setDashboardContext('tutor', resolvedTab);
      if (resolvedTab !== tutorDeskTab) setTutorDeskTab(resolvedTab);
      const targetSlug = TUTOR_DESK_TO_SLUG[resolvedTab];
      pushDeepLinkState({ dashboard: 'tutor', desk: targetSlug }, shouldReplaceHistory);
      setCurrentUser(finalizedUser);
      setActiveView('tutor');
      scheduleAfterFirstPaint(() => {
        void syncManager.pullUnifiedStateFromServer(true, { skipSince: true });
      });
      if (requestedDeskSlug) {
        scrollToDashboardDesk(targetSlug, { highlight: true, maxWaitMs: 3500 });
      }
    } else if (finalizedUser.role === 'admin') {
      void loadAdminPortal();
      const resolvedTab = resolveAdminTabFromParam(requestedDeskSlug) || adminDeskTab;
      syncManager.setDashboardContext('admin', resolvedTab);
      if (resolvedTab !== adminDeskTab) setAdminDeskTab(resolvedTab);
      const targetSlug = ADMIN_DESK_TO_SLUG[resolvedTab];
      pushDeepLinkState({ dashboard: 'admin', desk: targetSlug }, shouldReplaceHistory);
      setCurrentUser(finalizedUser);
      setActiveView('admin');
      scheduleAfterFirstPaint(() => {
        void syncManager.pullScopedTabData(resolvedTab);
      });
      if (requestedDeskSlug) {
        scrollToDashboardDesk(targetSlug, { highlight: true, maxWaitMs: 3500 });
      }
    }

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
    showToast('success', `Signed in as ${finalizedUser.name} (${finalizedUser.role.toUpperCase()})`, 'Authentication Success');
  };

  const handleSignOut = () => {
    if (isSigningOutRef.current || currentUserRef.current.role === 'guest') {
      return;
    }
    const prevUser = currentUserRef.current;
    isSigningOutRef.current = true;
    userOpenedSignInRef.current = false;
    authEpochRef.current += 1;
    syncManager.resetCachesForSessionChange();
    clearRoleSessionState(prevUser.role);
    clearSessionOnServer(prevUser.role, prevUser.id, prevUser.email).catch(() => {});
    const isWpEnv = Boolean(
      typeof window !== 'undefined' &&
        (window as any).ADOR_WP_CONFIG &&
        ((window as any).ADOR_WP_CONFIG.ajaxUrl ||
          (window as any).ADOR_WP_CONFIG.restUrl ||
          (window as any).ADOR_WP_CONFIG.nonce)
    );
    try {
      window.sessionStorage?.removeItem('ador_session_authenticated');
      window.sessionStorage?.clear();
      // Mark portal exit so pressing browser Back cleanly stays on official website without re-triggering login modal
      window.sessionStorage?.setItem('ador_exited_portal', 'true');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {
      // Ignore storage errors
    }
    wipeUserScopedSessionState({
      userId: prevUser.id,
      role: prevUser.role,
      email: prevUser.email,
      clearPrivateCollections: isWpEnv,
    });
    if (isWpEnv) {
      setPayments([]);
      setReports([]);
      setParentRegistrations([]);
      setTutors([]);
      setTutorRegistrations([]);
      setApplications([]);
      setPayouts([]);
    }
    if (typeof window !== 'undefined') {
      if ((window as any).ADOR_WP_CONFIG) {
        (window as any).ADOR_WP_CONFIG.initialView = 'website';
        (window as any).ADOR_WP_CONFIG.initialGatewayRoute = '';
      }
      try {
        window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
      } catch {
        pushDeepLinkState({}, true);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
    setActiveGatewayRoute(prev => (prev === null ? prev : null));
    setPendingDeepRouteSynced(null);
    setSelectedServiceSlug(prev => (prev === null ? prev : null));
    setSelectedJobForApply(prev => (prev === null ? prev : null));
    setMissingJobNoticeId(prev => (prev === null ? prev : null));
    setAdminDeskTab(prev => (prev === 'parent_desk' ? prev : 'parent_desk'));
    setParentDeskTab(prev => (prev === 'payments' ? prev : 'payments'));
    setTutorDeskTab(prev => (prev === 'jobs' ? prev : 'jobs'));
    setHasPendingReset(prev => (prev === false ? prev : false));
    setSignInTargetRole(prev => (prev === 'parent' ? prev : 'parent'));
    setIsSignInOpen(prev => (prev === false ? prev : false));
    setIsRoleSelectOpen(prev => (prev === false ? prev : false));
    setIsParentRegOpen(prev => (prev === false ? prev : false));
    setIsTutorRegOpen(prev => (prev === false ? prev : false));
    setIsAdminRegOpen(prev => (prev === false ? prev : false));
    setAccessDeniedView(prev => (prev === null ? prev : null));
    const guestUser: CurrentUser = {
      id: 'guest',
      role: 'guest',
      name: 'Guest Visitor',
      email: '',
    };
    currentUserRef.current = guestUser;
    setCurrentUser(guestUser);
    setActiveView(prev => (prev === 'website' ? prev : 'website'));
    showToast('info', 'You have been signed out. Welcome to the official website.', 'Signed Out');
  };

  // --- 19 Requests Parent Registration Submission (Strict Server-Confirmed Persistence) ---
  const handleParentRegistrationSubmit = async (data: ParentRegistration19): Promise<void> => {
    const nowTs = Date.now();
    const deletedMap = getPersistedDeletedIds();
    const activeParents = parentRegistrations.filter(
      (p) =>
        p &&
        !isRecordDeletedByMap(p, deletedMap) &&
        !isLegacyMockRecord(p) &&
        String((p as any).status || '').trim().toLowerCase() !== 'deleted' &&
        !(p as any).deletedAt
    );
    const cleanEmail = String(data.email || '').trim().toLowerCase();
    const existingByEmail = cleanEmail
      ? activeParents.find((p) => String(p.email || '').trim().toLowerCase() === cleanEmail)
      : undefined;
    const assignedParentId =
      normalizeSequentialId(existingByEmail?.id, 'AP') ||
      getNextParentId(activeParents);

    const idsToUnmark = [assignedParentId, `req-${assignedParentId}`, ...(cleanEmail ? [cleanEmail] : [])];
    clearExpiredNotice();
    clearPersistedDeletedAccounts(idsToUnmark);
    syncManager.unmarkDeletedIds(idsToUnmark);

    const parentWithStatus: ParentRegistration19 = {
      ...data,
      id: assignedParentId,
      status: 'PENDING_VERIFICATION' as any,
      createdAt: nowTs,
      updatedAt: nowTs,
      isNewRegistration: true,
    } as any;
    delete (parentWithStatus as any).deletedAt;
    const nextParents = [parentWithStatus, ...activeParents.filter(p => p.id !== parentWithStatus.id)];

    const gradesJoined = Array.isArray(data.studentGradeLevel)
      ? data.studentGradeLevel.join(', ')
      : String(data.studentGradeLevel || 'Grade 8');
    const curriculumJoined = Array.isArray(data.tutorProgramSubscription)
      ? data.tutorProgramSubscription.join(', ')
      : String((data as any).curriculumTrack || 'National School');
    const scheduleJoined = `${(data.tutorDaysPerWeek || ['Monday', 'Wednesday', 'Friday']).join(', ')} (${(
      data.tutorPreferredTimeBlock || ['Afternoon']
    ).join(', ')})`;

    const newParentRequest = {
      id: `req-${assignedParentId}`,
      parentId: assignedParentId,
      parentName: data.parentFullName,
      parentEmail: data.email || 'parent@adortutorial.com',
      parentPhone: data.phoneNumber1 || '',
      phoneNumber2: data.phoneNumber2 || '',
      telegramUsername: data.telegramUsername || '',
      studentName: data.studentFullName,
      grade: gradesJoined,
      gradeLevel: gradesJoined,
      subjects: data.requestedSubjects || 'Core Academic Subjects',
      curriculum: curriculumJoined,
      location: `${data.city || 'Addis Ababa'}${data.subcity ? `, ${data.subcity}` : ''}${data.specificArea ? `, ${data.specificArea}` : ''}`,
      city: data.city || '',
      subcity: data.subcity || '',
      specificArea: data.specificArea || '',
      landmark: data.landmark || '',
      deliveryMode: data.deliveryMode || '',
      schedule: scheduleJoined,
      preferredSchedule: scheduleJoined,
      tutorDaysPerWeek: data.tutorDaysPerWeek || [],
      preferredDays: data.preferredDays || data.tutorDaysPerWeek || [],
      tutorPreferredTimeBlock: data.tutorPreferredTimeBlock || [],
      preferredTime: data.preferredTime || data.tutorPreferredTimeBlock || [],
      availableCommunicationTime: data.availableCommunicationTime || [],
      communicationMethod: data.communicationMethod || [],
      contactMethods: data.contactMethods || [],
      sms: Boolean(data.sms),
      call: Boolean(data.call),
      hourlySubscriptionTier: data.hourlySubscriptionTier || '',
      yearlyPlanCommitment: data.yearlyPlanCommitment || '',
      startDate: data.startDate || data.preferredStartDate || '',
      notes: data.additionalNotes || '',
      status: 'PENDING_VERIFICATION',
      submittedAt: data.submittedAt || new Date(nowTs).toISOString(),
      createdAt: nowTs,
      updatedAt: nowTs,
    };

    let existingRequests: any[] = [];
    try {
      const rawReqs = safeStorage.getItem('ador_parent_tutoring_requests');
      if (rawReqs) {
        const parsedReqs = JSON.parse(rawReqs);
        if (Array.isArray(parsedReqs)) existingRequests = parsedReqs;
      }
    } catch {}
    const nextParentRequests = [
      newParentRequest,
      ...existingRequests.filter(r => r && r.id !== newParentRequest.id && r.parentId !== assignedParentId),
    ];

    let serverState: any = null;
    try {
      serverState = await syncManager.commitStateMutationToServer({
        collection: 'parents',
        parents: [parentWithStatus],
        requests: [newParentRequest],
        parentTutorRequests: [newParentRequest],
        unmarkDeletedIds: idsToUnmark,
      });
    } catch (err: any) {
      const msg =
        err?.message ||
        'Failed to save parent registration to the WordPress database. Please verify your connection and try again.';
      showToast('error', msg, 'Database Save Failed');
      throw new Error(msg);
    }

    const matchedServerParent = Array.isArray(serverState?.parents)
      ? serverState.parents.find(
          (p: any) =>
            p &&
            (p.id === parentWithStatus.id ||
              (cleanEmail && p.email && String(p.email).trim().toLowerCase() === cleanEmail))
        )
      : null;
    const finalParentId = normalizeSequentialId(matchedServerParent?.id, 'AP') || matchedServerParent?.id || assignedParentId;
    const finalParentWithStatus: ParentRegistration19 = matchedServerParent
      ? { ...parentWithStatus, ...matchedServerParent, id: finalParentId }
      : parentWithStatus;
    const finalParentRequest = {
      ...newParentRequest,
      id: `req-${finalParentId}`,
      parentId: finalParentId,
    };

    const latestDeletedMap = getPersistedDeletedIds();
    const authoritativeParents: ParentRegistration19[] = (
      Array.isArray(serverState?.parents)
        ? [
            finalParentWithStatus,
            ...serverState.parents.filter(
              (p: any) =>
                p &&
                !isRecordDeletedByMap(p, latestDeletedMap) &&
                p.id !== finalParentId &&
                (!cleanEmail || String(p.email || '').trim().toLowerCase() !== cleanEmail)
            ),
          ]
        : nextParents
    ).sort((a, b) => compareBySequentialId(a, b, 'AP'));
    const authoritativeRequests: any[] = Array.isArray(serverState?.parentTutorRequests)
      ? [
          finalParentRequest,
          ...serverState.parentTutorRequests.filter(
            (r: any) => r && !isRecordDeletedByMap(r, latestDeletedMap) && r.id !== finalParentRequest.id && r.id !== newParentRequest.id
          ),
        ]
      : [finalParentRequest, ...nextParentRequests.filter((r) => r.id !== finalParentRequest.id && r.id !== newParentRequest.id)];

    saveRegistration({ ...finalParentWithStatus, role: 'parent' });
    setParentRegistrations(authoritativeParents);
    safeStorage.setItem('ador_parent_registrations', JSON.stringify(authoritativeParents));
    syncManager.broadcast('ador_parent_registrations', authoritativeParents, false);

    safeStorage.setItem('ador_parent_tutoring_requests', JSON.stringify(authoritativeRequests));
    syncManager.broadcast('ador_parent_tutoring_requests', authoritativeRequests, false);

    if (data.profilePictureUrl) {
      safeStorage.setItem(`ador_parent_avatar_${finalParentId}`, data.profilePictureUrl);
      if (data.email) {
        safeStorage.setItem(`ador_parent_avatar_${data.email.trim().toLowerCase()}`, data.profilePictureUrl);
      }
    }

    const newUser: CurrentUser = {
      id: finalParentId,
      role: 'parent',
      name: data.parentFullName,
      email: data.email || 'parent@adortutorial.com',
      phone: data.phoneNumber1,
      avatarUrl: data.profilePictureUrl || data.avatarUrl || '',
      isVerified: false,
    };
    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {}
    safeStorage.setItem('ador_current_user', JSON.stringify(newUser));
    safeStorage.setItem('ador_active_view', 'parent');
    writeRoleSessionState(newUser, undefined, 'parent');
    setIsParentRegOpen(false);
    setParentDeskTab('payments');
    pushDeepLinkState({ dashboard: 'parent', desk: PARENT_DESK_TO_SLUG.payments }, true);
    setCurrentUser(newUser);
    setActiveView('parent');

    if (data.email && data.password) {
      Promise.all([import('firebase/auth'), import('./firebase')])
        .then(([{ createUserWithEmailAndPassword }, { auth }]) =>
          createUserWithEmailAndPassword(auth, data.email.trim().toLowerCase(), data.password)
        )
        .catch(err => {
          if (err?.code !== 'auth/email-already-in-use') {
            console.warn('Firebase parent registration sync:', err?.code);
          }
        });
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ador_storage_updated'));
    }

    syncManager.pullUnifiedStateFromServer(true);
    showToast('info', `19-Point Intake for ${data.studentFullName} saved to database! Awaiting administrator approval before accessing the full dashboard.`, 'Pending Admin Approval');
  };

  // Admin approves registered parent (0ms Optimistic UI + Sequential AP001+ ID assignment + Background Delta Sync with Rollback)
  const handleApproveParent = (parentId: string) => {
    const prevParents = parentRegistrations;
    const prevPayments = payments;
    const prevStorage = safeStorage.getItem('ador_parent_registrations');
    const prevUser = currentUser;
    const nowTs = Date.now();
    const deletedMap = getPersistedDeletedIds();
    const exists = prevParents.some(p => p.id === parentId);
    let baseParents = prevParents;
    if (!exists) {
      const stored = getStoredRegistrations().find(r => r && r.id === parentId);
      if (stored) {
        baseParents = [stored as ParentRegistration19, ...prevParents];
      }
    }

    const activeParentsPool = baseParents.filter(
      (p) => p && !isLegacyMockRecord(p) && !isRecordDeletedByMap(p, deletedMap)
    );
    const targetParent = baseParents.find((p) => p && p.id === parentId);
    const targetEmail = String(targetParent?.email || '').trim().toLowerCase();
    const assignedParentId =
      normalizeSequentialId(targetParent?.id || parentId, 'AP') ||
      (targetEmail
        ? buildEmailBoundParentId(targetEmail, activeParentsPool)
        : getNextParentId(activeParentsPool));

    let updatedParent: any = null;
    const nextParents = baseParents.map(p => {
      if (p.id === parentId || (targetEmail && String(p.email || '').trim().toLowerCase() === targetEmail)) {
        updatedParent = { ...p, id: assignedParentId, status: 'verified' as const, updatedAt: nowTs } as any;
        return updatedParent;
      }
      return p;
    });

    const idChanged = assignedParentId !== parentId;
    let nextPayments = prevPayments;
    if (idChanged) {
      nextPayments = prevPayments.map((pay) =>
        pay.parentId === parentId ? { ...pay, parentId: assignedParentId, updatedAt: nowTs } : pay
      );
      setPayments(nextPayments);
      safeStorage.setItem('ador_payments', JSON.stringify(nextPayments));
      syncManager.broadcast('ador_payments', nextPayments, false);
    }

    updateStoredRegistrationStatus(parentId, 'verified');
    setParentRegistrations(nextParents);
    safeStorage.setItem('ador_parent_registrations', JSON.stringify(nextParents));
    syncManager.broadcast('ador_parent_registrations', nextParents, false);

    if (
      currentUser.role === 'parent' &&
      (currentUser.id === parentId || (targetEmail && (currentUser.email || '').trim().toLowerCase() === targetEmail))
    ) {
      setCurrentUser(prev => ({ ...prev, id: assignedParentId, isVerified: true }));
    }
    showToast('success', `Parent registration approved (${assignedParentId})! Full dashboard access granted.`, 'Parent Approved');

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          parents: updatedParent ? [updatedParent] : nextParents,
          ...(idChanged ? { payments: nextPayments } : {}),
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        updateStoredRegistrationStatus(parentId, 'pending');
        setParentRegistrations(prevParents);
        if (prevStorage !== null) safeStorage.setItem('ador_parent_registrations', prevStorage);
        syncManager.broadcast('ador_parent_registrations', prevParents, false);
        if (idChanged) {
          setPayments(prevPayments);
          safeStorage.setItem('ador_payments', JSON.stringify(prevPayments));
          syncManager.broadcast('ador_payments', prevPayments, false);
        }
        setCurrentUser(prevUser);
        showToast(
          'error',
          err?.message || 'Failed to save parent approval to the database. Please try again.',
          'Database Save Failed'
        );
      }
    })();
  };

  // Admin declines registered parent (0ms Optimistic UI + Background Delta Sync with Rollback)
  const handleDeclineParent = (parentId: string) => {
    const prevParents = parentRegistrations;
    const prevStorage = safeStorage.getItem('ador_parent_registrations');
    const prevUser = currentUser;
    const nowTs = Date.now();
    const exists = prevParents.some(p => p.id === parentId);
    let baseParents = prevParents;
    if (!exists) {
      const stored = getStoredRegistrations().find(r => r && r.id === parentId);
      if (stored) {
        baseParents = [stored as ParentRegistration19, ...prevParents];
      }
    }
    let updatedParent: any = null;
    const nextParents = baseParents.map(p => {
      if (p.id === parentId) {
        updatedParent = { ...p, status: 'declined' as const, updatedAt: nowTs } as any;
        return updatedParent;
      }
      return p;
    });

    updateStoredRegistrationStatus(parentId, 'declined');
    setParentRegistrations(nextParents);
    safeStorage.setItem('ador_parent_registrations', JSON.stringify(nextParents));
    syncManager.broadcast('ador_parent_registrations', nextParents, false);

    if (currentUser.role === 'parent' && currentUser.id === parentId) {
      setCurrentUser(prev => ({ ...prev, isVerified: false, status: 'declined' as any }));
    }
    showToast('error', 'Parent registration declined. Dashboard access is blocked permanently.', 'Parent Registration Declined');

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          parents: updatedParent ? [updatedParent] : nextParents,
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        updateStoredRegistrationStatus(parentId, 'pending');
        setParentRegistrations(prevParents);
        if (prevStorage !== null) safeStorage.setItem('ador_parent_registrations', prevStorage);
        syncManager.broadcast('ador_parent_registrations', prevParents, false);
        setCurrentUser(prevUser);
        showToast(
          'error',
          err?.message || 'Failed to save parent decline status to the database. Please try again.',
          'Database Save Failed'
        );
      }
    })();
  };

  // Admin approves registered tutor (0ms Optimistic UI + Sequential AT001+ ID assignment + Atomic Server Approval with Rollback)
  const handleApproveTutor = (tutorId: string) => {
    const prevTutors = tutors;
    const prevTutorRegs = tutorRegistrations;
    const prevUser = currentUser;
    const nowTs = Date.now();
    const deletedMap = getPersistedDeletedIds();
    const prevTutor = prevTutors.find(t => t.id === tutorId) || null;
    const prevReg =
      prevTutorRegs.find(
        r => r.id === tutorId || (prevTutor?.email && r.email?.trim().toLowerCase() === prevTutor.email.trim().toLowerCase())
      ) || null;
    const resolvedTutor =
      prevTutor ||
      (prevReg?.email
        ? prevTutors.find(t => t.email?.trim().toLowerCase() === prevReg.email.trim().toLowerCase()) || null
        : null);
    const targetEmail = (resolvedTutor?.email || prevReg?.email || '').trim().toLowerCase();

    const activePool = [...prevTutors, ...prevTutorRegs].filter(
      (rec) => rec && !isLegacyMockRecord(rec) && !isRecordDeletedByMap(rec, deletedMap)
    );
    const rawCandidateId = String(resolvedTutor?.id || prevReg?.id || tutorId || '').trim();
    const assignedTutorId =
      normalizeSequentialId(rawCandidateId, 'AT') ||
      getNextTutorId(activePool);

    // Clear any stale tombstones or expired-session notices ONLY for the explicitly approved tutor
    const tutorIdsToUnmark = Array.from(
      new Set([tutorId, rawCandidateId, assignedTutorId, ...(targetEmail ? [targetEmail] : [])].filter(Boolean))
    );
    clearPersistedDeletedAccounts(tutorIdsToUnmark);
    syncManager.unmarkDeletedIds(tutorIdsToUnmark);

    const existsInTutors = prevTutors.some((t) =>
      isSameEntityAccount(t, tutorId, targetEmail) || isSameEntityAccount(t, assignedTutorId, targetEmail)
    );
    let baseTutors = prevTutors;
    if (!existsInTutors && prevReg) {
      const regPhoto =
        (prevReg as any).profilePhotoUrl ||
        prevReg.profilePictureUrl ||
        (prevReg as any).avatarUrl ||
        '';
      baseTutors = [
        {
          id: assignedTutorId,
          name: prevReg.fullName || 'Registered Tutor',
          fullName: prevReg.fullName || 'Registered Tutor',
          email: prevReg.email || '',
          phone: prevReg.phoneNumber || '',
          phoneNumber: prevReg.phoneNumber || '',
          avatarUrl: regPhoto,
          profilePictureUrl: regPhoto,
          profilePhotoUrl: regPhoto,
          specialties: prevReg.tutorTeachingPreferences || ['General Tutoring'],
          education: `${prevReg.qualificationTier || 'Degree'} in ${prevReg.fieldOfStudy || 'Education'}`,
          profileStatus: 'PROFILE_APPROVED',
          membership500Status: 'UNPAID',
          accreditationStatus: 'approved',
          membershipStatus: 'unpaid',
          status: 'approved',
          membershipMethod: prevReg.membershipMethod || 'Commercial Bank of Ethiopia (CBE)',
          membershipReference: prevReg.membershipReference || `REG-${String(assignedTutorId).slice(-6)}`,
          membershipDate: prevReg.registrationDate || new Date().toISOString().split('T')[0],
          highestTierDocUrl: prevReg.highestTierDocUrl,
          tempoUrl: prevReg.tempoUrl,
          transcriptUrl: prevReg.transcriptUrl,
          entranceExamUrl: prevReg.entranceExamUrl,
          cvResumeUrl: prevReg.cvResumeUrl,
          nationalIdUrl: prevReg.nationalIdUrl,
          nationalIdBackUrl: (prevReg as any).nationalIdBackUrl,
          universityStudentIdUrl: prevReg.universityStudentIdUrl,
          universityStudentIdBackUrl: (prevReg as any).universityStudentIdBackUrl,
          languageProficiencyCertUrl: (prevReg as any).languageProficiencyCertUrl,
          additionalCertificates: (prevReg as any).additionalCertificates,
          religion: (prevReg as any).religion,
          customReligion: (prevReg as any).customReligion,
          languageProficiencyNote: (prevReg as any).languageProficiencyNote,
          documents: (prevReg as any).documents,
          coverLetterText: prevReg.coverLetterText,
          documentMeta: prevReg.documentMeta,
          submittedAt: prevReg.submittedAt || new Date(nowTs).toISOString(),
          createdAt: Number((prevReg as any).createdAt || (prevReg as any).updatedAt || nowTs),
          approvedAt: nowTs,
          restoredAt: nowTs,
          updatedAt: nowTs,
        } as any,
        ...prevTutors,
      ];
    }

    let updatedTutorObj: any = null;
    const nextTutors = baseTutors.map(t => {
      if (isSameEntityAccount(t, tutorId, targetEmail) || isSameEntityAccount(t, assignedTutorId, targetEmail)) {
        const wasAlreadyProfileApproved = t.profileStatus === 'PROFILE_APPROVED';
        const alreadyVerified =
          wasAlreadyProfileApproved &&
          t.membership500Status === 'VERIFIED' &&
          Boolean(t.membershipReceiptUrl);
        const receiptSubmitted =
          wasAlreadyProfileApproved &&
          !alreadyVerified &&
          t.membership500Status === 'RECEIPT_SUBMITTED' &&
          Boolean(t.membershipReceiptUrl);
        const nextObj: any = {
          ...t,
          id: normalizeSequentialId(String(t.id || ''), 'AT') || assignedTutorId,
          profileStatus: 'PROFILE_APPROVED' as const,
          accreditationStatus: 'approved' as const,
          status: 'approved' as const,
          membership500Status: alreadyVerified
            ? ('VERIFIED' as const)
            : receiptSubmitted
            ? ('RECEIPT_SUBMITTED' as const)
            : ('UNPAID' as const),
          membershipStatus: (alreadyVerified
            ? 'verified'
            : receiptSubmitted
            ? 'pending_verification'
            : 'unpaid') as any,
          createdAt: Number((t as any).createdAt || (prevReg as any)?.createdAt || (t as any).updatedAt || nowTs),
          approvedAt: Number((t as any).approvedAt || nowTs),
          restoredAt: nowTs,
          updatedAt: nowTs,
        };
        delete nextObj.deletedAt;
        delete nextObj.isDeleted;
        delete nextObj.deleted;
        updatedTutorObj = nextObj;
        return updatedTutorObj;
      }
      return t;
    });

    const canonicalId = updatedTutorObj?.id || assignedTutorId;
    let updatedRegObj: any = null;
    const nextTutorRegs = prevTutorRegs.map(t => {
      if (isSameEntityAccount(t, tutorId, targetEmail) || isSameEntityAccount(t, canonicalId, targetEmail)) {
        const wasAlreadyProfileApproved = t.profileStatus === 'PROFILE_APPROVED';
        const alreadyVerified =
          wasAlreadyProfileApproved &&
          t.membership500Status === 'VERIFIED' &&
          Boolean(t.membershipReceiptUrl);
        const receiptSubmitted =
          wasAlreadyProfileApproved &&
          !alreadyVerified &&
          t.membership500Status === 'RECEIPT_SUBMITTED' &&
          Boolean(t.membershipReceiptUrl);
        const nextRegObj: any = {
          ...t,
          id: canonicalId,
          status: 'approved' as any,
          profileStatus: 'PROFILE_APPROVED' as const,
          accreditationStatus: 'approved' as const,
          membership500Status: alreadyVerified
            ? ('VERIFIED' as const)
            : receiptSubmitted
            ? ('RECEIPT_SUBMITTED' as const)
            : ('UNPAID' as const),
          membershipStatus: (alreadyVerified
            ? 'verified'
            : receiptSubmitted
            ? 'pending_verification'
            : 'unpaid') as any,
          createdAt: Number((t as any).createdAt || (t as any).updatedAt || nowTs),
          approvedAt: Number((t as any).approvedAt || nowTs),
          restoredAt: nowTs,
          updatedAt: nowTs,
        };
        delete nextRegObj.deletedAt;
        delete nextRegObj.isDeleted;
        delete nextRegObj.deleted;
        updatedRegObj = nextRegObj;
        return updatedRegObj;
      }
      return t;
    });

    updateStoredRegistrationStatus(tutorId, 'approved' as any, targetEmail);
    setTutors(nextTutors);
    safeStorage.setItem('ador_tutors', JSON.stringify(nextTutors));
    syncManager.broadcast('ador_tutors', nextTutors, false);

    setTutorRegistrations(nextTutorRegs);
    safeStorage.setItem('ador_tutor_registrations', JSON.stringify(nextTutorRegs));
    syncManager.broadcast('ador_tutor_registrations', nextTutorRegs, false);

    if (
      currentUser.role === 'tutor' &&
      (currentUser.id === tutorId || (targetEmail && (currentUser.email || '').trim().toLowerCase() === targetEmail))
    ) {
      setCurrentUser(prev => {
        const wasAlreadyApproved = prev.profileStatus === 'PROFILE_APPROVED';
        const nextMemStatus =
          wasAlreadyApproved && prev.membership500Status === 'VERIFIED'
            ? 'VERIFIED'
            : wasAlreadyApproved && prev.membership500Status === 'RECEIPT_SUBMITTED'
            ? 'RECEIPT_SUBMITTED'
            : 'UNPAID';
        return {
          ...prev,
          id: canonicalId,
          profileStatus: 'PROFILE_APPROVED',
          membership500Status: nextMemStatus,
          isVerified: nextMemStatus === 'VERIFIED',
        };
      });
    }

    showToast('success', `Tutor accreditation approved (${canonicalId})! Directed to 500 ETB Membership Fee Verification Desk.`, 'Tutor Approved');

    void (async () => {
      try {
        const approveResp = await syncManager.approveTutorOnServer({
          tutorId: canonicalId,
          email: targetEmail,
          tutor: updatedTutorObj || undefined,
          tutorRegistration: updatedRegObj || undefined,
        });
        const latestDelMap = getPersistedDeletedIds();
        if (Array.isArray(approveResp?.tutors)) {
          const cleanServerTutors = approveResp.tutors.filter(
            (t: any) => t && !isLegacyMockRecord(t) && !isRecordDeletedByMap(t, latestDelMap)
          );
          if (cleanServerTutors.length > 0) {
            setTutors(cleanServerTutors);
            safeStorage.setItem('ador_tutors', JSON.stringify(cleanServerTutors));
            syncManager.broadcast('ador_tutors', cleanServerTutors, false);
          }
        }
        if (Array.isArray(approveResp?.tutorRegistrations)) {
          const cleanServerRegs = approveResp.tutorRegistrations.filter(
            (r: any) => r && !isLegacyMockRecord(r) && !isRecordDeletedByMap(r, latestDelMap)
          );
          if (cleanServerRegs.length > 0) {
            setTutorRegistrations(cleanServerRegs);
            safeStorage.setItem('ador_tutor_registrations', JSON.stringify(cleanServerRegs));
            syncManager.broadcast('ador_tutor_registrations', cleanServerRegs, false);
          }
        }
      } catch (err: any) {
        updateStoredRegistrationStatus(tutorId, 'pending' as any, targetEmail);
        setTutors(prevTutors);
        safeStorage.setItem('ador_tutors', JSON.stringify(prevTutors));
        syncManager.broadcast('ador_tutors', prevTutors, false);
        setTutorRegistrations(prevTutorRegs);
        safeStorage.setItem('ador_tutor_registrations', JSON.stringify(prevTutorRegs));
        syncManager.broadcast('ador_tutor_registrations', prevTutorRegs, false);
        setCurrentUser(prevUser);
        showToast(
          'error',
          err?.message || 'Failed to save tutor accreditation approval to the database. Please try again.',
          'Database Save Failed'
        );
      }
    })();
  };

  // Admin declines registered tutor (0ms Optimistic UI + Background Delta Sync with Rollback)
  const handleDeclineTutor = (tutorId: string) => {
    const prevTutors = tutors;
    const prevTutorRegs = tutorRegistrations;
    const prevUser = currentUser;
    const nowTs = Date.now();
    const prevTutor = prevTutors.find(t => t.id === tutorId) || null;
    const prevReg =
      prevTutorRegs.find(
        r => r.id === tutorId || (prevTutor?.email && r.email?.trim().toLowerCase() === prevTutor.email.trim().toLowerCase())
      ) || null;
    const targetEmail = (prevTutor?.email || prevReg?.email || '').trim().toLowerCase();

    let updatedTutorObj: any = null;
    const nextTutors = prevTutors.map(t => {
      if (isSameEntityAccount(t, tutorId, targetEmail)) {
        updatedTutorObj = {
          ...t,
          profileStatus: 'DECLINED' as const,
          membership500Status: 'DECLINED' as const,
          accreditationStatus: 'declined' as const,
          membershipStatus: 'declined' as any,
          updatedAt: nowTs,
        } as any;
        return updatedTutorObj;
      }
      return t;
    });

    let updatedRegObj: any = null;
    const nextTutorRegs = prevTutorRegs.map(t => {
      if (isSameEntityAccount(t, tutorId, targetEmail)) {
        updatedRegObj = {
          ...t,
          status: 'declined' as any,
          profileStatus: 'DECLINED' as const,
          membership500Status: 'DECLINED' as const,
          accreditationStatus: 'declined' as const,
          membershipStatus: 'declined' as any,
          updatedAt: nowTs,
        } as any;
        return updatedRegObj;
      }
      return t;
    });

    updateStoredRegistrationStatus(tutorId, 'declined', targetEmail);
    setTutors(nextTutors);
    safeStorage.setItem('ador_tutors', JSON.stringify(nextTutors));
    syncManager.broadcast('ador_tutors', nextTutors, false);

    setTutorRegistrations(nextTutorRegs);
    safeStorage.setItem('ador_tutor_registrations', JSON.stringify(nextTutorRegs));
    syncManager.broadcast('ador_tutor_registrations', nextTutorRegs, false);

    if (
      currentUser.role === 'tutor' &&
      (currentUser.id === tutorId || (targetEmail && (currentUser.email || '').trim().toLowerCase() === targetEmail))
    ) {
      setCurrentUser(prev => ({
        ...prev,
        isVerified: false,
        status: 'declined' as any,
        profileStatus: 'DECLINED',
        membership500Status: 'DECLINED',
      }));
    }

    showToast('error', 'Tutor accreditation declined. Workspace access is blocked permanently.', 'Tutor Declined');

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          tutors: updatedTutorObj ? [updatedTutorObj] : nextTutors,
          tutorRegistrations: updatedRegObj ? [updatedRegObj] : nextTutorRegs,
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        updateStoredRegistrationStatus(tutorId, 'pending', targetEmail);
        setTutors(prevTutors);
        safeStorage.setItem('ador_tutors', JSON.stringify(prevTutors));
        syncManager.broadcast('ador_tutors', prevTutors, false);
        setTutorRegistrations(prevTutorRegs);
        safeStorage.setItem('ador_tutor_registrations', JSON.stringify(prevTutorRegs));
        syncManager.broadcast('ador_tutor_registrations', prevTutorRegs, false);
        setCurrentUser(prevUser);
        showToast(
          'error',
          err?.message || 'Failed to save tutor decline status to the database. Please try again.',
          'Database Save Failed'
        );
      }
    })();
  };

  // Admin deletes parent or parent tuition payment record (0ms Optimistic UI + Background MySQL DELETE with Rollback)
  const handleDeleteParent = (parentOrPaymentId: string) => {
    const prevParents = parentRegistrations;
    const prevPayments = payments;
    const targetParent = parentRegistrations.find(p => p.id === parentOrPaymentId) || payments.find(p => p.id === parentOrPaymentId);
    const targetEmail = String((targetParent as any)?.email || (targetParent as any)?.parentEmail || '').trim().toLowerCase();
    const matchedIds = new Set<string>([parentOrPaymentId]);
    if ((targetParent as any)?.parentId) {
      matchedIds.add(String((targetParent as any).parentId).trim());
    }
    if (targetEmail) {
      parentRegistrations.forEach(p => {
        if (String(p.email || '').trim().toLowerCase() === targetEmail) matchedIds.add(p.id);
      });
      payments.forEach(p => {
        if (String((p as any).parentEmail || '').trim().toLowerCase() === targetEmail) {
          matchedIds.add(p.id);
          if (p.parentId) matchedIds.add(p.parentId);
        }
      });
    }
    const relatedIds = Array.from(matchedIds).flatMap(id => [id, `req-${id}`]);
    const collectionName = parentRegistrations.some(p => matchedIds.has(p.id)) ? 'parents' : 'payments';
    const extraKeys = targetEmail ? [targetEmail, ...relatedIds] : relatedIds;
    const prevRawReqs = safeStorage.getItem('ador_parent_tutoring_requests');

    // Phase 1 (0ms): Immediately tombstone IDs, remove from React state & lightweight cache, show instant #004AAD toast
    syncManager.markDeletedIds(relatedIds, Date.now());
    purgeDeletedRecordFromStorage(parentOrPaymentId, extraKeys);
    matchedIds.forEach(id => removeStoredRegistration(id));

    const nextParents = parentRegistrations.filter(
      p => !matchedIds.has(p.id) && !(targetEmail && String(p.email || '').trim().toLowerCase() === targetEmail)
    );
    const nextPayments = payments.filter(
      p =>
        !matchedIds.has(p.id) &&
        (!p.parentId || !matchedIds.has(p.parentId)) &&
        !(targetEmail && String((p as any).parentEmail || '').trim().toLowerCase() === targetEmail)
    );
    setParentRegistrations(nextParents);
    safeStorage.setItem('ador_parent_registrations', JSON.stringify(nextParents));
    syncManager.broadcast('ador_parent_registrations', nextParents, false);

    setPayments(nextPayments);
    safeStorage.setItem('ador_payments', JSON.stringify(nextPayments));
    syncManager.broadcast('ador_payments', nextPayments, false);

    try {
      if (prevRawReqs) {
        const parsedReqs = JSON.parse(prevRawReqs);
        if (Array.isArray(parsedReqs)) {
          const filteredReqs = parsedReqs.filter(
            (r: any) =>
              !matchedIds.has(String(r?.id || '')) &&
              !matchedIds.has(String(r?.parentId || '')) &&
              !(targetEmail && String(r?.parentEmail || r?.email || '').trim().toLowerCase() === targetEmail)
          );
          safeStorage.setItem('ador_parent_tutoring_requests', JSON.stringify(filteredReqs));
          syncManager.broadcast('ador_parent_tutoring_requests', filteredReqs, false);
        }
      }
    } catch {}

    if (currentUser.role === 'parent' && (matchedIds.has(currentUser.id) || (targetEmail && currentUser.email.trim().toLowerCase() === targetEmail))) {
      handleSignOut();
      showToast('info', 'Your parent account has been removed by the administration.', 'Account Removed');
    } else {
      showToast('success', 'Deleted permanently', 'Deleted Permanently');
    }

    // Phase 2 (Background): Permanent MySQL DELETE via admin-ajax.php; rollback only on explicit DB error
    void (async () => {
      try {
        await syncManager.deleteItemOnServer(collectionName, parentOrPaymentId, { relatedIds });
        window.dispatchEvent(new Event('ador_storage_updated'));
      } catch (err: any) {
        syncManager.unmarkDeletedIds(relatedIds);
        setParentRegistrations(prevParents);
        safeStorage.setItem('ador_parent_registrations', JSON.stringify(prevParents));
        syncManager.broadcast('ador_parent_registrations', prevParents, false);
        setPayments(prevPayments);
        safeStorage.setItem('ador_payments', JSON.stringify(prevPayments));
        syncManager.broadcast('ador_payments', prevPayments, false);
        if (prevRawReqs) {
          try {
            safeStorage.setItem('ador_parent_tutoring_requests', prevRawReqs);
            syncManager.broadcast('ador_parent_tutoring_requests', JSON.parse(prevRawReqs), false);
          } catch {}
        }
        showToast(
          'error',
          err?.message || 'Failed to delete parent record from the database. Record restored.',
          'Database Delete Failed'
        );
      }
    })();
  };

  // Admin deletes tutor when leaving organization (0ms Optimistic UI + Background MySQL DELETE with Rollback)
  const handleDeleteTutor = (tutorId: string) => {
    const prevTutors = tutors;
    const prevTutorRegs = tutorRegistrations;
    const prevApps = applications;
    const targetTutor = tutors.find(t => t.id === tutorId) || tutorRegistrations.find(t => t.id === tutorId);
    const targetEmail = String((targetTutor as any)?.email || '').trim().toLowerCase();
    const matchedIds = new Set<string>([tutorId]);
    if (targetEmail) {
      tutors.forEach(t => {
        if (String(t.email || '').trim().toLowerCase() === targetEmail) matchedIds.add(t.id);
      });
      tutorRegistrations.forEach(r => {
        if (String(r.email || '').trim().toLowerCase() === targetEmail) matchedIds.add(r.id);
      });
    }
    const relatedIds = Array.from(matchedIds);
    const collectionName = tutors.some(t => matchedIds.has(t.id)) ? 'tutors' : 'tutorRegistrations';
    const docHashes: string[] = [];
    for (const candidateRec of [
      ...tutors.filter((t) => matchedIds.has(t.id) || (targetEmail && String(t.email || '').trim().toLowerCase() === targetEmail)),
      ...tutorRegistrations.filter((r) => matchedIds.has(r.id) || (targetEmail && String(r.email || '').trim().toLowerCase() === targetEmail)),
    ]) {
      const dm = (candidateRec as any)?.documentMeta;
      if (dm && typeof dm === 'object') {
        for (const metaVal of Object.values(dm)) {
          const h = String((metaVal as any)?.sha256Hash || (metaVal as any)?.sha256 || (metaVal as any)?.checksum || '').trim();
          if (h) docHashes.push(h);
        }
      }
    }
    const extraKeys = Array.from(new Set([...(targetEmail ? [targetEmail] : []), ...relatedIds, ...docHashes]));

    // Phase 1 (0ms): Immediately tombstone IDs, purge vault/hash registry, remove from React state & cache, show instant #004AAD toast
    syncManager.markDeletedIds(relatedIds, Date.now());
    purgeDeletedRecordFromStorage(tutorId, extraKeys);
    void purgeEntityFromVault([tutorId, ...relatedIds, ...(targetEmail ? [targetEmail] : []), ...docHashes]);
    matchedIds.forEach(id => removeStoredRegistration(id));

    const nextTutors = tutors.filter(
      t => !matchedIds.has(t.id) && !(targetEmail && String(t.email || '').trim().toLowerCase() === targetEmail)
    );
    const nextTutorRegs = tutorRegistrations.filter(
      t => !matchedIds.has(t.id) && !(targetEmail && String(t.email || '').trim().toLowerCase() === targetEmail)
    );
    const nextApps = applications.filter(
      a => !matchedIds.has(a.tutorId) && !(targetEmail && String(a.tutorEmail || '').trim().toLowerCase() === targetEmail)
    );

    setTutors(nextTutors);
    safeStorage.setItem('ador_tutors', JSON.stringify(nextTutors));
    syncManager.broadcast('ador_tutors', nextTutors, false);

    setTutorRegistrations(nextTutorRegs);
    safeStorage.setItem('ador_tutor_registrations', JSON.stringify(nextTutorRegs));
    syncManager.broadcast('ador_tutor_registrations', nextTutorRegs, false);

    setApplications(nextApps);
    safeStorage.setItem('ador_applications', JSON.stringify(nextApps));
    syncManager.broadcast('ador_applications', nextApps, false);

    if (currentUser.role === 'tutor' && (matchedIds.has(currentUser.id) || (targetEmail && currentUser.email.trim().toLowerCase() === targetEmail))) {
      handleSignOut();
      showToast('info', 'Your tutor account has been removed by the administration.', 'Account Removed');
    } else {
      showToast('success', 'Deleted permanently', 'Deleted Permanently');
    }

    // Phase 2 (Background): Permanent MySQL DELETE via admin-ajax.php; rollback only on explicit DB error
    void (async () => {
      try {
        await syncManager.deleteItemOnServer(collectionName, tutorId, { relatedIds });
        window.dispatchEvent(new Event('ador_storage_updated'));
      } catch (err: any) {
        syncManager.unmarkDeletedIds(relatedIds);
        setTutors(prevTutors);
        safeStorage.setItem('ador_tutors', JSON.stringify(prevTutors));
        syncManager.broadcast('ador_tutors', prevTutors, false);
        setTutorRegistrations(prevTutorRegs);
        safeStorage.setItem('ador_tutor_registrations', JSON.stringify(prevTutorRegs));
        syncManager.broadcast('ador_tutor_registrations', prevTutorRegs, false);
        setApplications(prevApps);
        safeStorage.setItem('ador_applications', JSON.stringify(prevApps));
        syncManager.broadcast('ador_applications', prevApps, false);
        showToast(
          'error',
          err?.message || 'Failed to delete tutor record from the database. Record restored.',
          'Database Delete Failed'
        );
      }
    })();
  };

  // One-Click Rollback / Restore from Audit Revision or Soft-Trash Vault
  const handleRestoreAuditState = (entityType: string, entityId: string, restoredState: any, _actionType: string) => {
    if (!restoredState) return;
    const nowTs = Date.now();
    const stamped = { ...restoredState, restoredAt: nowTs, updatedAt: nowTs };
    delete stamped.deletedAt;
    const idsToUnmark = [
      entityId,
      ...(entityType === 'parent' || entityType === 'payment' ? [`req-${entityId}`] : []),
    ];
    syncManager.unmarkDeletedIds(idsToUnmark);
    if (entityType === 'tutor') {
      setTutors(prev => {
        const exists = prev.some(t => t.id === entityId);
        return exists ? prev.map(t => (t.id === entityId ? { ...t, ...stamped } : t)) : [stamped, ...prev];
      });
      syncManager.commitStateMutationToServer({ tutors: [stamped], unmarkDeletedIds: idsToUnmark }).catch(() => {});
    } else if (entityType === 'parent' || entityType === 'payment') {
      if (stamped.studentName && stamped.amount !== undefined) {
        setPayments(prev => {
          const exists = prev.some(p => p.id === entityId);
          return exists ? prev.map(p => (p.id === entityId ? { ...p, ...stamped } : p)) : [stamped, ...prev];
        });
        syncManager.commitStateMutationToServer({ payments: [stamped], unmarkDeletedIds: idsToUnmark }).catch(() => {});
      } else {
        setParentRegistrations(prev => {
          const exists = prev.some(p => p.id === entityId);
          return exists ? prev.map(p => (p.id === entityId ? { ...p, ...stamped } : p)) : [stamped, ...prev];
        });
        syncManager.commitStateMutationToServer({ parents: [stamped], unmarkDeletedIds: idsToUnmark }).catch(() => {});
      }
    } else if (entityType === 'job') {
      setJobs(prev => {
        const exists = prev.some(j => j.id === entityId);
        return exists ? prev.map(j => (j.id === entityId ? { ...j, ...stamped } : j)) : [stamped, ...prev];
      });
      syncManager.commitStateMutationToServer({ jobs: [stamped], unmarkDeletedIds: idsToUnmark }).catch(() => {});
    } else if (entityType === 'report') {
      setReports(prev => {
        const exists = prev.some(r => r.id === entityId);
        return exists ? prev.map(r => (r.id === entityId ? { ...r, ...stamped } : r)) : [stamped, ...prev];
      });
      syncManager.commitStateMutationToServer({ reports: [stamped], unmarkDeletedIds: idsToUnmark }).catch(() => {});
    }
  };

  // --- 21 Requests Tutor Registration Submission (Strict Server-Confirmed Persistence) ---
  const handleTutorRegistrationSubmit = async (data: TutorRegistration21): Promise<void> => {
    const nowTs = Date.now();
    const deletedMap = getPersistedDeletedIds();
    const activeTutorPool = [...tutors, ...tutorRegistrations].filter(
      (t) =>
        t &&
        !isRecordDeletedByMap(t, deletedMap) &&
        !isLegacyMockRecord(t) &&
        String((t as any).status || '').trim().toLowerCase() !== 'deleted' &&
        String((t as any).profileStatus || '').trim().toUpperCase() !== 'DELETED' &&
        !(t as any).deletedAt
    );
    const cleanEmail = String(data.email || '').trim().toLowerCase();
    const existingByEmail = cleanEmail
      ? activeTutorPool.find((t) => String(t.email || '').trim().toLowerCase() === cleanEmail)
      : undefined;
    const assignedTutorId =
      normalizeSequentialId(existingByEmail?.id, 'AT') ||
      getNextTutorId(activeTutorPool);

    const tutorIdsToUnmark = [assignedTutorId, ...(cleanEmail ? [cleanEmail] : [])];
    clearExpiredNotice();
    clearPersistedDeletedAccounts(tutorIdsToUnmark);
    syncManager.unmarkDeletedIds(tutorIdsToUnmark);

    const resolvedPhotoUrl =
      (data as any).profilePhotoUrl || data.profilePictureUrl || (data as any).avatarUrl || '';
    const resolvedDocsMap = (data as any).documents || {
      highestTierDocUrl: data.highestTierDocUrl || '',
      tempoUrl: data.tempoUrl || '',
      transcriptUrl: data.transcriptUrl || '',
      entranceExamUrl: data.entranceExamUrl || '',
      cvResumeUrl: data.cvResumeUrl || '',
      nationalIdUrl: data.nationalIdUrl || '',
      universityStudentIdUrl: data.universityStudentIdUrl || '',
    };
    const stampedReg: TutorRegistration21 = {
      ...data,
      id: assignedTutorId,
      profilePictureUrl: resolvedPhotoUrl,
      profilePhotoUrl: resolvedPhotoUrl,
      avatarUrl: resolvedPhotoUrl,
      documents: resolvedDocsMap,
      status: 'pending_review',
      profileStatus: 'PENDING_VERIFICATION',
      membership500Status: 'UNPAID',
      accreditationStatus: 'pending',
      membershipStatus: 'unpaid',
      createdAt: nowTs,
      updatedAt: nowTs,
      isNewRegistration: true,
    } as any;
    delete (stampedReg as any).deletedAt;
    const nextTutorRegs = [stampedReg, ...tutorRegistrations.filter(r => r.id !== assignedTutorId && !isRecordDeletedByMap(r, deletedMap))];

    const newTutor: TutorProfile = {
      id: assignedTutorId,
      name: data.fullName,
      fullName: data.fullName,
      email: data.email,
      phone: data.phoneNumber,
      phoneNumber: data.phoneNumber,
      mobileNumber: data.mobileNumber,
      telegramUsername: data.telegramUsername,
      gender: data.gender,
      religion: data.religion,
      city: data.city,
      specificArea: data.specificArea,
      qualificationTier: data.qualificationTier,
      fieldOfStudy: data.fieldOfStudy,
      studentAcademicYear: data.studentAcademicYear,
      yearsOfExperience: data.yearsOfExperience,
      tutorTeachingPreferences: data.tutorTeachingPreferences,
      preferredLocations: data.preferredLocations,
      internationalCurriculums: data.internationalCurriculums,
      avatarUrl: resolvedPhotoUrl,
      profilePictureUrl: resolvedPhotoUrl,
      profilePhotoUrl: resolvedPhotoUrl,
      specialties: data.tutorTeachingPreferences || ['General Tutoring'],
      education: `${data.qualificationTier} in ${data.fieldOfStudy}`,
      profileStatus: 'PENDING_VERIFICATION',
      membership500Status: 'UNPAID',
      accreditationStatus: 'pending',
      membershipStatus: 'unpaid',
      membershipMethod: 'Commercial Bank of Ethiopia (CBE)',
      membershipReference: '',
      membershipDate: new Date().toISOString().split('T')[0],
      highestTierDocUrl: data.highestTierDocUrl,
      tempoUrl: data.tempoUrl,
      transcriptUrl: data.transcriptUrl,
      entranceExamUrl: data.entranceExamUrl,
      cvResumeUrl: data.cvResumeUrl,
      nationalIdUrl: data.nationalIdUrl,
      universityStudentIdUrl: data.universityStudentIdUrl,
      documents: resolvedDocsMap,
      coverLetterText: data.coverLetterText,
      documentMeta: data.documentMeta,
      submittedAt: data.submittedAt || new Date(nowTs).toISOString(),
      createdAt: nowTs,
      updatedAt: nowTs,
      status: 'pending_review',
      isNewRegistration: true,
    } as any;
    const nextTutors = [newTutor, ...tutors.filter(t => t.id !== newTutor.id && !isRecordDeletedByMap(t, deletedMap))];

    let nextApps: JobApplication[] | null = null;
    let newlyCreatedApp: JobApplication | null = null;
    try {
      const pendingJobId = localStorage.getItem('ador_pending_apply_job_id');
      const pendingJobTitle = localStorage.getItem('ador_pending_apply_job_title');
      if (pendingJobId) {
        const matchedJob = jobs.find(j => String(j.id) === String(pendingJobId));
        const newApp: JobApplication = {
          id: 'app-' + nowTs,
          jobId: pendingJobId,
          jobTitle: matchedJob?.title || pendingJobTitle || 'Tutoring Placement',
          tutorId: assignedTutorId,
          tutorName: data.fullName,
          tutorEmail: data.email,
          tutorPhone: data.phoneNumber,
          coverNote: data.coverLetterText || `New Educator Registration & Placement Application for ${matchedJob?.title || pendingJobTitle || pendingJobId}.`,
          status: 'pending',
          serviceFeeStatus: 'unpaid',
          appliedDate: new Date().toISOString().split('T')[0],
          createdAt: nowTs,
          updatedAt: nowTs,
        } as any;
        newlyCreatedApp = newApp;
        nextApps = [newApp, ...applications];
      }
    } catch {}

    let serverTutorState: any = null;
    try {
      serverTutorState = await syncManager.commitStateMutationToServer({
        collection: 'tutors',
        tutorRegistrations: [stampedReg],
        tutors: [newTutor],
        unmarkDeletedIds: tutorIdsToUnmark,
        ...(newlyCreatedApp ? { applications: [newlyCreatedApp] } : {}),
      });
    } catch (err: any) {
      const msg =
        err?.message ||
        'Failed to save tutor registration to the WordPress database. Please verify your connection and try again.';
      showToast('error', msg, 'Database Save Failed');
      throw new Error(msg);
    }

    const matchedServerReg = Array.isArray(serverTutorState?.tutorRegistrations)
      ? serverTutorState.tutorRegistrations.find(
          (r: any) =>
            r &&
            (r.id === stampedReg.id ||
              (r.email && stampedReg.email && String(r.email).toLowerCase() === String(stampedReg.email).toLowerCase()))
        )
      : null;
    const finalStampedReg: TutorRegistration21 = matchedServerReg
      ? { ...stampedReg, ...matchedServerReg, id: matchedServerReg.id || stampedReg.id }
      : stampedReg;

    const matchedServerTutor = Array.isArray(serverTutorState?.tutors)
      ? serverTutorState.tutors.find(
          (t: any) =>
            t &&
            (t.id === newTutor.id ||
              (t.email && newTutor.email && String(t.email).toLowerCase() === String(newTutor.email).toLowerCase()))
        )
      : null;
    const finalNewTutor: TutorProfile = matchedServerTutor
      ? {
          ...newTutor,
          ...matchedServerTutor,
          id: matchedServerTutor.id || newTutor.id,
          name: matchedServerTutor.name || matchedServerTutor.fullName || newTutor.name,
        }
      : newTutor;

    const latestTutorDeletedMap = getPersistedDeletedIds();
    const authoritativeTutorRegs: TutorRegistration21[] = (
      Array.isArray(serverTutorState?.tutorRegistrations)
        ? [
            finalStampedReg,
            ...serverTutorState.tutorRegistrations.filter(
              (r: any) =>
                r &&
                !isRecordDeletedByMap(r, latestTutorDeletedMap) &&
                r.id !== finalStampedReg.id &&
                String(r.email || '').toLowerCase() !== String(finalStampedReg.email || '').toLowerCase()
            ),
          ]
        : [finalStampedReg, ...nextTutorRegs.filter((r) => r.id !== finalStampedReg.id)]
    ).sort((a, b) => compareBySequentialId(a, b, 'AT'));
    const authoritativeTutors: TutorProfile[] = (
      Array.isArray(serverTutorState?.tutors)
        ? [
            finalNewTutor,
            ...serverTutorState.tutors.filter(
              (t: any) =>
                t &&
                !isRecordDeletedByMap(t, latestTutorDeletedMap) &&
                t.id !== finalNewTutor.id &&
                String(t.email || '').toLowerCase() !== String(finalNewTutor.email || '').toLowerCase()
            ),
          ]
        : [finalNewTutor, ...nextTutors.filter((t) => t.id !== finalNewTutor.id)]
    ).sort((a, b) => compareBySequentialId(a, b, 'AT'));

    saveRegistration({ ...finalStampedReg, role: 'tutor', status: 'pending_review' });
    safeStorage.setItem('ador_tutor_registrations', JSON.stringify(authoritativeTutorRegs));
    syncManager.broadcast('ador_tutor_registrations', authoritativeTutorRegs, false);
    setTutorRegistrations(authoritativeTutorRegs);

    safeStorage.setItem('ador_tutors', JSON.stringify(authoritativeTutors));
    syncManager.broadcast('ador_tutors', authoritativeTutors, false);
    setTutors(authoritativeTutors);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ador_storage_updated'));
    }

    if (nextApps) {
      const resolvedAppTutorId = finalNewTutor.id || finalStampedReg.id;
      const syncedNewlyCreatedApp = newlyCreatedApp
        ? { ...newlyCreatedApp, tutorId: resolvedAppTutorId }
        : null;
      const authoritativeApps: JobApplication[] = Array.isArray(serverTutorState?.applications) && syncedNewlyCreatedApp
        ? [syncedNewlyCreatedApp, ...serverTutorState.applications.filter((a: any) => a && a.id !== syncedNewlyCreatedApp.id)]
        : syncedNewlyCreatedApp
        ? [syncedNewlyCreatedApp, ...applications.filter((a) => a.id !== syncedNewlyCreatedApp.id)]
        : nextApps;
      safeStorage.setItem('ador_applications', JSON.stringify(authoritativeApps));
      syncManager.broadcast('ador_applications', authoritativeApps, false);
      setApplications(authoritativeApps);
      try {
        localStorage.removeItem('ador_pending_apply_job_id');
        localStorage.removeItem('ador_pending_apply_job_title');
      } catch {}
    }

    const newUser: CurrentUser = {
      id: finalNewTutor.id || finalStampedReg.id,
      role: 'tutor',
      name: data.fullName,
      email: data.email,
      phone: data.phoneNumber,
      avatarUrl: resolvedPhotoUrl,
      profilePhotoUrl: resolvedPhotoUrl,
      profilePictureUrl: resolvedPhotoUrl,
      profileStatus: 'PENDING_VERIFICATION',
      membership500Status: 'UNPAID',
      isVerified: false,
    } as any;
    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {}
    safeStorage.setItem('ador_current_user', JSON.stringify(newUser));
    safeStorage.setItem('ador_active_view', 'tutor');
    writeRoleSessionState(newUser, undefined, 'tutor');
    setIsTutorRegOpen(false);
    setTutorDeskTab('jobs');
    pushDeepLinkState({ dashboard: 'tutor', desk: TUTOR_DESK_TO_SLUG.jobs }, true);
    setCurrentUser(newUser);
    setActiveView('tutor');

    if (data.email && data.password) {
      Promise.all([import('firebase/auth'), import('./firebase')])
        .then(([{ createUserWithEmailAndPassword }, { auth }]) =>
          createUserWithEmailAndPassword(auth, data.email.trim().toLowerCase(), data.password)
        )
        .catch(err => {
          if (err?.code !== 'auth/email-already-in-use') {
            console.warn('Firebase tutor registration sync:', err?.code);
          }
        });
    }

    syncManager.pullUnifiedStateFromServer(true);
    showToast('info', `Application saved to database! Direct contact: Telegram @Adortutors. Awaiting Admin verification.`, 'Pending Admin Approval');
  };

  // --- Official Admin Registration Submission (Strict Server-Confirmed Persistence) ---
  const handleAdminRegistrationSubmit = async (newAdmin: SubAdminUser) => {
    const stampedAdmin = { ...newAdmin, updatedAt: Date.now() } as SubAdminUser;
    const nextSubAdmins = [...subAdmins.filter(s => s.id !== stampedAdmin.id), stampedAdmin];

    try {
      await syncManager.commitStateMutationToServer({
        subAdmins: nextSubAdmins,
      });
    } catch (err: any) {
      showToast(
        'error',
        err?.message || 'Failed to save administrator registration to the database. Please try again.',
        'Database Save Failed'
      );
      return;
    }

    setSubAdmins(nextSubAdmins);
    safeStorage.setItem('ador_subadmins', JSON.stringify(nextSubAdmins));
    syncManager.broadcast('ador_subadmins', nextSubAdmins, false);

    const newUser: CurrentUser = {
      id: newAdmin.id,
      role: 'admin',
      name: newAdmin.name,
      email: newAdmin.email,
      phone: newAdmin.phone,
      adminDesignation: newAdmin.designation,
      permissions: newAdmin.permissions,
      isVerified: true,
    };
    setCurrentUser(newUser);

    if (newAdmin.email && newAdmin.password) {
      Promise.all([import('firebase/auth'), import('./firebase')])
        .then(([{ createUserWithEmailAndPassword }, { auth }]) =>
          createUserWithEmailAndPassword(auth, newAdmin.email.trim().toLowerCase(), newAdmin.password)
        )
        .catch(err => {
          if (err?.code !== 'auth/email-already-in-use') {
            console.warn('Firebase admin registration sync:', err?.code);
          }
        });
    }

    try {
      window.sessionStorage?.removeItem('ador_exited_portal');
      window.sessionStorage?.removeItem('ador_exited_to_website');
    } catch {}
    setAdminDeskTab('parent_desk');
    setActiveView('admin');
    pushDeepLinkState({ dashboard: 'admin', desk: ADMIN_DESK_TO_SLUG.parent_desk }, true);
    syncManager.pullUnifiedStateFromServer(true);
    showToast('success', `Welcome ${newAdmin.name}! You are registered and authenticated as ${newAdmin.roleTitle}.`, 'Admin Registered');
  };

  // Reset to initial test dataset
  const handleResetData = () => {
    setPayments(INITIAL_PAYMENTS);
    setTutors(INITIAL_TUTORS);
    setJobs(INITIAL_JOBS);
    setApplications(INITIAL_APPLICATIONS);
    setReports(INITIAL_REPORTS);
    setSubAdmins(INITIAL_SUBADMINS);
    setParentRegistrations([]);
    setTutorRegistrations([]);
    safeStorage.removeItem('ador_payments');
    safeStorage.removeItem('ador_tutors');
    safeStorage.removeItem('ador_jobs');
    safeStorage.removeItem('ador_applications');
    safeStorage.removeItem('ador_reports');
    safeStorage.removeItem('ador_subadmins');
    safeStorage.removeItem('ador_parent_registrations');
    safeStorage.removeItem('ador_tutor_registrations');
    showToast('info', 'All data reset to official initial state.', 'System Reset');
  };

  // Sub-Admin role delegation updates (Strict Server-Confirmed Persistence)
  const handleUpdateSubAdmins = async (updated: SubAdminUser[]) => {
    const nowTs = Date.now();
    const stamped = updated.map(s => ({ ...s, updatedAt: (s as any).updatedAt || nowTs }));
    try {
      await syncManager.commitStateMutationToServer({
        subAdmins: stamped,
      });
    } catch (err: any) {
      showToast(
        'error',
        err?.message || 'Failed to save Sub-Admin updates to the WordPress database. Please try again.',
        'Database Save Failed'
      );
      return;
    }
    setSubAdmins(stamped);
    safeStorage.setItem('ador_subadmins', JSON.stringify(stamped));
    syncManager.broadcast('ador_subadmins', stamped, false);
    syncManager.pullUnifiedStateFromServer(true);
  };

  // Quick perspective switcher for testing isolated dashboards
  const handleSwitchAdminDesignation = (designation: AdminDesignation) => {
    if (currentUser.role === 'admin') {
      const match = subAdmins.find(s => s.designation === designation);
      const updated: CurrentUser = {
        ...currentUser,
        adminDesignation: designation,
        name: match ? match.name : currentUser.name,
        email: match ? match.email : currentUser.email,
        permissions: match ? match.permissions : currentUser.permissions,
      };
      setCurrentUser(updated);
      showToast('info', `Simulating isolated workspace for: ${match ? match.roleTitle : designation}`, 'Perspective Switched');
    }
  };

  // --- Actions (Strict Server-Confirmed Persistence) ---

  // 1. Parent adds payment (strictly confirmed in MySQL/backend while preserving full payment history)
  const handleAddPayment = async (newPay: Omit<PaymentRecord, 'id' | 'date' | 'status'>) => {
    const nowTs = Date.now();
    const randSuffix = Math.random().toString(36).slice(2, 6);
    const resolvedParentId = newPay.parentId ? String(newPay.parentId).trim() : (currentUser?.id ? String(currentUser.id).trim() : '');
    const payment: PaymentRecord = {
      ...newPay,
      parentId: resolvedParentId,
      id: `pay-${nowTs}-${randSuffix}`,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
      createdAt: nowTs,
      updatedAt: nowTs,
    } as any;

    const deletedMap = getPersistedDeletedIds();
    const mergePaymentsById = (lists: PaymentRecord[][]): PaymentRecord[] => {
      const byId = new Map<string, PaymentRecord>();
      for (const list of lists) {
        if (!Array.isArray(list)) continue;
        for (const item of list) {
          if (!item || typeof item !== 'object') continue;
          const pid = String(item.id || '').trim();
          if (!pid) continue;
          if (isAutoGeneratedIntakePayment(item) || isLegacyMockRecord(item) || isRecordDeletedByMap(item, deletedMap)) {
            continue;
          }
          const prev = byId.get(pid);
          if (!prev) {
            byId.set(pid, item);
          } else {
            const prevTs = Number((prev as any).updatedAt || (prev as any).createdAt || 0);
            const nextTs = Number((item as any).updatedAt || (item as any).createdAt || 0);
            byId.set(pid, nextTs >= prevTs ? { ...prev, ...item } : { ...item, ...prev });
          }
        }
      }
      return Array.from(byId.values()).sort((a: any, b: any) => {
        const aTs = Math.max(Number(a?.createdAt || 0), Number(a?.updatedAt || 0), Date.parse(a?.date || '') || 0);
        const bTs = Math.max(Number(b?.createdAt || 0), Number(b?.updatedAt || 0), Date.parse(b?.date || '') || 0);
        return bTs - aTs;
      });
    };

    let storedPayments: PaymentRecord[] = [];
    try {
      const rawStored = safeStorage.getItem('ador_payments');
      if (rawStored) {
        const parsed = JSON.parse(rawStored);
        if (Array.isArray(parsed)) storedPayments = parsed;
      }
    } catch {}

    const nextPayments = mergePaymentsById([storedPayments, payments, [payment]]);

    await syncManager.commitStateMutationToServer({ payments: [payment] });

    setPayments((prev) => {
      const merged = mergePaymentsById([storedPayments, prev, nextPayments]);
      safeStorage.setItem('ador_payments', JSON.stringify(merged));
      syncManager.broadcast('ador_payments', merged, false);
      return merged;
    });

    try {
      const win = window as any;
      if (win.ADOR_WP_CONFIG && win.ADOR_WP_CONFIG.ajaxUrl) {
        const ajaxBase = String(win.ADOR_WP_CONFIG.ajaxUrl);
        const ajaxEndpoint = `${ajaxBase}${ajaxBase.includes('?') ? '&' : '?'}action=ador_save_payment&_t=${Date.now()}`;
        await fetch(ajaxEndpoint, {
          method: 'POST',
          cache: 'no-store',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Pragma: 'no-cache',
            Expires: '0',
          },
          body: JSON.stringify({ action: 'ador_save_payment', payment }),
        }).catch(() => null);
      }
    } catch {}

    await syncManager.pullUnifiedStateFromServer(true);
  };

  // 2. Parent accepts or disputes report (0ms Optimistic UI + Background Delta Sync with Rollback)
  const handleParentDecision = (reportId: string, decision: 'accepted' | 'declined', feedback: string) => {
    const prevReports = reports;
    const nowTs = Date.now();
    let updatedRep: any = null;
    const nextReports = prevReports.map(r => {
      if (r.id === reportId) {
        updatedRep = {
          ...r,
          parentDecision: decision,
          parentFeedback: feedback,
          parentRespondedDate: new Date().toISOString().split('T')[0],
          updatedAt: nowTs,
        } as any;
        return updatedRep;
      }
      return r;
    });
    setReports(nextReports);
    safeStorage.setItem('ador_reports', JSON.stringify(nextReports));
    syncManager.broadcast('ador_reports', nextReports, false);

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          reports: updatedRep ? [updatedRep] : nextReports,
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        setReports(prevReports);
        safeStorage.setItem('ador_reports', JSON.stringify(prevReports));
        syncManager.broadcast('ador_reports', prevReports, false);
        showToast('error', err?.message || 'Failed to save report decision to the database.', 'Database Save Failed');
      }
    })();
  };

  // 3. Tutor submits monthly performance report (full fields + PDF persisted atomically to WordPress & MySQL)
  const handleTutorSubmitReport = async (newReport: Omit<MonthlyReport, 'id' | 'status' | 'parentDecision' | 'submittedDate'>) => {
    const prevReports = reports;
    const nowTs = Date.now();
    const tutorId = newReport.tutorId || currentTutorProfile?.id || currentUser.id || 'AT001';
    const tutorName = newReport.tutorName || currentTutorProfile?.name || currentUser.name || 'Registered Tutor';
    const tutorEmail = String(
      newReport.tutorEmail || currentTutorProfile?.email || (currentUser.role === 'tutor' ? currentUser.email : '') || ''
    )
      .trim()
      .toLowerCase();
    const cleanParentEmail = String(newReport.parentEmail || '').trim().toLowerCase();

    let resolvedPdfUrl = newReport.reportPdfUrl;
    if (typeof resolvedPdfUrl === 'string' && resolvedPdfUrl.startsWith('vault://')) {
      const cachedPdf = getCachedVaultRecord(resolvedPdfUrl);
      if (cachedPdf?.dataUrl && !cachedPdf.dataUrl.startsWith('vault://')) {
        resolvedPdfUrl = cachedPdf.dataUrl;
      } else {
        const asyncPdf = await resolveVaultDataUrlAsync(resolvedPdfUrl).catch(() => null);
        if (asyncPdf && !asyncPdf.startsWith('vault://')) {
          resolvedPdfUrl = asyncPdf;
        }
      }
    }

    const report: MonthlyReport = {
      ...newReport,
      tutorId,
      tutorName,
      tutorEmail,
      parentEmail: cleanParentEmail,
      reportPdfUrl: resolvedPdfUrl,
      reportPdfFileName:
        newReport.reportPdfFileName ||
        `Monthly_Report_${(newReport.studentName || 'Student').replace(/\s+/g, '_')}.pdf`,
      reportPdfMimeType: newReport.reportPdfMimeType || 'application/pdf',
      id: 'rep-' + nowTs,
      status: 'pending_admin',
      parentDecision: 'pending',
      submittedDate: new Date().toISOString().split('T')[0],
      createdAt: nowTs,
      updatedAt: nowTs,
    } as any;

    const nextReports = [report, ...prevReports.filter((r) => r.id !== report.id)];
    setReports(nextReports);
    safeStorage.setItem('ador_reports', JSON.stringify(nextReports));
    syncManager.broadcast('ador_reports', nextReports, false);

    try {
      const serverRes = await syncManager.commitStateMutationToServer({ reports: [report] });
      const serverReports = Array.isArray(serverRes?.reports) ? serverRes.reports : null;
      if (serverReports && serverReports.length > 0) {
        const syncedMatch = serverReports.find((sr: any) => sr && sr.id === report.id);
        if (syncedMatch) {
          setReports((curr) => {
            const merged = curr.map((item) => (item.id === report.id ? { ...item, ...syncedMatch } : item));
            safeStorage.setItem('ador_reports', JSON.stringify(merged));
            syncManager.broadcast('ador_reports', merged, false);
            return merged;
          });
        }
      }
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save monthly report to the database.', 'Database Save Failed');
      throw err;
    }
    void syncManager.pullUnifiedStateFromServer(true);
  };

  // 4. Tutor submits registration/membership fee slip (transitions membership500Status from 'UNPAID' -> 'RECEIPT_SUBMITTED')
  const handleTutorSubmitMembershipFee = async (
    tutorId: string,
    method: string,
    reference: string,
    receiptUrl: string
  ): Promise<boolean> => {
    const nowTs = Date.now();
    const todayStr = new Date().toISOString().split('T')[0];
    const matchedTutor = tutors.find(t => t.id === tutorId) || null;
    const matchedReg =
      tutorRegistrations.find(
        r => r.id === tutorId || (matchedTutor?.email && r.email?.trim().toLowerCase() === matchedTutor.email.trim().toLowerCase())
      ) || null;
    const targetEmail = (
      matchedTutor?.email ||
      matchedReg?.email ||
      (currentUser.role === 'tutor' ? currentUser.email : '') ||
      ''
    )
      .trim()
      .toLowerCase();

    const matchesTutorEmailOrId = (rec: any) => {
      if (!rec) return false;
      const recEm = String(rec.email || '').trim().toLowerCase();
      if (targetEmail && recEm) return recEm === targetEmail;
      return rec.id === tutorId;
    };
    const existsInTutors = tutors.some(matchesTutorEmailOrId);
    let baseTutors = tutors;
    let mutatedTutorObj: any = null;
    if (!existsInTutors && (matchedReg || currentTutorProfile)) {
      const regAny = matchedReg as any;
      mutatedTutorObj = {
        ...currentTutorProfile,
        id: matchedReg?.id || tutorId,
        avatarUrl: currentTutorProfile?.avatarUrl || regAny?.profilePhotoUrl || regAny?.profilePictureUrl || '',
        profilePhotoUrl: currentTutorProfile?.profilePhotoUrl || regAny?.profilePhotoUrl || '',
        profilePictureUrl: currentTutorProfile?.profilePictureUrl || regAny?.profilePictureUrl || '',
        profileStatus: 'PROFILE_APPROVED',
        membership500Status: 'RECEIPT_SUBMITTED',
        accreditationStatus: 'approved',
        membershipStatus: 'pending_verification',
        membershipMethod: method,
        membershipReference: reference,
        membershipReceiptUrl: receiptUrl,
        membershipDate: todayStr,
        updatedAt: nowTs,
      } as any;
      baseTutors = [mutatedTutorObj, ...tutors];
    }
    const nextTutors = baseTutors.map(t => {
      if (matchesTutorEmailOrId(t)) {
        mutatedTutorObj = {
          ...t,
          profileStatus: 'PROFILE_APPROVED' as const,
          accreditationStatus: 'approved' as const,
          membership500Status: 'RECEIPT_SUBMITTED' as const,
          membershipStatus: 'pending_verification' as const,
          membershipMethod: method,
          membershipReference: reference,
          membershipReceiptUrl: receiptUrl,
          membershipDate: todayStr,
          updatedAt: nowTs,
        } as any;
        return mutatedTutorObj;
      }
      return t;
    });

    let mutatedRegObj: any = null;
    const nextTutorRegs = tutorRegistrations.map(r => {
      if (matchesTutorEmailOrId(r)) {
        mutatedRegObj = {
          ...r,
          status: 'approved' as const,
          profileStatus: 'PROFILE_APPROVED' as const,
          accreditationStatus: 'approved' as const,
          membership500Status: 'RECEIPT_SUBMITTED' as const,
          membershipStatus: 'pending_verification' as const,
          membershipMethod: method,
          membershipReference: reference,
          membershipReceiptUrl: receiptUrl,
          updatedAt: nowTs,
        } as any;
        return mutatedRegObj;
      }
      return r;
    });

    try {
      await syncManager.commitStateMutationToServer({
        ...(mutatedTutorObj ? { tutors: [mutatedTutorObj] } : {}),
        ...(mutatedRegObj ? { tutorRegistrations: [mutatedRegObj] } : {}),
      });
    } catch (err: any) {
      showToast(
        'error',
        err?.message || 'Failed to submit 500 ETB receipt to the database. Please try again.',
        'Database Save Failed'
      );
      return false;
    }

    setTutors(nextTutors);
    safeStorage.setItem('ador_tutors', JSON.stringify(nextTutors));
    syncManager.broadcast('ador_tutors', nextTutors, false);

    setTutorRegistrations(nextTutorRegs);
    safeStorage.setItem('ador_tutor_registrations', JSON.stringify(nextTutorRegs));
    syncManager.broadcast('ador_tutor_registrations', nextTutorRegs, false);

    if (
      currentUser.role === 'tutor' &&
      (currentUser.id === tutorId || (targetEmail && (currentUser.email || '').trim().toLowerCase() === targetEmail))
    ) {
      setCurrentUser(prev => ({
        ...prev,
        profileStatus: 'PROFILE_APPROVED',
        membership500Status: 'RECEIPT_SUBMITTED',
        isVerified: false,
      }));
    }

    syncManager.pullUnifiedStateFromServer(true);
    return true;
  };

  // 5. Tutor chooses service fee model & submits placement fee
  const handleTutorSubmitServiceFee = async (
    applicationId: string,
    serviceFeeChoice: '60_percent_first_month' | '23_percent_monthly',
    method: string,
    reference: string,
    receiptUrl: string,
    payoutPhone?: string,
    abyssiniaAccount?: string
  ) => {
    const prevApps = applications;
    const nowTs = Date.now();
    let updatedAppObj: any = null;
    const nextApps = prevApps.map(a => {
      if (a.id === applicationId) {
        let preservedSigned = (a as any).signedAgreement;
        if (!preservedSigned && typeof window !== 'undefined') {
          try {
            const rawSaved = localStorage.getItem(`ador_signed_agreement_${a.tutorId}_${a.id}`);
            if (rawSaved) preservedSigned = JSON.parse(rawSaved);
          } catch {}
        }
        updatedAppObj = {
          ...a,
          serviceFeeChoice,
          serviceFeeStatus: 'pending_verification',
          serviceFeeMethod: method,
          serviceFeeReference: reference,
          serviceFeeReceiptUrl: receiptUrl,
          payoutPhone: payoutPhone || a.payoutPhone,
          abyssiniaAccount: abyssiniaAccount || a.abyssiniaAccount,
          ...(preservedSigned ? { signedAgreement: preservedSigned } : {}),
          updatedAt: nowTs,
        };
        return updatedAppObj;
      }
      return a;
    });
    setApplications(nextApps);
    safeStorage.setItem('ador_applications', JSON.stringify(nextApps));
    syncManager.broadcast('ador_applications', nextApps, false);
    try {
      await syncManager.commitStateMutationToServer({
        applications: updatedAppObj ? [updatedAppObj] : nextApps,
      });
    } catch (err: any) {
      setApplications(prevApps);
      safeStorage.setItem('ador_applications', JSON.stringify(prevApps));
      syncManager.broadcast('ador_applications', prevApps, false);
      showToast('error', err?.message || 'Failed to save service fee submission to the database.', 'Database Save Failed');
      throw err;
    }
  };

  // 6. Admin approves or rejects parent payment (0ms Optimistic UI + Background Delta Sync with Rollback)
  const handleAdminVerifyPayment = (paymentId: string, status: 'approved' | 'rejected', notes?: string) => {
    const prevPayments = payments;
    const nowTs = Date.now();
    let updatedPay: any = null;
    const nextPayments = prevPayments.map(p => {
      if (p.id === paymentId) {
        updatedPay = { ...p, status, adminNotes: notes || p.adminNotes, updatedAt: nowTs } as any;
        return updatedPay;
      }
      return p;
    });
    setPayments(nextPayments);
    safeStorage.setItem('ador_payments', JSON.stringify(nextPayments));
    syncManager.broadcast('ador_payments', nextPayments, false);

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          payments: updatedPay ? [updatedPay] : nextPayments,
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        setPayments(prevPayments);
        safeStorage.setItem('ador_payments', JSON.stringify(prevPayments));
        syncManager.broadcast('ador_payments', prevPayments, false);
        showToast('error', err?.message || 'Failed to save payment verification status to the database.', 'Database Save Failed');
      }
    })();
  };

  // 7. Admin verifies tutor 500 ETB membership (0ms Optimistic UI + Background Delta Sync with Rollback)
  const handleAdminVerifyTutor = (tutorId: string, status: 'verified' | 'unpaid') => {
    const prevTutors = tutors;
    const prevTutorRegs = tutorRegistrations;
    const prevUser = currentUser;
    const nowTs = Date.now();
    const targetTutor = prevTutors.find(t => t.id === tutorId) || null;
    const targetReg =
      prevTutorRegs.find(
        r => r.id === tutorId || (targetTutor?.email && r.email?.trim().toLowerCase() === targetTutor.email.trim().toLowerCase())
      ) || null;
    const targetEmail = (targetTutor?.email || targetReg?.email || '').trim().toLowerCase();

    let updatedTutorObj: any = null;
    const nextTutors = prevTutors.map(t => {
      if (isSameEntityAccount(t, tutorId, targetEmail)) {
        updatedTutorObj = {
          ...t,
          profileStatus: 'PROFILE_APPROVED' as const,
          accreditationStatus: 'approved' as const,
          membership500Status: status === 'verified' ? ('VERIFIED' as const) : ('UNPAID' as const),
          membershipStatus: status,
          updatedAt: nowTs,
        } as any;
        return updatedTutorObj;
      }
      return t;
    });

    let updatedRegObj: any = null;
    const nextTutorRegs = prevTutorRegs.map(r => {
      if (isSameEntityAccount(r, tutorId, targetEmail)) {
        updatedRegObj = {
          ...r,
          status: 'approved' as const,
          profileStatus: 'PROFILE_APPROVED' as const,
          accreditationStatus: 'approved' as const,
          membership500Status: status === 'verified' ? ('VERIFIED' as const) : ('UNPAID' as const),
          membershipStatus: status,
          updatedAt: nowTs,
        } as any;
        return updatedRegObj;
      }
      return r;
    });

    updateStoredRegistrationStatus(tutorId, status === 'verified' ? 'verified' : 'approved', targetEmail);
    setTutors(nextTutors);
    safeStorage.setItem('ador_tutors', JSON.stringify(nextTutors));
    syncManager.broadcast('ador_tutors', nextTutors, false);

    setTutorRegistrations(nextTutorRegs);
    safeStorage.setItem('ador_tutor_registrations', JSON.stringify(nextTutorRegs));
    syncManager.broadcast('ador_tutor_registrations', nextTutorRegs, false);

    setCurrentUser(prev => {
      if (prev.role === 'admin') return prev;
      if (prev.id === tutorId || (targetEmail && (prev.email || '').trim().toLowerCase() === targetEmail)) {
        return {
          ...prev,
          profileStatus: 'PROFILE_APPROVED',
          membership500Status: status === 'verified' ? 'VERIFIED' : 'UNPAID',
          isVerified: status === 'verified',
        };
      }
      return prev;
    });

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          tutors: updatedTutorObj ? [updatedTutorObj] : nextTutors,
          tutorRegistrations: updatedRegObj ? [updatedRegObj] : nextTutorRegs,
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        updateStoredRegistrationStatus(tutorId, 'approved', targetEmail);
        setTutors(prevTutors);
        safeStorage.setItem('ador_tutors', JSON.stringify(prevTutors));
        syncManager.broadcast('ador_tutors', prevTutors, false);
        setTutorRegistrations(prevTutorRegs);
        safeStorage.setItem('ador_tutor_registrations', JSON.stringify(prevTutorRegs));
        syncManager.broadcast('ador_tutor_registrations', prevTutorRegs, false);
        setCurrentUser(prevUser);
        showToast(
          'error',
          err?.message || 'Failed to save 500 ETB membership verification to the database. Please try again.',
          'Database Save Failed'
        );
      }
    })();
  };

  // 7.5. Tutor updates own profile details, religion, Front/Back IDs, Language Cert, and Additional Certificates
  const handleTutorUpdateProfile = async (tutorId: string, payload: TutorProfileUpdatePayload): Promise<void> => {
    const nowTs = Date.now();
    const cleanEmail = (currentUser.email || '').trim().toLowerCase();
    const matchesTarget = (rec: any) =>
      isSameEntityAccount(rec, tutorId, cleanEmail);

    const resolvedEducation =
      payload.qualificationTier && payload.fieldOfStudy
        ? `${payload.qualificationTier} in ${payload.fieldOfStudy}`
        : payload.qualificationTier || undefined;

    const isTutorSelfEdit = currentUser.role === 'tutor';
    const LOCKED_ID_DOC_KEYS = new Set([
      'nationalIdUrl',
      'nationalIdBackUrl',
      'universityStudentIdUrl',
      'universityStudentIdBackUrl',
    ]);
    const sanitizedDocMetaUpdates = payload.documentMetaUpdates
      ? Object.fromEntries(
          Object.entries(payload.documentMetaUpdates).filter(
            ([k]) => !isTutorSelfEdit || !LOCKED_ID_DOC_KEYS.has(k)
          )
        )
      : undefined;

    const nextTutors = tutors.map((tu) => {
      if (!matchesTarget(tu)) return tu;
      const mergedDocMeta = sanitizedDocMetaUpdates
        ? { ...(tu.documentMeta || {}), ...sanitizedDocMetaUpdates }
        : tu.documentMeta;
      return {
        ...tu,
        name: isTutorSelfEdit ? tu.name : payload.fullName || tu.name,
        phone: isTutorSelfEdit ? tu.phone : payload.phone || tu.phone,
        education: resolvedEducation || tu.education,
        specialties: payload.specialties && payload.specialties.length > 0 ? payload.specialties : tu.specialties,
        subjects: payload.specialties && payload.specialties.length > 0 ? payload.specialties : tu.subjects,
        coverLetterText: payload.coverLetterText ?? tu.coverLetterText,
        bio: payload.coverLetterText ?? tu.bio,
        religion: payload.religion,
        customReligion: payload.customReligion,
        nationalIdUrl: isTutorSelfEdit ? tu.nationalIdUrl : payload.nationalIdUrl ?? tu.nationalIdUrl,
        nationalIdBackUrl: isTutorSelfEdit ? tu.nationalIdBackUrl : payload.nationalIdBackUrl ?? tu.nationalIdBackUrl,
        universityStudentIdUrl: isTutorSelfEdit
          ? tu.universityStudentIdUrl
          : payload.universityStudentIdUrl ?? tu.universityStudentIdUrl,
        universityStudentIdBackUrl: isTutorSelfEdit
          ? tu.universityStudentIdBackUrl
          : payload.universityStudentIdBackUrl ?? tu.universityStudentIdBackUrl,
        languageProficiencyCertUrl: payload.languageProficiencyCertUrl ?? tu.languageProficiencyCertUrl,
        languageProficiencyNote: payload.languageProficiencyNote,
        additionalCertificates: payload.additionalCertificates,
        documentMeta: mergedDocMeta,
        updatedAt: nowTs,
      };
    });

    const nextRegs = tutorRegistrations.map((r) => {
      if (!matchesTarget(r)) return r;
      const mergedDocMeta = sanitizedDocMetaUpdates
        ? { ...(r.documentMeta || {}), ...sanitizedDocMetaUpdates }
        : r.documentMeta;
      return {
        ...r,
        fullName: isTutorSelfEdit ? r.fullName : payload.fullName || r.fullName,
        phoneNumber: isTutorSelfEdit ? r.phoneNumber : payload.phone || r.phoneNumber,
        mobileNumber: isTutorSelfEdit
          ? payload.mobileNumber ?? r.mobileNumber
          : payload.mobileNumber ?? payload.phone ?? r.mobileNumber,
        city: payload.city || r.city,
        specificArea: payload.specificArea || r.specificArea,
        telegramUsername: payload.telegramUsername ?? r.telegramUsername,
        religion: payload.religion,
        customReligion: payload.customReligion,
        qualificationTier: (payload.qualificationTier as TutorRegistration21['qualificationTier']) || r.qualificationTier,
        fieldOfStudy: payload.fieldOfStudy || r.fieldOfStudy,
        coverLetterText: payload.coverLetterText ?? r.coverLetterText,
        nationalIdUrl: isTutorSelfEdit ? r.nationalIdUrl : payload.nationalIdUrl ?? r.nationalIdUrl,
        nationalIdBackUrl: isTutorSelfEdit ? r.nationalIdBackUrl : payload.nationalIdBackUrl ?? r.nationalIdBackUrl,
        universityStudentIdUrl: isTutorSelfEdit
          ? r.universityStudentIdUrl
          : payload.universityStudentIdUrl ?? r.universityStudentIdUrl,
        universityStudentIdBackUrl: isTutorSelfEdit
          ? r.universityStudentIdBackUrl
          : payload.universityStudentIdBackUrl ?? r.universityStudentIdBackUrl,
        languageProficiencyCertUrl: payload.languageProficiencyCertUrl ?? r.languageProficiencyCertUrl,
        languageProficiencyNote: payload.languageProficiencyNote,
        additionalCertificates: payload.additionalCertificates,
        documentMeta: mergedDocMeta,
        updatedAt: nowTs,
      };
    });

    const mutatedTutors = nextTutors.filter(matchesTarget);
    const mutatedRegs = nextRegs.filter(matchesTarget);

    setTutors(nextTutors);
    safeStorage.setItem('ador_tutors', JSON.stringify(nextTutors));
    syncManager.broadcast('ador_tutors', nextTutors, false);

    setTutorRegistrations(nextRegs);
    safeStorage.setItem('ador_tutor_registrations', JSON.stringify(nextRegs));
    syncManager.broadcast('ador_tutor_registrations', nextRegs, false);

    await syncManager
      .commitStateMutationToServer({
        ...(mutatedTutors.length > 0 ? { tutors: mutatedTutors } : {}),
        ...(mutatedRegs.length > 0 ? { tutorRegistrations: mutatedRegs } : {}),
      })
      .catch(() => {});
  };

  // 8. Admin approves or rejects tutor service fee payment & signed contract (0ms Optimistic UI + Background Delta Sync with Rollback)
  const handleAdminUpdateServiceFee = (applicationId: string, status: 'approved' | 'rejected') => {
    const prevApps = applications;
    const prevJobs = jobs;
    const nowTs = Date.now();
    const reviewedAtIso = new Date(nowTs).toISOString();
    const targetApp = prevApps.find(a => a.id === applicationId);
    let updatedAppObj: any = null;
    let updatedSignedContractObj: any = null;
    const nextApps = prevApps.map(a => {
      if (a.id === applicationId) {
        const existingSigned = (a as any).signedAgreement;
        const nextSigned = existingSigned
          ? {
              ...existingSigned,
              id: existingSigned.id || `contract-${a.tutorId}-${a.id}`,
              applicationId: existingSigned.applicationId || a.id,
              contractStatus: status,
              reviewedAt: reviewedAtIso,
              reviewedBy: currentUser.name || currentUser.email || 'Ador Admin',
              updatedAt: nowTs,
            }
          : undefined;
        if (nextSigned) {
          updatedSignedContractObj = {
            ...nextSigned,
            tutorId: a.tutorId,
            tutorName: a.tutorName,
            jobTitle: a.jobTitle,
          };
        }
        updatedAppObj = {
          ...a,
          serviceFeeStatus: status,
          status: status === 'approved' ? 'approved' : a.status,
          ...(nextSigned ? { signedAgreement: nextSigned } : {}),
          updatedAt: nowTs,
        } as any;
        return updatedAppObj;
      }
      return a;
    });
    let updatedJobObj: any = null;
    const nextJobs =
      status === 'approved' && targetApp
        ? prevJobs.map(j => {
            const isMatch =
              String(j.id) === String(targetApp.jobId) ||
              Boolean(j.title && targetApp.jobTitle && j.title.toLowerCase().trim() === targetApp.jobTitle.toLowerCase().trim());
            if (isMatch) {
              const nextFilled = (j.filledCount || 0) + 1;
              updatedJobObj = {
                ...j,
                filledCount: nextFilled,
                updatedAt: nowTs,
              } as any;
              return updatedJobObj;
            }
            return j;
          })
        : prevJobs;

    setApplications(nextApps);
    safeStorage.setItem('ador_applications', JSON.stringify(nextApps));
    syncManager.broadcast('ador_applications', nextApps, false);
    if (status === 'approved' && targetApp) {
      setJobs(nextJobs);
      safeStorage.setItem('ador_jobs', JSON.stringify(nextJobs));
      syncManager.broadcast('ador_jobs', nextJobs, false);
    }

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          applications: updatedAppObj ? [updatedAppObj] : nextApps,
          ...(updatedSignedContractObj ? { signedContracts: [updatedSignedContractObj] } : {}),
          ...(updatedJobObj ? { jobs: [updatedJobObj] } : {}),
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        setApplications(prevApps);
        safeStorage.setItem('ador_applications', JSON.stringify(prevApps));
        syncManager.broadcast('ador_applications', prevApps, false);
        if (status === 'approved' && targetApp) {
          setJobs(prevJobs);
          safeStorage.setItem('ador_jobs', JSON.stringify(prevJobs));
          syncManager.broadcast('ador_jobs', prevJobs, false);
        }
        showToast('error', err?.message || 'Failed to save service fee update to the database.', 'Database Save Failed');
      }
    })();
  };

  // 9. Admin releases monthly report (with submitted PDF file & written feedback) to selected parent
  const handleAdminApproveReport = (
    reportId: string,
    targetParentInfo?: { targetParentId: string; targetParentName: string; parentEmail?: string; adminNotes?: string }
  ) => {
    const prevReports = reports;
    const nowTs = Date.now();
    const approvedDate = new Date().toISOString().split('T')[0];
    const cleanTargetParentId = String(targetParentInfo?.targetParentId || '').trim();
    const cleanTargetParentName = String(targetParentInfo?.targetParentName || '').trim();
    const cleanTargetParentEmail = String(targetParentInfo?.parentEmail || '').trim().toLowerCase();

    let updatedRepObj: any = null;
    const nextReports = prevReports.map(r => {
      if (r.id === reportId) {
        let resolvedPdfUrl = r.reportPdfUrl;
        if (typeof resolvedPdfUrl === 'string' && resolvedPdfUrl.startsWith('vault://')) {
          const cachedPdf = getCachedVaultRecord(resolvedPdfUrl);
          if (cachedPdf?.dataUrl && !cachedPdf.dataUrl.startsWith('vault://')) {
            resolvedPdfUrl = cachedPdf.dataUrl;
          }
        }
        const finalParentId = cleanTargetParentId || (r as any).targetParentId || (r as any).parentId || '';
        const finalParentName = cleanTargetParentName || (r as any).targetParentName || (r as any).parentName || '';
        const finalParentEmail = cleanTargetParentEmail || String(r.parentEmail || (r as any).targetParentEmail || '').trim().toLowerCase();
        updatedRepObj = {
          ...r,
          status: 'approved_for_parent',
          adminApprovedDate: approvedDate,
          dispatchedAt: nowTs,
          ...(finalParentId ? { targetParentId: finalParentId, parentId: finalParentId } : {}),
          ...(finalParentName ? { targetParentName: finalParentName, parentName: finalParentName } : {}),
          ...(finalParentEmail ? { parentEmail: finalParentEmail, targetParentEmail: finalParentEmail } : {}),
          ...(targetParentInfo?.adminNotes !== undefined && targetParentInfo.adminNotes.trim()
            ? { adminNotes: targetParentInfo.adminNotes.trim() }
            : {}),
          reportPdfUrl: resolvedPdfUrl,
          reportPdfFileName: r.reportPdfFileName || `Monthly_Report_${(r.studentName || 'Student').replace(/\s+/g, '_')}.pdf`,
          reportPdfFileSizeMb: r.reportPdfFileSizeMb,
          reportPdfMimeType: r.reportPdfMimeType || 'application/pdf',
          updatedAt: nowTs,
        } as any;
        return updatedRepObj;
      }
      return r;
    });

    // 0ms optimistic update + instant cross-tab broadcast (BroadcastChannel + localStorage storage event)
    setReports(nextReports);
    safeStorage.setItem('ador_reports', JSON.stringify(nextReports));
    syncManager.broadcast('ador_reports', nextReports, false);

    void (async () => {
      try {
        let reportToCommit = updatedRepObj;
        if (
          reportToCommit &&
          typeof reportToCommit.reportPdfUrl === 'string' &&
          reportToCommit.reportPdfUrl.startsWith('vault://')
        ) {
          const asyncPdfUrl = await resolveVaultDataUrlAsync(reportToCommit.reportPdfUrl).catch(() => null);
          if (asyncPdfUrl && !asyncPdfUrl.startsWith('vault://')) {
            reportToCommit = { ...reportToCommit, reportPdfUrl: asyncPdfUrl };
          }
        }
        const serverRes = await syncManager.commitStateMutationToServer({
          reports: reportToCommit ? [reportToCommit] : nextReports,
          dispatchReportToParent: true,
        });
        const serverReports = Array.isArray(serverRes?.reports) ? serverRes.reports : null;
        if (serverReports && serverReports.length > 0) {
          const syncedMatch = serverReports.find((sr: any) => sr && sr.id === reportId);
          if (syncedMatch) {
            setReports((curr) => {
              const merged = curr.map((item) =>
                item.id === reportId ? { ...item, ...syncedMatch } : item
              );
              safeStorage.setItem('ador_reports', JSON.stringify(merged));
              syncManager.broadcast('ador_reports', merged, false);
              return merged;
            });
          }
        }
      } catch (err: any) {
        setReports(prevReports);
        safeStorage.setItem('ador_reports', JSON.stringify(prevReports));
        syncManager.broadcast('ador_reports', prevReports, false);
        showToast('error', err?.message || 'Failed to save report approval to the database.', 'Database Save Failed');
      }
    })();
  };

  // 9b. Admin declines monthly report (0ms Optimistic UI + Background Delta Sync with Rollback)
  const handleAdminDeclineReport = (reportId: string, feedback?: string) => {
    const prevReports = reports;
    const nowTs = Date.now();
    let updatedRepObj: any = null;
    const nextReports = prevReports.map(r => {
      if (r.id === reportId) {
        updatedRepObj = {
          ...r,
          status: 'rejected' as any,
          adminNotes: feedback || 'Declined by Administrator. Please review hours and feedback.',
          updatedAt: nowTs,
        } as any;
        return updatedRepObj;
      }
      return r;
    });
    setReports(nextReports);
    safeStorage.setItem('ador_reports', JSON.stringify(nextReports));
    syncManager.broadcast('ador_reports', nextReports, false);

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          reports: updatedRepObj ? [updatedRepObj] : nextReports,
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        setReports(prevReports);
        safeStorage.setItem('ador_reports', JSON.stringify(prevReports));
        syncManager.broadcast('ador_reports', prevReports, false);
        showToast('error', err?.message || 'Failed to save report decline to the database.', 'Database Save Failed');
      }
    })();
  };

  // 10. Admin accepts or declines tutor application for job (0ms Optimistic UI + Background Delta Sync with Rollback)
  const handleAdminUpdateApplication = (applicationId: string, status: 'approved' | 'declined') => {
    const prevApps = applications;
    const prevJobs = jobs;
    const nowTs = Date.now();
    const targetApp = prevApps.find(a => a.id === applicationId);
    let updatedAppObj: any = null;
    const nextApps = prevApps.map(a => {
      if (a.id === applicationId) {
        updatedAppObj = { ...a, status, updatedAt: nowTs } as any;
        return updatedAppObj;
      }
      return a;
    });
    let updatedJobObj: any = null;
    const nextJobs =
      status === 'approved' && targetApp
        ? prevJobs.map(j => {
            const isMatch =
              String(j.id) === String(targetApp.jobId) ||
              Boolean(j.title && targetApp.jobTitle && j.title.toLowerCase().trim() === targetApp.jobTitle.toLowerCase().trim());
            if (isMatch) {
              const nextFilled = (j.filledCount || 0) + 1;
              updatedJobObj = {
                ...j,
                filledCount: nextFilled,
                updatedAt: nowTs,
              } as any;
              return updatedJobObj;
            }
            return j;
          })
        : prevJobs;

    setApplications(nextApps);
    safeStorage.setItem('ador_applications', JSON.stringify(nextApps));
    syncManager.broadcast('ador_applications', nextApps, false);
    if (status === 'approved' && targetApp) {
      setJobs(nextJobs);
      safeStorage.setItem('ador_jobs', JSON.stringify(nextJobs));
      syncManager.broadcast('ador_jobs', nextJobs, false);
    }

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          applications: updatedAppObj ? [updatedAppObj] : nextApps,
          ...(updatedJobObj ? { jobs: [updatedJobObj] } : {}),
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        setApplications(prevApps);
        safeStorage.setItem('ador_applications', JSON.stringify(prevApps));
        syncManager.broadcast('ador_applications', prevApps, false);
        if (status === 'approved' && targetApp) {
          setJobs(prevJobs);
          safeStorage.setItem('ador_jobs', JSON.stringify(prevJobs));
          syncManager.broadcast('ador_jobs', prevJobs, false);
        }
        showToast('error', err?.message || 'Failed to save job application status to the database.', 'Database Save Failed');
      }
    })();
  };

  // Manual Vacancy Toggle (Published / Assigned) — 0ms Optimistic UI
  const handleToggleJobClosed = (jobId: string) => {
    const prevJobs = jobs;
    const nowTs = Date.now();
    let updatedJobObj: any = null;
    const nextJobs = prevJobs.map(j => {
      if (j.id === jobId) {
        const isCurrentlyOpen = isLiveOpenJobStatus(j.status, j.isClosed);
        updatedJobObj = {
          ...j,
          isClosed: isCurrentlyOpen,
          status: isCurrentlyOpen ? ('assigned' as const) : ('published' as const),
          updatedAt: nowTs,
        } as any;
        return updatedJobObj;
      }
      return j;
    });
    setJobs(nextJobs);
    safeStorage.setItem('ador_jobs', JSON.stringify(nextJobs));
    syncManager.broadcast('ador_jobs', nextJobs, false);
    window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: nextJobs }));
    showToast('info', 'Job vacancy visibility updated.', 'Vacancy Status');

    void (async () => {
      try {
        await syncManager.commitStateMutationToServer({
          jobs: updatedJobObj ? [updatedJobObj] : nextJobs,
          fastStatusUpdate: true,
        });
      } catch (err: any) {
        setJobs(prevJobs);
        safeStorage.setItem('ador_jobs', JSON.stringify(prevJobs));
        syncManager.broadcast('ador_jobs', prevJobs, false);
        window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: prevJobs }));
        showToast('error', err?.message || 'Failed to update job vacancy status in the database.', 'Database Save Failed');
      }
    })();
  };

  // 10b. Admin deletes tutor placement / job application / service fee record (0ms Optimistic UI + Background MySQL DELETE)
  const handleDeleteServiceFeeOrApplication = (applicationId: string) => {
    const prevApps = applications;
    syncManager.markDeletedIds([applicationId], Date.now());
    purgeDeletedRecordFromStorage(applicationId);
    const nextApps = applications.filter(a => a.id !== applicationId);
    setApplications(nextApps);
    safeStorage.setItem('ador_applications', JSON.stringify(nextApps));
    syncManager.broadcast('ador_applications', nextApps, false);
    showToast('success', 'Deleted permanently', 'Deleted Permanently');

    void (async () => {
      try {
        await syncManager.deleteItemOnServer('applications', applicationId);
        window.dispatchEvent(new Event('ador_storage_updated'));
      } catch (err: any) {
        syncManager.unmarkDeletedIds([applicationId]);
        setApplications(prevApps);
        safeStorage.setItem('ador_applications', JSON.stringify(prevApps));
        syncManager.broadcast('ador_applications', prevApps, false);
        showToast('error', err?.message || 'Failed to delete application from the database.', 'Database Delete Failed');
      }
    })();
  };

  // 10c. Admin deletes monthly academic report (0ms Optimistic UI + Background MySQL DELETE)
  const handleDeleteReport = (reportId: string) => {
    const prevReports = reports;
    syncManager.markDeletedIds([reportId], Date.now());
    purgeDeletedRecordFromStorage(reportId);
    const nextReports = reports.filter(r => r.id !== reportId);
    setReports(nextReports);
    safeStorage.setItem('ador_reports', JSON.stringify(nextReports));
    syncManager.broadcast('ador_reports', nextReports, false);
    showToast('success', 'Deleted permanently', 'Deleted Permanently');

    void (async () => {
      try {
        await syncManager.deleteItemOnServer('reports', reportId);
        window.dispatchEvent(new Event('ador_storage_updated'));
      } catch (err: any) {
        syncManager.unmarkDeletedIds([reportId]);
        setReports(prevReports);
        safeStorage.setItem('ador_reports', JSON.stringify(prevReports));
        syncManager.broadcast('ador_reports', prevReports, false);
        showToast('error', err?.message || 'Failed to delete report from the database.', 'Database Delete Failed');
      }
    })();
  };

  // 10d. Admin deletes tutor payout record (0ms Optimistic UI + Background MySQL DELETE)
  const handleDeletePayout = (payoutId: string) => {
    const prevPayouts = payouts;
    syncManager.markDeletedIds([payoutId], Date.now());
    purgeDeletedRecordFromStorage(payoutId);
    const nextPayouts = payouts.filter(p => p.id !== payoutId);
    setPayouts(nextPayouts);
    safeStorage.setItem('ador_tutor_payouts', JSON.stringify(nextPayouts));
    syncManager.broadcast('ador_tutor_payouts', nextPayouts, false);
    showToast('success', 'Deleted permanently', 'Deleted Permanently');

    void (async () => {
      try {
        await syncManager.deleteItemOnServer('payouts', payoutId);
        window.dispatchEvent(new Event('ador_storage_updated'));
      } catch (err: any) {
        syncManager.unmarkDeletedIds([payoutId]);
        setPayouts(prevPayouts);
        safeStorage.setItem('ador_tutor_payouts', JSON.stringify(prevPayouts));
        syncManager.broadcast('ador_tutor_payouts', prevPayouts, false);
        showToast('error', err?.message || 'Failed to delete payout record from the database.', 'Database Delete Failed');
      }
    })();
  };

  // 11. Admin publishes new tutoring job opening (0ms Optimistic UI + Background Delta Sync + Cache Purge)
  const handleAddNewJob = (newJob: Omit<TutoringJob, 'id' | 'postedDate' | 'status'>) => {
    if (!newJob || typeof newJob !== 'object') return;
    const prevJobs = Array.isArray(jobs) ? jobs : [];
    const nowTs = Date.now();
    const deletedMap = getPersistedDeletedIds();
    const activeJobs = prevJobs.filter(j => j && !isRecordDeletedByMap(j, deletedMap));
    const uniqueId = getNextJobId(activeJobs);
    syncManager.unmarkDeletedIds([uniqueId]);
    const safeCapacity = Math.max(1, Number(newJob.tutorsNeeded ?? newJob.capacity ?? 1) || 1);
    const safeMonthly = Number.isFinite(Number(newJob.monthlyEstimate)) ? Math.max(0, Number(newJob.monthlyEstimate)) : 0;
    const job: TutoringJob = {
      ...newJob,
      title: String(newJob.title ?? '').trim(),
      grade: String(newJob.grade ?? '').trim(),
      subject: String(newJob.subject ?? '').trim(),
      curriculum: String(newJob.curriculum ?? '').trim(),
      deliveryMode: String(newJob.deliveryMode ?? '').trim(),
      location: String(newJob.location ?? '').trim(),
      rate: String(newJob.rate ?? '').trim(),
      paymentModel: String(newJob.paymentModel ?? '').trim(),
      monthlyEstimate: safeMonthly,
      schedule: String(newJob.schedule ?? '').trim(),
      genderPreference: String(newJob.genderPreference ?? '').trim(),
      experience: String(newJob.experience ?? '').trim(),
      statusBadge: String(newJob.statusBadge ?? '').trim(),
      requirements: String(newJob.requirements ?? '').trim(),
      deadline: String(newJob.deadline ?? '').trim(),
      description: String(newJob.description ?? '').trim(),
      capacity: safeCapacity,
      tutorsNeeded: safeCapacity,
      filledCount: Number.isFinite(Number(newJob.filledCount)) ? Math.max(0, Number(newJob.filledCount)) : 0,
      id: uniqueId,
      status: 'published',
      isClosed: false,
      postedDate: new Date().toISOString().split('T')[0],
      createdAt: nowTs,
      updatedAt: nowTs,
      isNewRegistration: true,
    } as any;
    const deduplicated = activeJobs.filter(
      j => j.id !== job.id && !(j.title === job.title && j.location === job.location && j.postedDate === job.postedDate)
    );
    const nextJobs = [job, ...deduplicated];
    setJobs(nextJobs);
    safeStorage.setItem('ador_jobs', JSON.stringify(nextJobs));
    try { localStorage.setItem('ador_jobs', JSON.stringify(nextJobs)); } catch {}
    syncManager.broadcast('ador_jobs', nextJobs, false);
    window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: nextJobs }));
    showToast('success', `Tutoring opening "${job.title || uniqueId}" (${uniqueId}) published to live board!`);

    void (async () => {
      try {
        const resp: any = await syncManager.commitStateMutationToServer({
          jobs: [job],
          unmarkDeletedIds: [uniqueId],
          fastStatusUpdate: true,
        });
        if (Array.isArray(resp?.jobs) && resp.jobs.length > 0) {
          const cleanServerJobs = resp.jobs.filter((j: any) => j && j.id && !isRecordDeletedByMap(j, getPersistedDeletedIds()));
          if (cleanServerJobs.length > 0) {
            setJobs(cleanServerJobs);
            safeStorage.setItem('ador_jobs', JSON.stringify(cleanServerJobs));
            try { localStorage.setItem('ador_jobs', JSON.stringify(cleanServerJobs)); } catch {}
            syncManager.broadcast('ador_jobs', cleanServerJobs, false);
            window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: cleanServerJobs }));
          }
        }
      } catch (err: any) {
        setJobs(prevJobs);
        safeStorage.setItem('ador_jobs', JSON.stringify(prevJobs));
        try { localStorage.setItem('ador_jobs', JSON.stringify(prevJobs)); } catch {}
        syncManager.broadcast('ador_jobs', prevJobs, false);
        window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: prevJobs }));
        showToast('error', err?.message || 'Failed to publish new job opening to the database.', 'Database Save Failed');
      }
    })();
  };

  // 11b. Admin / Academic Sub-Admin Updates Posted Job (0ms Optimistic UI + Background Delta Sync + Cache Purge)
  const handleUpdateJob = (updatedJob: TutoringJob) => {
    if (!updatedJob || typeof updatedJob !== 'object' || !updatedJob.id) return;
    const prevJobs = Array.isArray(jobs) ? jobs : [];
    const stamped = {
      ...updatedJob,
      title: String(updatedJob.title ?? '').trim(),
      isClosed: !isLiveOpenJobStatus(updatedJob.status, updatedJob.isClosed),
      updatedAt: Date.now(),
    } as TutoringJob;
    const nextJobs = prevJobs.map(j => (j && j.id === stamped.id ? stamped : j));
    setJobs(nextJobs);
    safeStorage.setItem('ador_jobs', JSON.stringify(nextJobs));
    try { localStorage.setItem('ador_jobs', JSON.stringify(nextJobs)); } catch {}
    syncManager.broadcast('ador_jobs', nextJobs, false);
    window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: nextJobs }));
    showToast('success', `Job posting "${stamped.title || stamped.id}" updated successfully!`, 'Job Updated');

    void (async () => {
      try {
        const resp: any = await syncManager.commitStateMutationToServer({
          jobs: [stamped],
          fastStatusUpdate: true,
        });
        if (Array.isArray(resp?.jobs) && resp.jobs.length > 0) {
          const cleanServerJobs = resp.jobs.filter((j: any) => j && j.id && !isRecordDeletedByMap(j, getPersistedDeletedIds()));
          if (cleanServerJobs.length > 0) {
            setJobs(cleanServerJobs);
            safeStorage.setItem('ador_jobs', JSON.stringify(cleanServerJobs));
            try { localStorage.setItem('ador_jobs', JSON.stringify(cleanServerJobs)); } catch {}
            syncManager.broadcast('ador_jobs', cleanServerJobs, false);
            window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: cleanServerJobs }));
          }
        }
      } catch (err: any) {
        setJobs(prevJobs);
        safeStorage.setItem('ador_jobs', JSON.stringify(prevJobs));
        try { localStorage.setItem('ador_jobs', JSON.stringify(prevJobs)); } catch {}
        syncManager.broadcast('ador_jobs', prevJobs, false);
        window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: prevJobs }));
        showToast('error', err?.message || 'Failed to save job update to the database.', 'Database Save Failed');
      }
    })();
  };

  // 11c. Admin / Academic Sub-Admin Deletes Posted Job (0ms Optimistic UI + Background MySQL DELETE)
  const handleDeleteJob = (jobId: string) => {
    const prevJobs = jobs;
    const prevApps = applications;
    const relatedAppIds = applications
      .filter((a) => String(a.jobId || '').trim().toUpperCase() === String(jobId || '').trim().toUpperCase())
      .map((a) => a.id);
    const allDeletedIds = [jobId, ...relatedAppIds];

    syncManager.markDeletedIds(allDeletedIds, Date.now());
    purgeDeletedRecordFromStorage(jobId, relatedAppIds);
    const nextJobs = jobs.filter(j => j.id !== jobId);
    const nextApps = applications.filter(
      a => String(a.jobId || '').trim().toUpperCase() !== String(jobId || '').trim().toUpperCase()
    );
    setJobs(nextJobs);
    safeStorage.setItem('ador_jobs', JSON.stringify(nextJobs));
    syncManager.broadcast('ador_jobs', nextJobs, false);
    if (nextApps.length !== prevApps.length) {
      setApplications(nextApps);
      safeStorage.setItem('ador_applications', JSON.stringify(nextApps));
      syncManager.broadcast('ador_applications', nextApps, false);
    }
    window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: nextJobs }));
    showToast('success', 'Deleted permanently', 'Deleted Permanently');

    void (async () => {
      try {
        await syncManager.deleteItemOnServer('jobs', jobId, { relatedIds: relatedAppIds });
        window.dispatchEvent(new Event('ador_storage_updated'));
      } catch (err: any) {
        syncManager.unmarkDeletedIds(allDeletedIds);
        setJobs(prevJobs);
        safeStorage.setItem('ador_jobs', JSON.stringify(prevJobs));
        syncManager.broadcast('ador_jobs', prevJobs, false);
        if (nextApps.length !== prevApps.length) {
          setApplications(prevApps);
          safeStorage.setItem('ador_applications', JSON.stringify(prevApps));
          syncManager.broadcast('ador_applications', prevApps, false);
        }
        window.dispatchEvent(new CustomEvent('ador_jobs_updated', { detail: prevJobs }));
        showToast('error', err?.message || 'Failed to delete job from the database.', 'Database Delete Failed');
      }
    })();
  };

  // 12. Public or tutor applies for job
  const handlePublicJobApply = async (applicationData: {
    jobId: string;
    jobTitle: string;
    tutorName: string;
    tutorEmail: string;
    tutorPhone: string;
    coverNote: string;
  }) => {
    const prevApps = applications;
    const nowTs = Date.now();
    const cleanEmail = String(applicationData.tutorEmail || '').trim().toLowerCase();
    const matchedTutorRec = cleanEmail
      ? [...tutors, ...tutorRegistrations].find(
          (t) => t && String(t.email || '').trim().toLowerCase() === cleanEmail
        )
      : undefined;
    const resolvedTutorId =
      currentUser.role === 'tutor'
        ? normalizeSequentialId(currentUser.id, 'AT') ||
          buildEmailBoundTutorId(currentUser.email || cleanEmail, [...tutors, ...tutorRegistrations])
        : normalizeSequentialId(matchedTutorRec?.id, 'AT') || 'applicant-' + nowTs;
    const resolvedJobId = normalizeSequentialId(applicationData.jobId, 'JOB') || String(applicationData.jobId || '').trim();
    const app: JobApplication = {
      id: 'app-' + nowTs,
      ...applicationData,
      jobId: resolvedJobId,
      tutorEmail: cleanEmail || applicationData.tutorEmail,
      tutorId: resolvedTutorId,
      status: 'pending',
      serviceFeeStatus: 'unpaid',
      appliedDate: new Date().toISOString().split('T')[0],
      createdAt: nowTs,
      updatedAt: nowTs,
    } as any;
    const nextApps = [app, ...prevApps.filter(a => a.id !== app.id)];
    setApplications(nextApps);
    safeStorage.setItem('ador_applications', JSON.stringify(nextApps));
    syncManager.broadcast('ador_applications', nextApps, false);
    setSelectedJobForApply(null);

    try {
      const serverResp = await syncManager.commitStateMutationToServer({ applications: [app] });
      if (Array.isArray(serverResp?.applications) && serverResp.applications.length > 0) {
        const merged = normalizeApplicationsList(
          serverResp.applications.some((sa: any) => sa && sa.id === app.id)
            ? serverResp.applications
            : [app, ...serverResp.applications]
        );
        setApplications(merged);
        safeStorage.setItem('ador_applications', JSON.stringify(merged));
        syncManager.broadcast('ador_applications', merged, false);
      }
      showToast('success', 'Your tutoring application was sent! Our dispatch team will review your qualifications.');
      return { ok: true, toasted: true, application: app };
    } catch (err: any) {
      setApplications(prevApps);
      safeStorage.setItem('ador_applications', JSON.stringify(prevApps));
      syncManager.broadcast('ador_applications', prevApps, false);
      showToast('error', err?.message || 'Failed to submit application to the database.', 'Database Save Failed');
      throw err;
    }
  };

  // 13. Tutor applies directly from Tutor Workspace (1-Click or custom note)
  const handleTutorApplyJob = async (jobId: string, coverNote?: string, fallbackJob?: TutoringJob) => {
    const rawTargetId = String(jobId || fallbackJob?.id || '').trim();
    const normJobId = normalizeSequentialId(rawTargetId, 'JOB') || rawTargetId;

    let storedJobs: TutoringJob[] = [];
    try {
      const rawStored = safeStorage.getItem('ador_jobs');
      if (rawStored) {
        const parsed = JSON.parse(rawStored);
        if (Array.isArray(parsed)) storedJobs = parsed;
      }
    } catch {}

    const candidateJobs: TutoringJob[] = [
      ...(fallbackJob ? [fallbackJob] : []),
      ...uniqueJobs,
      ...jobs,
      ...storedJobs,
    ];

    const targetJob = candidateJobs.find((j) => {
      if (!j || typeof j !== 'object') return false;
      const jRaw = String(j.id || '').trim().toUpperCase();
      if (jRaw && rawTargetId && jRaw === rawTargetId.toUpperCase()) return true;
      const jNorm = normalizeSequentialId(j.id, 'JOB');
      if (jNorm && normJobId && jNorm.toUpperCase() === normJobId.toUpperCase()) return true;
      if (fallbackJob?.title && j.title && j.title.trim().toLowerCase() === fallbackJob.title.trim().toLowerCase()) {
        return true;
      }
      return false;
    }) || fallbackJob;

    if (!targetJob) {
      const errMsg = 'Could not locate the selected tutoring job opening. Please refresh and try again.';
      showToast('error', errMsg, 'Job Not Found');
      throw new Error(errMsg);
    }

    const canonicalJobId = normalizeSequentialId(targetJob.id, 'JOB') || String(targetJob.id || normJobId).trim();
    const canonicalTutorId = normalizeSequentialId(currentTutorProfile.id, 'AT') || currentTutorProfile.id;
    const myEmailLower = String(currentTutorProfile.email || '').trim().toLowerCase();
    const targetTitleLower = String(targetJob.title || '').trim().toLowerCase();

    const existing = applications.find((a) => {
      const appJobRaw = String(a.jobId || '').trim().toUpperCase();
      const appJobNorm = (normalizeSequentialId(a.jobId, 'JOB') || appJobRaw).toUpperCase();
      const jobMatches =
        (canonicalJobId && appJobNorm === canonicalJobId.toUpperCase()) ||
        (rawTargetId && appJobRaw === rawTargetId.toUpperCase()) ||
        (targetTitleLower && String(a.jobTitle || '').trim().toLowerCase() === targetTitleLower);
      if (!jobMatches) return false;
      const appTutorNorm = normalizeSequentialId(a.tutorId, 'AT') || String(a.tutorId || '').trim();
      const appEmailLower = String(a.tutorEmail || '').trim().toLowerCase();
      return (
        (appTutorNorm && canonicalTutorId && appTutorNorm.toUpperCase() === canonicalTutorId.toUpperCase()) ||
        (myEmailLower && appEmailLower === myEmailLower)
      );
    });

    if (existing) {
      showToast('info', `You have already applied for "${targetJob.title}". Status: ${existing.status.toUpperCase()}`, 'Already Applied');
      return { ok: false, alreadyApplied: true, toasted: true, application: existing };
    }

    const prevApps = applications;
    const nowTs = Date.now();
    const app: JobApplication = {
      id: 'app-' + nowTs,
      jobId: canonicalJobId,
      jobTitle: targetJob.title,
      tutorId: canonicalTutorId,
      tutorName: currentTutorProfile.name,
      tutorEmail: myEmailLower || currentTutorProfile.email,
      tutorPhone: currentTutorProfile.phone,
      coverNote: coverNote || `Direct application by ${currentTutorProfile.name} for ${targetJob.title}. Experienced educator for ${targetJob.grade}.`,
      status: 'pending',
      serviceFeeStatus: 'unpaid',
      appliedDate: new Date().toISOString().split('T')[0],
      createdAt: nowTs,
      updatedAt: nowTs,
    } as any;

    const nextApps = [app, ...prevApps.filter(a => a.id !== app.id)];
    setApplications(nextApps);
    safeStorage.setItem('ador_applications', JSON.stringify(nextApps));
    syncManager.broadcast('ador_applications', nextApps, false);
    try {
      const pendingId = localStorage.getItem('ador_pending_apply_job_id') || '';
      if (pendingId && (pendingId.toUpperCase() === canonicalJobId.toUpperCase() || pendingId === targetJob.id)) {
        localStorage.removeItem('ador_pending_apply_job_id');
        localStorage.removeItem('ador_pending_apply_job_title');
      }
    } catch {}

    try {
      const serverResp = await syncManager.commitStateMutationToServer({ applications: [app] });
      if (Array.isArray(serverResp?.applications) && serverResp.applications.length > 0) {
        const merged = normalizeApplicationsList(
          serverResp.applications.some((sa: any) => sa && sa.id === app.id)
            ? serverResp.applications
            : [app, ...serverResp.applications]
        );
        setApplications(merged);
        safeStorage.setItem('ador_applications', JSON.stringify(merged));
        syncManager.broadcast('ador_applications', merged, false);
      }
      showToast('success', `Application for "${targetJob.title}" submitted successfully! Application is now under admin review.`, 'Application Submitted');
      return { ok: true, toasted: true, application: app };
    } catch (err: any) {
      setApplications(prevApps);
      safeStorage.setItem('ador_applications', JSON.stringify(prevApps));
      syncManager.broadcast('ador_applications', prevApps, false);
      showToast('error', err?.message || 'Failed to submit job application to the database.', 'Database Save Failed');
      throw err;
    }
  };

  // 14. Admin sends monthly payout and receipt screenshot to tutor (persisted atomically to WordPress & MySQL)
  const handleAdminSendPayout = async (payoutData: Omit<TutorMonthlyPayout, 'id' | 'disbursedDate' | 'status'>) => {
    const nowTs = Date.now();
    let resolvedReceiptUrl = payoutData.receiptScreenshotUrl;
    if (typeof resolvedReceiptUrl === 'string' && resolvedReceiptUrl.startsWith('vault://')) {
      const cachedReceipt = getCachedVaultRecord(resolvedReceiptUrl);
      if (cachedReceipt?.dataUrl && !cachedReceipt.dataUrl.startsWith('vault://')) {
        resolvedReceiptUrl = cachedReceipt.dataUrl;
      } else {
        const asyncReceipt = await resolveVaultDataUrlAsync(resolvedReceiptUrl).catch(() => null);
        if (asyncReceipt && !asyncReceipt.startsWith('vault://')) {
          resolvedReceiptUrl = asyncReceipt;
        }
      }
    }
    const newPayout: TutorMonthlyPayout = {
      id: 'payout-' + nowTs,
      ...payoutData,
      tutorEmail: String(payoutData.tutorEmail || '').trim().toLowerCase(),
      receiptScreenshotUrl: resolvedReceiptUrl,
      disbursedDate: new Date().toISOString().split('T')[0],
      status: 'received',
      createdAt: nowTs,
      updatedAt: nowTs,
    } as any;
    const nextPayouts = [newPayout, ...payouts.filter((p) => p.id !== newPayout.id)];
    setPayouts(nextPayouts);
    safeStorage.setItem('ador_tutor_payouts', JSON.stringify(nextPayouts));
    syncManager.broadcast('ador_tutor_payouts', nextPayouts, false);
    try {
      const serverRes = await syncManager.commitStateMutationToServer({ payouts: [newPayout] });
      const serverPayouts = Array.isArray(serverRes?.payouts) ? serverRes.payouts : null;
      if (serverPayouts && serverPayouts.length > 0) {
        const syncedMatch = serverPayouts.find((sp: any) => sp && sp.id === newPayout.id);
        if (syncedMatch) {
          setPayouts((curr) => {
            const merged = curr.map((item) => (item.id === newPayout.id ? { ...item, ...syncedMatch } : item));
            safeStorage.setItem('ador_tutor_payouts', JSON.stringify(merged));
            syncManager.broadcast('ador_tutor_payouts', merged, false);
            return merged;
          });
        }
      }
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save payout disbursement to the database.', 'Database Save Failed');
      return;
    }
    void syncManager.pullUnifiedStateFromServer(true);
    showToast('success', `Monthly payout voucher & receipt screenshot sent to ${payoutData.tutorName}!`, 'Payout Disbursed');
  };

  // 15. Open global receipt viewer modal (directs accurately to screenshot)
  const handleViewReceipt = (arg1: string, arg2?: any, arg3?: any) => {
    let title = 'Payment & Transaction Verification Screenshot';
    let url = '';
    let details: any = undefined;

    if (typeof arg2 === 'object' && arg2 !== null && !arg3) {
      // Called as onViewReceipt(url, details)
      url = arg1;
      details = arg2;
      if (details?.title) {
        title = details.title;
      } else if (details?.payerOrStudent) {
        title = `Verification Document: ${details.payerOrStudent}`;
      } else if (details?.studentName) {
        title = `Verification Document: ${details.studentName}`;
      }
    } else if (typeof arg2 === 'string') {
      // Called as onViewReceipt(title, url, details)
      title = arg1;
      url = arg2;
      details = arg3;
    } else {
      url = arg1;
      details = arg2;
    }

    if (!url || typeof url !== 'string' || url === '[object Object]') {
      url = details?.receiptUrl || details?.screenshotUrl || '';
    }

    setReceiptModal({
      isOpen: true,
      title,
      url: sanitizeSafeDocumentUrl(url),
      details,
    });
  };

  const uniqueJobs = useMemo(() => deduplicateJobs(jobs), [jobs]);

  // Pending count calculations for badge alerts (memoized to avoid 5 array scans on unrelated UI updates like Sign-In modal open)
  const pendingCounts = useMemo(() => ({
    parent: reports.filter(r => r.status === 'approved_for_parent' && r.parentDecision === 'pending').length,
    tutor: applications.filter(a => a.status === 'approved' && a.serviceFeeStatus === 'unpaid').length +
           tutors.filter(t => t.membershipStatus === 'unpaid').length,
    admin: payments.filter(p => p.status === 'pending').length +
           tutors.filter(t => t.membershipStatus === 'pending_verification').length +
           tutorRegistrations.filter(r => r.status === 'pending_review').length +
           applications.filter(a => a.status === 'pending' || a.serviceFeeStatus === 'pending_verification').length +
           reports.filter(r => r.status === 'pending_admin').length,
  }), [reports, applications, tutors, payments, tutorRegistrations]);

  // Ref-backed stable callbacks so React.memo on Navbar & PublicWebsite skips full re-renders when opening SignInModal (~0.01s click-to-paint)
  const latestHandlersRef = useRef({
    handleSelectView,
    handleNavigateGatewayRoute,
    handleRequestOpenParentRegistration,
    handleRequestOpenTutorRegistration,
    handleOpenRoleSignIn,
    handleOpenRoleSignUp,
    handleSignOut,
    toggleTheme,
    showToast,
  });
  latestHandlersRef.current = {
    handleSelectView,
    handleNavigateGatewayRoute,
    handleRequestOpenParentRegistration,
    handleRequestOpenTutorRegistration,
    handleOpenRoleSignIn,
    handleOpenRoleSignUp,
    handleSignOut,
    toggleTheme,
    showToast,
  };
  const stableNavigateToPortal = useCallback((view: ActiveView) => latestHandlersRef.current.handleSelectView(view), []);
  const stableNavigateGateway = useCallback((route: DedicatedGatewayRoute | null) => latestHandlersRef.current.handleNavigateGatewayRoute(route), []);
  const stableOpenParentReg = useCallback(() => latestHandlersRef.current.handleRequestOpenParentRegistration(), []);
  const stableOpenTutorReg = useCallback(() => latestHandlersRef.current.handleRequestOpenTutorRegistration(), []);
  const stableOpenSignIn = useCallback((role?: 'parent' | 'tutor' | 'admin') => latestHandlersRef.current.handleOpenRoleSignIn(role), []);
  const stableOpenAdminSignIn = useCallback(() => latestHandlersRef.current.handleOpenRoleSignIn('admin'), []);
  const stableOpenSignUp = useCallback((role?: 'parent' | 'tutor') => {
    if (role) {
      latestHandlersRef.current.handleOpenRoleSignUp(role);
    } else {
      setIsRoleSelectOpen(true);
    }
  }, []);
  const stableOpenAdminSignUp = useCallback(() => latestHandlersRef.current.handleOpenRoleSignUp('admin'), []);
  const stableSignOut = useCallback(() => latestHandlersRef.current.handleSignOut(), []);
  const stableToggleTheme = useCallback(() => latestHandlersRef.current.toggleTheme(), []);
  const stableShowToast = useCallback(
    (type: ToastMessage['type'], message: string, title?: string) => latestHandlersRef.current.showToast(type, message, title),
    []
  );

  return (
    <div translate="no" className={`notranslate min-h-screen ${theme === 'dark' ? 'dark bg-[#004AAD] text-white' : 'bg-white text-[#004AAD]'} flex flex-col selection:bg-[#004AAD] selection:text-white font-sans antialiased transition-colors duration-200 overflow-x-hidden max-w-full w-full`}>
      
      {/* Navigation Bar with Top-Left Role-Specific Sign In/Sign Up & Brand Logo */}
      <div key="navbar-shell" className="contents">
        <Navbar
          activeView={activeView}
          onSelectView={stableNavigateToPortal}
          language={language}
          onSelectLanguage={setLanguage}
          t={t}
          pendingCounts={pendingCounts}
          currentUser={currentUser}
          onOpenSignIn={stableOpenSignIn}
          onOpenSignUp={stableOpenSignUp}
          onSignOut={stableSignOut}
          theme={theme}
          onToggleTheme={stableToggleTheme}
          hasPendingReset={hasPendingReset}
          activeGatewayRoute={activeGatewayRoute}
          onNavigateGateway={stableNavigateGateway}
          onPreloadPortal={preloadPortalForRole}
        />
      </div>

      {/* Main Container with Persistent Keyed View Wrappers and Isolated Portal Error Boundaries */}
      <main className="flex-1 max-w-7xl w-full min-w-0 overflow-x-hidden mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-28 sm:pb-32">
        <ErrorBoundary
          fallbackMode="inline"
          resetKeys={[activeView, activeGatewayRoute, currentUser.id, currentUser.role]}
          onNavigateHome={() => {
            handleNavigateGatewayRoute(null);
            handleSelectView('website');
          }}
        >
          {/* VIEW 1: Official Public Website OR Dedicated Registration / Portal Gateway Page */}
          {activeView === 'website' ? (
            activeGatewayRoute ? (
              <div key={`view-container-gateway-${activeGatewayRoute}`}>
                <ErrorBoundary
                  key={`boundary-gateway-${activeGatewayRoute}`}
                  fallbackMode="inline"
                  viewLabel="Portal Gateway"
                  resetKeys={[activeGatewayRoute, currentUser.id, language]}
                  onNavigateHome={() => handleNavigateGatewayRoute(null)}
                >
                  <PortalGatewayPage
                    route={activeGatewayRoute}
                    currentUser={currentUser}
                    language={language}
                    expiredAccountNotice={expiredAccountNotice}
                    onClearExpiredNotice={clearExpiredNotice}
                    onNavigateHome={() => handleNavigateGatewayRoute(null)}
                    onNavigateGateway={handleNavigateGatewayRoute}
                    onStartTutorRegistration={handleRequestOpenTutorRegistration}
                    onStartParentRegistration={handleRequestOpenParentRegistration}
                    onOpenRoleSignIn={(role) => handleOpenRoleSignIn(role)}
                    onOpenActiveDashboard={(view) => handleSelectView(view)}
                    onSignOut={handleSignOut}
                  />
                </ErrorBoundary>
              </div>
            ) : (
              <div key="view-container-website">
                <ErrorBoundary
                  key="boundary-website"
                  fallbackMode="inline"
                  viewLabel="Home Page"
                  resetKeys={[activeView, selectedServiceSlug, language]}
                  onNavigateHome={() => {
                    setSelectedServiceSlug(null);
                    handleNavigateGatewayRoute(null);
                  }}
                >
                  <PublicWebsite
                    jobs={uniqueJobs}
                    applications={applications}
                    educationalBlogPosts={educationalBlogPosts}
                    t={t}
                    language={language}
                    currentUser={currentUser}
                    showToast={stableShowToast}
                    onNavigateToPortal={stableNavigateToPortal}
                    onNavigateGateway={stableNavigateGateway}
                    onApplyJob={setSelectedJobForApply}
                    onOpenParentRegistration={stableOpenParentReg}
                    onOpenTutorRegistration={stableOpenTutorReg}
                    onOpenSignUp={stableOpenSignUp}
                    onOpenSignIn={stableOpenSignIn}
                    onOpenAdminSignIn={stableOpenAdminSignIn}
                    onOpenAdminSignUp={stableOpenAdminSignUp}
                    selectedServiceSlug={selectedServiceSlug}
                    onSelectServiceSlug={setSelectedServiceSlug}
                  />
                </ErrorBoundary>
              </div>
            )
          ) : null}

          {/* VIEW 2: Parent & Student Portal or Pending Approval Screen */}
          {activeView === 'parent' && currentUser.role === 'parent' ? (
            <div key={`view-container-${currentUser.role}-${currentUser.id}-${currentUser.email}`}>
              <ErrorBoundary
                key={`boundary-${currentUser.role}-${currentUser.id}-${currentUser.email}`}
                fallbackMode="inline"
                viewLabel="Parent Dashboard"
                resetKeys={[activeView, parentDeskTab, currentUser.id, language]}
                onNavigateHome={() => handleSelectView('website')}
              >
                {isUserAccountDeletedOrExpired(currentUser, parentRegistrations, tutors, tutorRegistrations, getPersistedDeletedIds()) ? (
                  <div className="max-w-lg mx-auto my-12 px-4">
                    <div role="alert" className="rounded-2xl bg-white border-2 border-[#004AAD] p-6 sm:p-8 text-center space-y-4 shadow-sm">
                      <AlertCircle className="w-10 h-10 text-[#004AAD] mx-auto" />
                      <h2 className="text-xl font-black text-[#004AAD]">{getAuthTranslations(language).accountExpiredTitle}</h2>
                      <p className="text-sm font-semibold text-[#004AAD]/90 leading-relaxed">{getAuthTranslations(language).accountExpiredParentMessage}</p>
                      <button
                        type="button"
                        onClick={() => {
                          enforceExpiredAccountBlock('parent', currentUser.email, currentUser.id);
                          setIsSignInOpen(false);
                          handleRequestOpenParentRegistration();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#004AAD] hover:bg-[#003a8c] text-white text-sm font-black transition-colors cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4 shrink-0" />
                        <span>{getAuthTranslations(language).registerAgainParentBtn}</span>
                      </button>
                    </div>
                  </div>
                ) : currentUser.isVerified !== false ? (
                  <Suspense fallback={<DashboardSkeleton variant="parent" />}>
                    <ParentPortal
                      key={`parent-portal-${currentUser.role}-${currentUser.id}-${currentUser.email}`}
                      payments={payments}
                      reports={reports}
                      currentUser={currentUser}
                      activeDesk={parentDeskTab}
                      onDeskChange={setParentDeskTab}
                      onUpdateCurrentUser={(updates) => {
                        const nowTs = Date.now();
                        const nextUser = updates.avatarUrl
                          ? applyProfilePhotoToRecord({ ...currentUser, ...updates }, updates.avatarUrl, nowTs)
                          : { ...currentUser, ...updates };
                        setCurrentUser(nextUser as any);
                        safeStorage.setItem('ador_current_user', JSON.stringify(nextUser));
                        writeRoleSessionState(nextUser, undefined, activeView);
                        if (updates.avatarUrl) {
                          const cleanEmail = (currentUser.email || '').trim().toLowerCase();
                          let mutatedParent: any = null;
                          const next = parentRegistrations.map(p => {
                            const pEmail = (p.email || '').trim().toLowerCase();
                            const isMatch = cleanEmail ? pEmail === cleanEmail : p.id === currentUser.id;
                            if (isMatch) {
                              mutatedParent = applyProfilePhotoToRecord(p as any, updates.avatarUrl!, nowTs);
                              return mutatedParent;
                            }
                            return p;
                          });
                          setParentRegistrations(next);
                          safeStorage.setItem('ador_parent_registrations', JSON.stringify(next));
                          syncManager.broadcast('ador_parent_registrations', next, false);
                          if (mutatedParent) {
                            syncManager.commitStateMutationToServer({ parents: [mutatedParent], parentRegistrations: [mutatedParent] }).catch(() => {});
                          }
                          syncSessionToServer(nextUser as any, activeView);
                        }
                      }}
                      t={t}
                      language={language}
                      onAddPayment={handleAddPayment}
                      onParentDecision={handleParentDecision}
                      onViewReceipt={handleViewReceipt}
                      showToast={showToast}
                      onSignOut={handleSignOut}
                    />
                  </Suspense>
                ) : (
                  <Suspense fallback={<DashboardSkeleton variant="parent" />}>
                    <ParentPendingApprovalScreen
                      currentUser={currentUser}
                      parentRegistration={findEntityByEmailOrSafeId(parentRegistrations, currentUser.id, currentUser.email)}
                      onSignOut={handleSignOut}
                      onCheckStatus={() => {
                        syncManager.pullUnifiedStateFromServer(true).finally(() => {
                          let freshList = parentRegistrations;
                          try {
                            const raw = safeStorage.getItem('ador_parent_registrations');
                            if (raw) {
                              const parsed = JSON.parse(raw);
                              if (Array.isArray(parsed)) freshList = parsed;
                            }
                          } catch {}
                          const reg = findEntityByEmailOrSafeId(freshList, currentUser.id, currentUser.email);
                          if (reg && reg.status === 'verified') {
                            setCurrentUser(prev => ({ ...prev, isVerified: true }));
                            showToast('success', 'Your parent account has been verified and approved by Admin!', 'Approval Granted');
                          } else {
                            showToast('info', 'Your registration is still under review by Administration.', 'Pending Verification');
                          }
                        });
                      }}
                      language={language}
                    />
                  </Suspense>
                )}
              </ErrorBoundary>
            </div>
          ) : null}

          {/* VIEW 3: Tutor Operational Workspace or Locked Pending Screen */}
          {activeView === 'tutor' && currentUser.role === 'tutor' ? (
            <div key={`view-container-${currentUser.role}-${currentUser.id}-${currentUser.email}`}>
              <ErrorBoundary
                key={`boundary-${currentUser.role}-${currentUser.id}-${currentUser.email}`}
                fallbackMode="inline"
                viewLabel="Tutor Dashboard"
                resetKeys={[activeView, tutorDeskTab, currentUser.id, language]}
                onNavigateHome={() => handleSelectView('website')}
              >
                {isUserAccountDeletedOrExpired(currentUser, parentRegistrations, tutors, tutorRegistrations, getPersistedDeletedIds()) ? (
                  <div className="max-w-lg mx-auto my-12 px-4">
                    <div role="alert" className="rounded-2xl bg-white border-2 border-[#004AAD] p-6 sm:p-8 text-center space-y-4 shadow-sm">
                      <AlertCircle className="w-10 h-10 text-[#004AAD] mx-auto" />
                      <h2 className="text-xl font-black text-[#004AAD]">{getAuthTranslations(language).accountExpiredTitle}</h2>
                      <p className="text-sm font-semibold text-[#004AAD]/90 leading-relaxed">{getAuthTranslations(language).accountExpiredTutorMessage}</p>
                      <button
                        type="button"
                        onClick={() => {
                          enforceExpiredAccountBlock('tutor', currentUser.email, currentUser.id);
                          setIsSignInOpen(false);
                          handleRequestOpenTutorRegistration();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#004AAD] hover:bg-[#003a8c] text-white text-sm font-black transition-colors cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4 shrink-0" />
                        <span>{getAuthTranslations(language).registerAgainTutorBtn}</span>
                      </button>
                    </div>
                  </div>
                ) : currentTutorProfile.profileStatus === 'PROFILE_APPROVED' ? (
                  <Suspense fallback={<DashboardSkeleton variant="tutor" />}>
                    <TutorPortal
                      key={`tutor-portal-${currentUser.role}-${currentTutorProfile.id}-${currentUser.email}`}
                      tutor={currentTutorProfile}
                      tutors={tutors}
                      jobs={uniqueJobs}
                      applications={applications}
                      reports={reports}
                      payouts={payouts}
                      language={language}
                      t={t}
                      activeDesk={tutorDeskTab}
                      onDeskChange={setTutorDeskTab}
                      onUpdateCurrentUser={(updates) => {
                        const nowTs = Date.now();
                        const nextUser = updates.avatarUrl
                          ? applyProfilePhotoToRecord({ ...currentUser, ...updates }, updates.avatarUrl, nowTs)
                          : { ...currentUser, ...updates };
                        setCurrentUser(nextUser as any);
                        safeStorage.setItem('ador_current_user', JSON.stringify(nextUser));
                        writeRoleSessionState(nextUser, undefined, activeView);
                        if (updates.avatarUrl) {
                          const cleanEmail = (currentUser.email || '').trim().toLowerCase();
                          const targetId = currentTutorProfile?.id || currentUser.id;
                          const matchesTarget = (rec: any) => {
                            if (!rec) return false;
                            const recEm = String(rec.email || '').trim().toLowerCase();
                            if (cleanEmail && recEm) return recEm === cleanEmail;
                            return rec.id === targetId;
                          };
                          let foundTutor = false;
                          let mutatedTutor: any = null;
                          const nextTutors = tutors.map(tu => {
                            if (matchesTarget(tu)) {
                              foundTutor = true;
                              mutatedTutor = applyProfilePhotoToRecord(tu as any, updates.avatarUrl!, nowTs);
                              return mutatedTutor;
                            }
                            return tu;
                          });
                          if (!foundTutor && currentTutorProfile) {
                            mutatedTutor = applyProfilePhotoToRecord(currentTutorProfile as any, updates.avatarUrl!, nowTs);
                            nextTutors.unshift(mutatedTutor);
                          }
                          let mutatedReg: any = null;
                          const nextRegs = tutorRegistrations.map(r => {
                            if (matchesTarget(r)) {
                              mutatedReg = applyProfilePhotoToRecord(r as any, updates.avatarUrl!, nowTs);
                              return mutatedReg;
                            }
                            return r;
                          });
                          setTutors(nextTutors);
                          safeStorage.setItem('ador_tutors', JSON.stringify(nextTutors));
                          syncManager.broadcast('ador_tutors', nextTutors, false);
                          setTutorRegistrations(nextRegs);
                          safeStorage.setItem('ador_tutor_registrations', JSON.stringify(nextRegs));
                          syncManager.broadcast('ador_tutor_registrations', nextRegs, false);
                          if (mutatedTutor || mutatedReg) {
                            syncManager.commitStateMutationToServer({
                              ...(mutatedTutor ? { tutors: [mutatedTutor] } : {}),
                              ...(mutatedReg ? { tutorRegistrations: [mutatedReg] } : {}),
                            }).catch(() => {});
                          }
                          syncSessionToServer(nextUser as any, activeView);
                        }
                      }}
                      onSubmitReport={handleTutorSubmitReport}
                      onSubmitMembershipFee={handleTutorSubmitMembershipFee}
                      onUpdateMembership={({ method, reference, receiptUrl }) =>
                        handleTutorSubmitMembershipFee(currentTutorProfile.id, method, reference, receiptUrl)
                      }
                      onSubmitServiceFee={handleTutorSubmitServiceFee}
                      onApplyJob={handleTutorApplyJob}
                      onViewReceipt={handleViewReceipt}
                      showToast={showToast}
                      tutorRegistrations={tutorRegistrations}
                      onUpdateTutorProfile={handleTutorUpdateProfile}
                      onSignOut={handleSignOut}
                    />
                  </Suspense>
                ) : (
                  <Suspense fallback={<DashboardSkeleton variant="tutor" />}>
                    <TutorPendingApprovalScreen
                      tutor={currentTutorProfile}
                      currentUser={currentUser}
                      onSignOut={handleSignOut}
                      onCheckStatus={() => {
                        syncManager.pullUnifiedStateFromServer(true).finally(() => {
                          const refreshed = findEntityByEmailOrSafeId(tutors, currentUser.id, currentUser.email);
                          const reg = findEntityByEmailOrSafeId(tutorRegistrations, currentUser.id, currentUser.email);
                          const isProfileApproved =
                            (refreshed && (refreshed.profileStatus === 'PROFILE_APPROVED' || refreshed.accreditationStatus === 'approved' || refreshed.membershipStatus === 'verified')) ||
                            (reg && (reg.profileStatus === 'PROFILE_APPROVED' || reg.status === 'approved' || reg.accreditationStatus === 'approved'));
                          const isFeeVerified =
                            (refreshed && (refreshed.membership500Status === 'VERIFIED' || refreshed.membershipStatus === 'verified')) ||
                            (reg && (reg.membership500Status === 'VERIFIED' || reg.membershipStatus === 'verified'));
                          if (isProfileApproved) {
                            setCurrentUser(prev => ({
                              ...prev,
                              profileStatus: 'PROFILE_APPROVED',
                              membership500Status: isFeeVerified ? 'VERIFIED' : (prev.membership500Status || 'UNPAID'),
                              isVerified: Boolean(isFeeVerified),
                            }));
                            showToast('success', 'Your tutor accreditation is approved! Complete your 500 ETB Membership Fee on your desk.', 'Approval Granted');
                          } else {
                            showToast('info', 'Your application is still under review by Administration.', 'Pending Verification');
                          }
                        });
                      }}
                      language={language}
                    />
                  </Suspense>
                )}
              </ErrorBoundary>
            </div>
          ) : null}

          {/* VIEW 4: Executive Administrator Console */}
          {activeView === 'admin' && currentUser.role === 'admin' ? (
            <div key="view-container-admin">
              <ErrorBoundary
                key="boundary-admin"
                fallbackMode="inline"
                viewLabel="Admin Dashboard"
                resetKeys={[activeView, adminDeskTab, currentUser.id, language]}
                onNavigateHome={() => handleSelectView('website')}
              >
                <Suspense fallback={<DashboardSkeleton variant="admin" />}>
                  <AdminPortal
                  payments={payments}
                  tutors={tutors}
                  jobs={uniqueJobs}
                  applications={applications}
                  reports={reports}
                  payouts={payouts}
                  language={language}
                  currentUser={currentUser}
                  activeDesk={adminDeskTab}
                  onDeskChange={setAdminDeskTab}
                  subAdmins={subAdmins}
                  parentRegistrations={parentRegistrations}
                  tutorRegistrations={tutorRegistrations}
                  existingUsers={allExistingUsers}
                  onUpdatePaymentStatus={handleAdminVerifyPayment}
                  onApproveParent={handleApproveParent}
                  onDeclineParent={handleDeclineParent}
                  onDeleteParent={handleDeleteParent}
                  onApproveTutor={handleApproveTutor}
                  onDeclineTutor={handleDeclineTutor}
                  onDeleteTutor={handleDeleteTutor}
                  onUpdateTutorMembership={handleAdminVerifyTutor}
                  onUpdateServiceFeeStatus={handleAdminUpdateServiceFee}
                  onApproveReportForParent={handleAdminApproveReport}
                  onDeclineReport={handleAdminDeclineReport}
                  onUpdateApplicationStatus={handleAdminUpdateApplication}
                  onDeleteApplication={handleDeleteServiceFeeOrApplication}
                  onDeleteReport={handleDeleteReport}
                  onDeletePayout={handleDeletePayout}
                  onSendPayout={handleAdminSendPayout}
                  onOpenNewJobModal={() => setIsNewJobModalOpen(true)}
                  onUpdateJob={handleUpdateJob}
                  onDeleteJob={handleDeleteJob}
                  onViewReceipt={handleViewReceipt}
                  onUpdateSubAdmins={handleUpdateSubAdmins}
                  educationalBlogPosts={educationalBlogPosts}
                  onUpdateEducationalBlogPosts={(nextPosts: EducationalBlogPost[]) => {
                    setEducationalBlogPosts(nextPosts);
                    persistAndBroadcast('ador_educational_blog_posts', nextPosts);
                    syncManager.commitStateMutationToServer({ educationalBlogPosts: nextPosts }).catch((err: any) => {
                      showToast('error', err?.message || 'Could not sync blog post to WordPress.', 'WordPress Sync Error');
                    });
                  }}
                  onDeleteEducationalBlogPost={(postId: string) => {
                    const nextPosts = educationalBlogPosts.filter((p) => p.id !== postId);
                    setEducationalBlogPosts(nextPosts);
                    persistAndBroadcast('ador_educational_blog_posts', nextPosts);
                    syncManager.markDeletedIds([postId]);
                    syncManager.deleteItemOnServer('educationalBlogPosts', postId).catch((err: any) => {
                      showToast('error', err?.message || 'Could not delete blog post from WordPress.', 'WordPress Sync Error');
                    });
                  }}
                  onUpdateCurrentUser={(updates) => {
                    const nowTs = Date.now();
                    const nextUser = updates.avatarUrl
                      ? applyProfilePhotoToRecord({ ...currentUser, ...updates }, updates.avatarUrl, nowTs)
                      : { ...currentUser, ...updates };
                    setCurrentUser(nextUser as any);
                    safeStorage.setItem('ador_current_user', JSON.stringify(nextUser));
                    writeRoleSessionState(nextUser, undefined, activeView);
                    if (updates.avatarUrl) {
                      const cleanEmail = (currentUser.email || '').trim().toLowerCase();
                      const isSuper = !currentUser.adminDesignation || currentUser.adminDesignation === 'super_admin';
                      const matchesAdminTarget = (s: SubAdminUser) =>
                        s.id === currentUser.id ||
                        (cleanEmail && (s.email || '').trim().toLowerCase() === cleanEmail) ||
                        (isSuper && (s.id === 'admin-super-1' || s.designation === 'super_admin'));
                      const hasMatch = subAdmins.some(matchesAdminTarget);
                      let mutatedSubAdmin: any = null;
                      const next = hasMatch
                        ? subAdmins.map(s => {
                            if (matchesAdminTarget(s)) {
                              mutatedSubAdmin = applyProfilePhotoToRecord(
                                {
                                  ...s,
                                  id: isSuper && (s.id === 'admin-super-1' || s.designation === 'super_admin') ? 'admin-super-1' : s.id,
                                },
                                updates.avatarUrl!,
                                nowTs
                              );
                              return mutatedSubAdmin;
                            }
                            return s;
                          })
                        : (() => {
                            mutatedSubAdmin = applyProfilePhotoToRecord(
                              {
                                id: isSuper ? 'admin-super-1' : currentUser.id || 'admin-super-1',
                                name: currentUser.name || 'Super Admin',
                                email: cleanEmail || 'adortutorial@gmail.com',
                                phone: '+251 948 538 338',
                                role: 'super_admin' as const,
                                designation: 'super_admin' as const,
                                roleTitle: 'Super Admin',
                                status: 'active' as const,
                                addedAt: new Date().toISOString().split('T')[0],
                                permissions: {
                                  canVerifyPayments: true,
                                  canVerifyTutors: true,
                                  canPostJobs: true,
                                  canApproveReports: true,
                                  canManageApplications: true,
                                  canAssignRoles: true,
                                },
                              } as any,
                              updates.avatarUrl!,
                              nowTs
                            );
                            return [...subAdmins, mutatedSubAdmin];
                          })();
                      setSubAdmins(next);
                      safeStorage.setItem('ador_subadmins', JSON.stringify(next));
                      syncManager.broadcast('ador_subadmins', next, false);
                      if (mutatedSubAdmin) {
                        syncManager.commitStateMutationToServer({ subAdmins: [mutatedSubAdmin] }).catch(() => {});
                      }
                      syncSessionToServer(nextUser as any, activeView);
                    }
                  }}
                  onSwitchAdminDesignation={handleSwitchAdminDesignation}
                  onNavigateToWebsite={() => handleSelectView('website')}
                  onSignOut={handleSignOut}
                  onNormalizeSequences={async () => {
                    try {
                      const res = await syncManager.normalizeSequentialIdsOnServer();
                      if (Array.isArray(res?.tutors)) {
                        setTutors([...res.tutors].sort((a: any, b: any) => compareBySequentialId(a, b, 'AT')));
                      }
                      if (Array.isArray(res?.tutorRegistrations)) {
                        setTutorRegistrations([...res.tutorRegistrations].sort((a: any, b: any) => compareBySequentialId(a, b, 'AT')));
                      }
                      if (Array.isArray(res?.parents)) {
                        setParentRegistrations([...res.parents].sort((a: any, b: any) => compareBySequentialId(a, b, 'AP')));
                      }
                      if (Array.isArray(res?.applications)) setApplications(res.applications);
                      if (Array.isArray(res?.reports)) setReports(res.reports);
                      if (Array.isArray(res?.payouts)) setPayouts(res.payouts);
                      if (Array.isArray(res?.payments)) setPayments(res.payments);
                      const tCount = Object.keys(res?.remappedTutors || {}).length;
                      const pCount = Object.keys(res?.remappedParents || {}).length;
                      if (res?.changed || tCount > 0 || pCount > 0) {
                        showToast(
                          'success',
                          `Compacted & normalized IDs cleanly (${tCount} tutor, ${pCount} parent references updated).`,
                          'Sequential IDs Normalized'
                        );
                      } else {
                        showToast('info', 'All Tutor (AT###) and Parent (AP###) IDs are already contiguous and sequential.', 'Sequences Verified');
                      }
                    } catch (err: any) {
                      showToast('error', err?.message || 'Failed to normalize sequential IDs on server.', 'Normalization Error');
                    }
                  }}
                  onRestoreAuditState={handleRestoreAuditState}
                  onUpdateTutorDocument={(tutorId, field, dataUrl) => {
                    const isDeletedOrInvalidated = !dataUrl;
                    const nowTs = Date.now();
                    let mutatedTutorObj: any = null;
                    let mutatedRegObj: any = null;
                    setTutors(prev => {
                      const next = prev.map(t => {
                        if (t.id !== tutorId) return t;
                        mutatedTutorObj = {
                          ...t,
                          [field]: dataUrl || '',
                          documents: {
                            ...((t as any).documents || {}),
                            [field]: dataUrl || '',
                          },
                          deletedDocFields: {
                            ...((t as any).deletedDocFields || {}),
                            [field]: isDeletedOrInvalidated,
                          },
                          updatedAt: nowTs,
                          ...(isDeletedOrInvalidated
                            ? {
                                accreditationStatus: 'pending' as const,
                                membershipStatus: 'pending_verification' as const,
                              }
                            : {}),
                        } as any;
                        return mutatedTutorObj;
                      });
                      safeStorage.setItem('ador_tutors', JSON.stringify(next));
                      syncManager.broadcast('ador_tutors', next);
                      return next;
                    });
                    setTutorRegistrations(prev => {
                      const next = prev.map(r => {
                        if (r.id !== tutorId) return r;
                        mutatedRegObj = {
                          ...r,
                          [field]: dataUrl || '',
                          documents: {
                            ...((r as any).documents || {}),
                            [field]: dataUrl || '',
                          },
                          deletedDocFields: {
                            ...((r as any).deletedDocFields || {}),
                            [field]: isDeletedOrInvalidated,
                          },
                          updatedAt: nowTs,
                          ...(isDeletedOrInvalidated ? { status: 'pending_review' as const } : {}),
                        } as any;
                        return mutatedRegObj;
                      });
                      safeStorage.setItem('ador_tutor_registrations', JSON.stringify(next));
                      syncManager.broadcast('ador_tutor_registrations', next);
                      return next;
                    });
                    if (mutatedTutorObj || mutatedRegObj) {
                      syncManager
                        .commitStateMutationToServer({
                          ...(mutatedTutorObj ? { tutors: [mutatedTutorObj] } : {}),
                          ...(mutatedRegObj ? { tutorRegistrations: [mutatedRegObj] } : {}),
                        })
                        .catch(() => {
                          syncManager.flushNow().catch(() => {});
                        });
                    }
                    if (isDeletedOrInvalidated) {
                      updateStoredRegistrationStatus(tutorId, 'pending');
                    }
                    if (typeof window !== 'undefined') {
                      window.dispatchEvent(new Event('ador_storage_updated'));
                    }
                  }}
                  showToast={showToast}
                />
                </Suspense>
              </ErrorBoundary>
            </div>
          ) : null}
        </ErrorBoundary>
      </main>

      {/* Persistent Modal Layer with Stable Keyed Containers */}
      <ErrorBoundary
        fallbackMode="inline"
        viewLabel="Modal Dialog"
        resetKeys={[isSignInOpen, isRoleSelectOpen, isParentRegOpen, isTutorRegOpen, isAdminRegOpen, isNewJobModalOpen, selectedJobForApply?.id, receiptModal.isOpen]}
        onRecover={() => {
          setIsSignInOpen(false);
          setIsRoleSelectOpen(false);
          setIsParentRegOpen(false);
          setIsTutorRegOpen(false);
          setIsAdminRegOpen(false);
          setIsNewJobModalOpen(false);
          setSelectedJobForApply(null);
          setReceiptModal(prev => ({ ...prev, isOpen: false }));
        }}
        onNavigateHome={() => {
          setIsSignInOpen(false);
          setIsRoleSelectOpen(false);
          setIsParentRegOpen(false);
          setIsTutorRegOpen(false);
          setIsAdminRegOpen(false);
          setIsNewJobModalOpen(false);
          setSelectedJobForApply(null);
          setReceiptModal(prev => ({ ...prev, isOpen: false }));
          handleSelectView('website');
        }}
      >
        <Suspense
          fallback={
            isParentRegOpen || isTutorRegOpen || isAdminRegOpen ? (
              <div className="fixed inset-0 z-[100] bg-[#004AAD]/45 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white border-2 border-[#004AAD] rounded-2xl px-6 py-4 flex items-center gap-3 shadow-xl text-[#004AAD] font-bold text-sm">
                  <span className="w-5 h-5 border-2 border-[#004AAD] border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Loading portal form...</span>
                </div>
              </div>
            ) : null
          }
        >
        <div key="modal-layer-root">
          {isSignInOpen ? (
            <div key="modal-signin">
              <SignInModal
                isOpen={isSignInOpen}
                onClose={() => {
                  userOpenedSignInRef.current = false;
                  setIsSignInOpen(false);
                  if (activeGatewayRoute === 'parent-portal' || activeGatewayRoute === 'tutor-portal') {
                    pushGatewayRouteState(activeGatewayRoute, true, { openModal: null });
                  }
                  if (typeof window !== 'undefined' && currentUser.role === 'guest') {
                    if ((window as any).ADOR_WP_CONFIG?.initialView === 'admin') {
                      (window as any).ADOR_WP_CONFIG.initialView = 'website';
                    }
                    if (
                      window.location.pathname.includes('admin-portal') ||
                      window.location.hash.toLowerCase().includes('admin')
                    ) {
                      window.history.replaceState({ view: 'website' }, '', resolveSitePath('/'));
                    }
                  }
                }}
                onSignIn={handleSignIn}
                onRoleChange={handleSignInModalRoleChange}
                onNavigateGateway={handleNavigateGatewayRoute}
                targetRole={signInTargetRole}
                onOpenSignUp={(role) => {
                  setIsSignInOpen(false);
                  handleOpenRoleSignUp(role);
                }}
                t={t}
                language={language}
                existingUsers={allExistingUsers}
                tutors={tutors}
                tutorRegistrations={tutorRegistrations}
                parentRegistrations={parentRegistrations}
                subAdmins={subAdmins}
                expiredAccountNotice={expiredAccountNotice}
                onClearExpiredNotice={clearExpiredNotice}
              />
            </div>
          ) : null}

          {isRoleSelectOpen ? (
            <div key="modal-roleselect">
              <RoleSelectModal
                isOpen={isRoleSelectOpen}
                onClose={() => setIsRoleSelectOpen(false)}
                onSelectParent={() => {
                  setIsRoleSelectOpen(false);
                  handleRequestOpenParentRegistration();
                }}
                onSelectTutor={() => {
                  setIsRoleSelectOpen(false);
                  handleRequestOpenTutorRegistration();
                }}
                onOpenSignIn={(role) => {
                  setIsRoleSelectOpen(false);
                  handleOpenRoleSignIn(role || 'parent');
                }}
                t={t}
                language={language}
              />
            </div>
          ) : null}

          {isParentRegOpen ? (
            <div key="modal-parentreg">
              <ParentRegistrationModal
                isOpen={isParentRegOpen}
                onClose={() => {
                  setIsParentRegOpen(false);
                  if (activeGatewayRoute === 'parent-registration') {
                    pushGatewayRouteState('parent-registration', true, { openModal: null });
                  }
                }}
                onSwitchRole={handleRequestOpenTutorRegistration}
                onSwitchToSignIn={() => handleOpenRoleSignIn('parent')}
                onSubmit={handleParentRegistrationSubmit}
                existingUsers={allExistingUsers}
                t={t}
                language={language}
              />
            </div>
          ) : null}

          {isTutorRegOpen ? (
            <div key="modal-tutorreg">
              <TutorRegistrationModal
                isOpen={isTutorRegOpen}
                onClose={() => {
                  setIsTutorRegOpen(false);
                  if (activeGatewayRoute === 'tutor-registration') {
                    pushGatewayRouteState('tutor-registration', true, { openModal: null });
                  }
                }}
                onSwitchRole={handleRequestOpenParentRegistration}
                onSwitchToSignIn={() => handleOpenRoleSignIn('tutor')}
                onSubmit={handleTutorRegistrationSubmit}
                existingUsers={allExistingUsers}
                t={t}
                language={language}
              />
            </div>
          ) : null}

          {isAdminRegOpen ? (
            <div key="modal-adminreg">
              <AdminRegistrationModal
                isOpen={isAdminRegOpen}
                onClose={() => setIsAdminRegOpen(false)}
                onSubmit={handleAdminRegistrationSubmit}
                existingUsers={allExistingUsers}
                language={language}
              />
            </div>
          ) : null}

          {accessDeniedView ? (
            <div key="modal-accessdenied">
              <AccessDeniedModal
                isOpen={!!accessDeniedView}
                onClose={() => setAccessDeniedView(null)}
                currentUser={currentUser}
                attemptedView={accessDeniedView || 'website'}
                onSwitchAccount={() => {
                  const target = accessDeniedView === 'parent' ? 'parent' : accessDeniedView === 'tutor' ? 'tutor' : 'admin';
                  setAccessDeniedView(null);
                  handleOpenRoleSignIn(target);
                }}
                onNavigateSafe={(view) => {
                  setAccessDeniedView(null);
                  setActiveView(view);
                }}
                t={t}
                language={language}
              />
            </div>
          ) : null}

          {receiptModal.isOpen ? (
            <div key="modal-receipt">
              <ReceiptModal
                isOpen={receiptModal.isOpen}
                onClose={() => setReceiptModal(prev => ({ ...prev, isOpen: false }))}
                title={receiptModal.title}
                receiptUrl={receiptModal.url}
                details={receiptModal.details}
                language={language}
              />
            </div>
          ) : null}

          {isNewJobModalOpen ? (
            <div key="modal-newjob">
              <NewJobModal
                isOpen={isNewJobModalOpen}
                onClose={() => setIsNewJobModalOpen(false)}
                onAddJob={handleAddNewJob}
                language={language}
              />
            </div>
          ) : null}

          {selectedJobForApply ? (
            <div key="modal-publicapply">
              <PublicApplyModal
                isOpen={!!selectedJobForApply}
                onClose={() => {
                  setSelectedJobForApply(null);
                  pushDeepLinkState({ section: DOM_ID_TO_SECTION_PARAM.jobs || 'jobs' });
                }}
                job={selectedJobForApply}
                t={t}
                language={language}
                currentUserRole={currentUser.role}
                currentUserName={currentUser.name}
                currentUserEmail={currentUser.email}
                currentUserPhone={currentUser.phone}
                onDirectRegisteredApply={(jobOrId) => {
                  const targetJobObj = typeof jobOrId === 'string' ? undefined : jobOrId;
                  const targetId = typeof jobOrId === 'string' ? jobOrId : jobOrId.id;
                  void handleTutorApplyJob(targetId, undefined, targetJobObj).catch(() => {});
                  setSelectedJobForApply(null);
                  try {
                    window.sessionStorage?.removeItem('ador_exited_to_website');
                  } catch {}
                  setTutorDeskTab('jobs');
                  setActiveView('tutor');
                  pushDeepLinkState({ dashboard: 'tutor', desk: TUTOR_DESK_TO_SLUG.jobs }, true);
                }}
                onOpenSignIn={() => {
                  setSelectedJobForApply(null);
                  handleOpenRoleSignIn('tutor');
                }}
                onOpenRegistration={() => {
                  setSelectedJobForApply(null);
                  setIsTutorRegOpen(true);
                }}
                onSubmitApplication={(jobId, applicantData) => {
                  const targetJob = jobs.find(j => j.id === jobId);
                  handlePublicJobApply({
                    jobId,
                    jobTitle: targetJob?.title || 'Tutoring Placement',
                    tutorName: applicantData.name,
                    tutorEmail: applicantData.email,
                    tutorPhone: applicantData.phone,
                    coverNote: applicantData.note,
                  });
                }}
              />
            </div>
          ) : null}

          {missingJobNoticeId ? (
            <div
              key="modal-missing-job-notice"
              className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#004AAD]/80 backdrop-blur-xs animate-fade-in"
              onClick={() => {
                setMissingJobNoticeId(null);
                pushDeepLinkState({ section: DOM_ID_TO_SECTION_PARAM.jobs || 'jobs' });
              }}
            >
              <div
                className="w-full max-w-md bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border-white rounded-3xl shadow-2xl p-6 sm:p-7 space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] flex items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider opacity-80">
                        Job Link Status
                      </p>
                      <h3 className="text-lg font-extrabold leading-tight">
                        Tutoring Opening Unavailable
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMissingJobNoticeId(null);
                      pushDeepLinkState({ section: DOM_ID_TO_SECTION_PARAM.jobs || 'jobs' });
                    }}
                    className="p-2 rounded-xl border border-[#004AAD]/20 dark:border-white/30 hover:bg-[#004AAD] hover:text-white dark:hover:bg-white dark:hover:text-[#004AAD] transition-colors cursor-pointer"
                    aria-label="Close notice"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm font-medium leading-relaxed">
                  The tutoring placement link (<span className="font-mono font-bold">{missingJobNoticeId}</span>) has been filled or removed from the active Job Board. Explore currently open placements below.
                </p>
                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMissingJobNoticeId(null);
                      pushDeepLinkState({ section: DOM_ID_TO_SECTION_PARAM.jobs || 'job-board' });
                      scrollToWebsiteSection('jobs', { highlight: true });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] text-xs font-extrabold cursor-pointer transition-transform active:scale-95"
                  >
                    <span>Browse Open Jobs</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {isFirebaseResetModalOpen ? (
            <div key="modal-firebasereset">
              <Suspense fallback={null}>
                <FirebasePasswordResetModal
                  isOpen={isFirebaseResetModalOpen}
                  onClose={() => {
                    setIsFirebaseResetModalOpen(false);
                    setFirebaseResetOobCode('');
                    if (typeof window !== 'undefined') {
                      const cleanUrl = window.location.origin + window.location.pathname + (window.location.hash.includes('#') ? window.location.hash.split('?')[0] : '');
                      window.history.replaceState({}, document.title, cleanUrl);
                    }
                  }}
                  oobCode={firebaseResetOobCode}
                  onSuccess={(email) => {
                    setIsFirebaseResetModalOpen(false);
                    setFirebaseResetOobCode('');
                    if (typeof window !== 'undefined') {
                      const cleanUrl = window.location.origin + window.location.pathname + (window.location.hash.includes('#') ? window.location.hash.split('?')[0] : '');
                      window.history.replaceState({}, document.title, cleanUrl);
                    }
                    handleDirectUserByRegistrationStatus(email);
                  }}
                  language={language}
                />
              </Suspense>
            </div>
          ) : null}
        </div>
        </Suspense>
      </ErrorBoundary>

      {/* Floating Prompt to Resume Password Reset if user navigated away while waiting for email code */}
      <div key="floating-reset-prompt-shell">
        {hasPendingReset && !isSignInOpen && !isFirebaseResetModalOpen ? (
          <div className="fixed bottom-4 inset-x-0 mx-auto w-fit max-w-[calc(100vw-1rem)] z-50 animate-fade-in px-1">
            <div className="flex flex-wrap items-center justify-center gap-1.5 p-1 bg-[#004AAD] border-2 border-white shadow-2xl rounded-2xl text-white max-w-full">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleOpenRoleSignIn();
                }}
                className="flex items-center gap-2 px-3 py-2 bg-[#004AAD] hover:bg-[#004AAD] text-white rounded-xl text-[11px] sm:text-xs font-bold cursor-pointer transition-all shadow-xs min-w-0 max-w-full text-center"
              >
                <KeyRound className="w-4 h-4 text-white animate-pulse shrink-0" />
                <span className="break-words">Resume Password Reset &bull; Enter Code</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasPendingReset(false);
                  try {
                    localStorage.removeItem('ador_password_reset_state');
                  } catch (e) {}
                }}
                title="Dismiss reset session"
                className="px-2 py-2 text-white hover:text-white rounded-lg text-xs font-bold hover:bg-[#004AAD] transition-colors cursor-pointer"
              >
                <span>✕</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Floating Toast Feedback Notifications */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} language={language} />

      {/* Preview-only direct download button for ador-tutorial-portal.zip */}
      <PreviewPluginDownloadButton />
    </div>
  );
}
