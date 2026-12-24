import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { PaymentRecord, MonthlyReport, SupportedLanguage, CurrentUser } from '../types';
import { createReceiptPlaceholder } from '../data/initialData';
import { PORTAL_TRANSLATIONS } from '../data/portalTranslations';
import { getDashboardCardTranslations } from '../data/dashboardCardTranslations';
import { PORTAL_EXTRA_TRANSLATIONS } from '../data/portalExtraTranslations';
import { 
  getLocalizedPersonName, 
  getLocalizedMonth, 
  getLocalizedScore, 
  getLocalizedActionText,
  getLocalizedGrade,
  getLocalizedCurriculum,
  getLocalizedSubject,
  getLocalizedSchedule,
  getLocalizedLocation,
  getLocalizedGenderPreference,
  getLocalizedStatusPill,
  getLocalizedDate,
  getRtlLayoutAttrs,
  getLocalizedDeliveryModeOptions,
} from '../data/dashboardLocalization';
import { getDeskLocalization } from '../data/deskLocalization';
import { getAdminMultilingualTranslations } from '../data/adminMultilingualSections';
import { 
  CreditCard, 
  FileText, 
  Headphones, 
  Upload, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Eye, 
  Copy, 
  Check, 
  AlertCircle, 
  MessageSquare, 
  Send, 
  Mail, 
  ArrowUpRight,
  Camera,
  KeyRound,
  UserPlus,
  GraduationCap,
  Phone,
  Download
} from 'lucide-react';
const ChangePasswordModal = React.lazy(() => import('./ChangePasswordModal').then(m => ({ default: m.ChangePasswordModal })));
const MonthlyReportPdfModal = React.lazy(() => import('./MonthlyReportPdfModal').then(m => ({ default: m.MonthlyReportPdfModal })));
import { 
  SPECIAL_NEEDS_OPTIONS, 
  getLocalizedSpecialNeedsOption, 
  getLocalizedSpecialNeedsPrompt, 
  getLocalizedCustomPlaceholder,
  getLocalizedSpecialNeedsCategoryTitle,
  getLocalizedSpecialNeedsToggleLabel
} from '../utils/specialNeedsLocalization';
import { UserAvatar } from './UserAvatar';
import { safeStorage, getPersistedDeletedIds, isRecordDeletedByMap, wipeUserScopedSessionState } from '../utils/safeStorage';
import { syncManager, clearSessionOnServer } from '../utils/syncManager';
import { compressFileToDataUrl } from '../utils/imageCompressor';
import { getCachedVaultRecord, resolveVaultDataUrlAsync, saveFileRecordToVault } from '../utils/documentVaultDb';
import {
  INTERNATIONAL_CURRICULUM_TAXONOMY,
  NATIONAL_ETHIOPIAN_CURRICULUM_OPTIONS,
  getLocalizedNationalCurriculumOptions,
  getLocalizedOfficialPaymentAccounts,
} from '../data/curriculumTaxonomy';
import { formatShortParentId, normalizeSequentialId } from '../utils/idGenerator';
import {
  applyProfilePhotoToRecord,
  pickProfilePhotoFromRecord,
  processProfilePhotoUpload,
} from '../utils/profilePhoto';
import * as ParentCurrOpts from '../data/parentCurriculumOptions';
import { MULTILINGUAL_SERVICES, getSubSelectorPrompts } from '../data/multilingualServices';
import {
  buildCanonicalDeskShareUrl,
  copyTextToClipboard,
  getDeskDisplayLabel,
  PARENT_DESK_TO_SLUG,
  ParentDeskTab,
  pushDeepLinkState,
  resolveSitePath,
  scrollToDashboardDesk,
} from '../utils/seoAndRouting';
import {
  DeskContextPopup,
  DeskCopyLinkButton,
  DrawerDeskCopyButton,
  useDeskContextMenu,
} from './DeskContextMenu';

interface ParentPortalProps {
  payments: PaymentRecord[];
  reports: MonthlyReport[];
  currentUser?: CurrentUser;
  onUpdateCurrentUser?: (updates: Partial<CurrentUser>) => void;
  onAddPayment: (payment: Omit<PaymentRecord, 'id' | 'date' | 'status'>) => void;
  onParentDecision: (reportId: string, decision: 'accepted' | 'declined', feedback: string) => void;
  onViewReceipt: (receiptUrl: string, details: any) => void;
  showToast: (type: 'success' | 'error' | 'info', message: string, title?: string) => void;
  language?: SupportedLanguage;
  t?: any;
  activeDesk?: ParentDeskTab;
  onDeskChange?: (desk: ParentDeskTab) => void;
  onSignOut?: () => void;
}

export const ParentPortal: React.FC<ParentPortalProps> = ({
  payments,
  reports,
  currentUser,
  onUpdateCurrentUser,
  onAddPayment,
  onParentDecision,
  onViewReceipt,
  showToast,
  language = 'en',
  t,
  activeDesk,
  onDeskChange,
  onSignOut,
}) => {
  const pp = useMemo(() => (PORTAL_TRANSLATIONS[language] ? PORTAL_TRANSLATIONS[language].parent : PORTAL_TRANSLATIONS.en.parent), [language]);
  const cardTr = useMemo(() => getDashboardCardTranslations(language), [language]);
  const extraTr = useMemo(() => PORTAL_EXTRA_TRANSLATIONS[language] || PORTAL_EXTRA_TRANSLATIONS.en, [language]);
  const deskT = useMemo(() => getDeskLocalization(language), [language]);
  const admTr = useMemo(() => getAdminMultilingualTranslations(language), [language]);
  const officialAccounts = useMemo(() => getLocalizedOfficialPaymentAccounts(language), [language]);
  const [internalActiveTab, setInternalActiveTab] = useState<ParentDeskTab>(activeDesk || 'payments');
  const activeTab = activeDesk ?? internalActiveTab;
  const [copiedDeskSlug, setCopiedDeskSlug] = useState<string | null>(null);
  const [selectedReportForPdf, setSelectedReportForPdf] = useState<MonthlyReport | null>(null);
  const copiedDeskTimerRef = React.useRef<number | null>(null);

  const handleDownloadMonthlyReportPdf = React.useCallback(
    (report: MonthlyReport) => {
      const rawUrl = String(report.reportPdfUrl || '').trim();
      const safeFileName = (report.reportPdfFileName || `Monthly_Report_${report.studentName || 'Student'}_${report.month || 'Report'}.pdf`)
        .replace(/[<>:"/\\|?*]+/g, '_');
      const isSafeUrl =
        Boolean(rawUrl) &&
        (/^(https?:\/\/|\/|\.\/|blob:|data:application\/pdf)/i.test(rawUrl));
      const targetUrl = isSafeUrl ? rawUrl : './Monthly Report.pdf';

      try {
        const a = document.createElement('a');
        a.href = targetUrl;
        a.download = safeFileName.toLowerCase().endsWith('.pdf') ? safeFileName : `${safeFileName}.pdf`;
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch {
        setSelectedReportForPdf(report);
      }
    },
    []
  );

  const markDeskCopied = React.useCallback((slug: string) => {
    setCopiedDeskSlug(slug);
    if (copiedDeskTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(copiedDeskTimerRef.current);
    }
    if (typeof window !== 'undefined') {
      copiedDeskTimerRef.current = window.setTimeout(() => {
        setCopiedDeskSlug((prev) => (prev === slug ? null : prev));
        copiedDeskTimerRef.current = null;
      }, 2200);
    }
  }, []);

  React.useEffect(() => {
    return () => {
      if (copiedDeskTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(copiedDeskTimerRef.current);
      }
    };
  }, []);

  const {
    deskContextMenu,
    menuCoords,
    menuRef,
    closeMenu,
    handleCopyDeskLinkFromMenu,
    handleJumpToDeskHeader,
    handleShareDeskLinkFromMenu,
    handleJumpToTopFromMenu,
    deskContextHandlers,
  } = useDeskContextMenu({
    role: 'parent',
    showToast,
    onDeskCopied: markDeskCopied,
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const pendingDrawerNavRef = React.useRef<{ tab: ParentDeskTab; slug: string; scrollToPanel: boolean } | null>(null);

  const focusAndScrollDeskPanel = React.useCallback((slug: string) => {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !slug) return;
    scrollToDashboardDesk(slug, { highlight: true, behavior: 'smooth', maxWaitMs: 2500 });
    window.setTimeout(() => {
      const el = document.querySelector(`[data-desk-panel="${slug}"]`) as HTMLElement | null;
      if (el) {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        try {
          el.focus({ preventScroll: true });
        } catch {
          // ignore focus restrictions
        }
      }
    }, 180);
  }, []);

  React.useEffect(() => {
    if (activeDesk && activeDesk !== internalActiveTab) {
      setInternalActiveTab(activeDesk);
    }
  }, [activeDesk]);

  const selectDesk = React.useCallback(
    (tab: ParentDeskTab, options?: { fromDrawer?: boolean; scrollToPanel?: boolean }) => {
      const slug = PARENT_DESK_TO_SLUG[tab];
      const shouldScroll = Boolean(options?.fromDrawer || options?.scrollToPanel);

      if (options?.fromDrawer || isDrawerOpen) {
        pendingDrawerNavRef.current = { tab, slug, scrollToPanel: shouldScroll };
      }

      setInternalActiveTab(tab);
      onDeskChange?.(tab);
      pushDeepLinkState(
        {
          dashboard: 'parent',
          desk: slug,
        },
        true
      );

      if (options?.fromDrawer || isDrawerOpen) {
        if (typeof window !== 'undefined') {
          window.requestAnimationFrame(() => {
            setIsDrawerOpen(false);
            if (tab === activeTab) {
              pendingDrawerNavRef.current = null;
              if (shouldScroll) {
                focusAndScrollDeskPanel(slug);
              }
            }
          });
        } else {
          setIsDrawerOpen(false);
        }
      } else if (shouldScroll) {
        focusAndScrollDeskPanel(slug);
      }
    },
    [onDeskChange, isDrawerOpen, activeTab, focusAndScrollDeskPanel]
  );

  React.useEffect(() => {
    const pending = pendingDrawerNavRef.current;
    if (!pending) return;
    if (activeTab === pending.tab) {
      pendingDrawerNavRef.current = null;
      setIsDrawerOpen(false);
      if (pending.scrollToPanel) {
        focusAndScrollDeskPanel(pending.slug);
      }
    }
  }, [activeTab, focusAndScrollDeskPanel]);

  const setActiveTab = React.useCallback(
    (tab: ParentDeskTab) => {
      selectDesk(tab);
    },
    [selectDesk]
  );

  const handleCopyParentDeskLink = async (targetTab: ParentDeskTab = activeTab) => {
    const slug = PARENT_DESK_TO_SLUG[targetTab];
    const url = buildCanonicalDeskShareUrl('parent', targetTab);
    await copyTextToClipboard(url);
    pushDeepLinkState({
      dashboard: 'parent',
      desk: slug,
    }, true);
    markDeskCopied(slug);
    showToast('success', 'Desk link copied', 'Desk Link Copied');
  };

  const [parentRegsVersion, setParentRegsVersion] = useState(0);

  const matchedParentReg = React.useMemo(() => {
    const normEmail = (currentUser?.email || '').trim().toLowerCase();
    try {
      const raw = safeStorage.getItem('ador_parent_registrations') || localStorage.getItem('ador_parent_registrations');
      if (!raw) return null;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return null;
      return (
        list.find((p: any) => {
          if (!p) return false;
          const pEmail = String(p.email || '').trim().toLowerCase();
          if (normEmail) return pEmail === normEmail;
          return Boolean(currentUser?.id && p.id === currentUser.id);
        }) || null
      );
    } catch {
      return null;
    }
  }, [currentUser?.id, currentUser?.email, currentUser?.avatarUrl, parentRegsVersion]);

  // Dynamic Parent Information (Adapting strictly to registration and active account)
  const parentDisplayName = currentUser?.name || matchedParentReg?.parentFullName || 'Registered Parent';
  const parentDisplayEmail = currentUser?.email || matchedParentReg?.email || '';
  const normalizedParentEmail = parentDisplayEmail.trim().toLowerCase();
  const parentDisplayPhone = currentUser?.phone || matchedParentReg?.phoneNumber1 || '';

  // Custom Inquiry State
  const [customInquiryText, setCustomInquiryText] = useState('');
  
  // Payment Form State (Multichannel: CBE, Telebirr, BOA)
  const [paymentMonth, setPaymentMonth] = useState('First Month (Meskerem / Month 1)');
  const [studentName, setStudentName] = useState(() => {
    return matchedParentReg?.studentFullName || '';
  });
  const [paymentMethod, setPaymentMethod] = useState<'Commercial Bank of Ethiopia (CBE)' | 'Telebirr' | 'Bank of Abyssinia (BOA)'>('Commercial Bank of Ethiopia (CBE)');
  const [amount, setAmount] = useState('4500');
  const [reference, setReference] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Direct Tutor Request Form State
  const [reqStudentName, setReqStudentName] = useState('');
  const [reqGradeLevel, setReqGradeLevel] = useState('Grade 8');
  const [reqSubjects, setReqSubjects] = useState('Mathematics & General Science');
  const [reqCurriculumBranch, setReqCurriculumBranch] = useState<'national' | 'international'>('national');
  const [reqCurriculum, setReqCurriculum] = useState('National Ethiopian Curriculum (Grades KG–12)');
  const [reqSchedule, setReqSchedule] = useState('');
  const [reqLocation, setReqLocation] = useState('');
  const [reqBudget, setReqBudget] = useState('');
  const [reqCurriculumType, setReqCurriculumType] = useState<'national' | 'international'>('national');
  const [reqSelectedIntlId, setReqSelectedIntlId] = useState<string>('british_cambridge');
  const [reqLandmark, setReqLandmark] = useState('');
  const [reqGenderPref, setReqGenderPref] = useState<'Both / No Preference' | 'Male' | 'Female'>('Both / No Preference');
  const [reqNotes, setReqNotes] = useState('');
  const [reqSpecialNeedsActive, setReqSpecialNeedsActive] = useState<boolean>(false);
  const [reqSpecialNeedsTypes, setReqSpecialNeedsTypes] = useState<string[]>([]);
  const [reqSpecialNeedsCustomText, setReqSpecialNeedsCustomText] = useState<string>('');
  const [reqSelectedServices, setReqSelectedServices] = useState<string[]>(['ከኬጂ-ዩንቨርስቲ ለመደበኛ ካሪኩለም']);
  const [nationalCurriculumGrade, setNationalCurriculumGrade] = useState('Grade 8');
  const [intlCurriculumName, setIntlCurriculumName] = useState('British / Cambridge International');
  const [intlCurriculumGradeText, setIntlCurriculumGradeText] = useState('');
  const [nationalExamGrade, setNationalExamGrade] = useState('Grade 8');
  const [checkpointIntlName, setCheckpointIntlName] = useState('British / Cambridge International');
  const [checkpointGradeText, setCheckpointGradeText] = useState('');
  const [reqDeliveryMode, setReqDeliveryMode] = useState<string>('In-Person / Physical: Tutors go to the student\'s home');
  const [reqCustomLanguageText, setReqCustomLanguageText] = useState<string>('');
  const [reqCustomUnlistedServiceText, setReqCustomUnlistedServiceText] = useState<string>('');
  const toggleReqServiceItem = (item: string) => {
    setReqSelectedServices(prev => 
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);
  const [parentTutorRequests, setParentTutorRequests] = useState<any[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_parent_tutoring_requests') || localStorage.getItem('ador_parent_tutoring_requests');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter((r: any) => r && !isRecordDeletedByMap(r, deletedMap)) : [];
    } catch {
      return [];
    }
  });

  // Bank Info Copy helper
  const [copiedBank, setCopiedBank] = useState<string | null>(null);

  // Parent Feedback State for reports & In-Place Decline Prompt State
  const [feedbackTexts, setFeedbackTexts] = useState<Record<string, string>>({});
  const [activeInlineDeclineId, setActiveInlineDeclineId] = useState<string | null>(null);
  const [inlineDeclineError, setInlineDeclineError] = useState<Record<string, string>>({});
  const [declineConfirmedBannerId, setDeclineConfirmedBannerId] = useState<string | null>(null);

  // Mandatory Decline Reason Modal State (fallback)
  const [declineModalReport, setDeclineModalReport] = useState<MonthlyReport | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [declineError, setDeclineError] = useState('');

  // Support inquiry state
  const [inquirySubject, setInquirySubject] = useState('Session Rescheduling');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySent, setInquirySent] = useState(false);

  // Profile Picture & Password Management — Bound directly to centralized parent record across all photo aliases
  const lastLocalAvatarRef = React.useRef<{ url: string; ts: number }>({ url: '', ts: 0 });
  const resolveParentAvatarSync = React.useCallback((): string => {
    return pickProfilePhotoFromRecord(matchedParentReg) || pickProfilePhotoFromRecord(currentUser);
  }, [currentUser, matchedParentReg]);

  const [parentAvatar, setParentAvatar] = useState<string>(() => resolveParentAvatarSync());
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  React.useEffect(() => {
    const propUpdatedAt = Number((matchedParentReg as any)?.updatedAt || 0);
    if (lastLocalAvatarRef.current.url && lastLocalAvatarRef.current.ts > propUpdatedAt) {
      return;
    }
    const syncCandidate = resolveParentAvatarSync();
    if (syncCandidate && syncCandidate !== parentAvatar) {
      setParentAvatar(syncCandidate);
    }
  }, [currentUser, matchedParentReg, parentAvatar, resolveParentAvatarSync]);

  // Real-time Synchronized Daily Attendance Logs, Parent Inquiries & Parent Profile State
  const [dailyAttendanceLogs, setDailyAttendanceLogs] = useState<any[]>(() => {
    try {
      const saved = safeStorage.getItem('ador_daily_attendance_logs') || localStorage.getItem('ador_daily_attendance_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [parentAttendanceNoteById, setParentAttendanceNoteById] = useState<Record<string, string>>({});
  const [syncingAttendanceIds, setSyncingAttendanceIds] = useState<Record<string, boolean>>({});
  const pendingAttendanceIdsRef = React.useRef<Set<string>>(new Set());
  const dailyAttendanceLogsRef = React.useRef<any[]>(dailyAttendanceLogs);
  dailyAttendanceLogsRef.current = dailyAttendanceLogs;
  const [attendanceStatusFilter, setAttendanceStatusFilter] = useState<'all' | 'pending' | 'approved' | 'declined'>('all');
  const [parentInquiries, setParentInquiries] = useState<any[]>(() => {
    const deletedMap = getPersistedDeletedIds();
    try {
      const saved = safeStorage.getItem('ador_parent_inquiries') || localStorage.getItem('ador_parent_inquiries');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed)
        ? parsed.filter((q: any) => q && q.id !== 'inq-101' && q.id !== 'inq-102' && !isRecordDeletedByMap(q, deletedMap))
        : [];
    } catch {
      return [];
    }
  });

  React.useEffect(() => {
    const refreshLogs = () => {
      setParentRegsVersion((v) => v + 1);
      const deletedMap = getPersistedDeletedIds();
      try {
        const saved = safeStorage.getItem('ador_daily_attendance_logs') || localStorage.getItem('ador_daily_attendance_logs');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setDailyAttendanceLogs(parsed.filter((l: any) => l && !isRecordDeletedByMap(l, deletedMap)));
        }
      } catch {
        // Ignore parse error
      }
      try {
        const savedInq = safeStorage.getItem('ador_parent_inquiries') || localStorage.getItem('ador_parent_inquiries');
        if (savedInq) {
          const parsedInq = JSON.parse(savedInq);
          if (Array.isArray(parsedInq)) {
            setParentInquiries(
              parsedInq.filter((q: any) => q && q.id !== 'inq-101' && q.id !== 'inq-102' && !isRecordDeletedByMap(q, deletedMap))
            );
          }
        }
      } catch {}
      try {
        const savedReqs = safeStorage.getItem('ador_parent_tutoring_requests') || localStorage.getItem('ador_parent_tutoring_requests');
        if (savedReqs) {
          const parsedReqs = JSON.parse(savedReqs);
          if (Array.isArray(parsedReqs)) setParentTutorRequests(parsedReqs);
        }
      } catch {}
    };
    const unsub = syncManager.subscribe((event) => {
      const deletedMap = getPersistedDeletedIds();
      if (event.key === 'ador_parent_registrations') {
        setParentRegsVersion((v) => v + 1);
      } else if (event.key === 'ador_daily_attendance_logs' && Array.isArray(event.value)) {
        setDailyAttendanceLogs(event.value.filter((l: any) => l && !isRecordDeletedByMap(l, deletedMap)));
      } else if (event.key === 'ador_parent_inquiries' && Array.isArray(event.value)) {
        setParentInquiries(
          event.value.filter((q: any) => q && q.id !== 'inq-101' && q.id !== 'inq-102' && !isRecordDeletedByMap(q, deletedMap))
        );
      } else if (event.key === 'ador_parent_tutoring_requests' && Array.isArray(event.value)) {
        setParentTutorRequests(event.value);
      } else if (event.key === '*') {
        refreshLogs();
      }
    });
    window.addEventListener('storage', refreshLogs);
    window.addEventListener('ador_storage_updated', refreshLogs);
    window.addEventListener('ador_attendance_updated', refreshLogs);
    window.addEventListener('ador_inquiries_updated', refreshLogs);
    return () => {
      unsub();
      window.removeEventListener('storage', refreshLogs);
      window.removeEventListener('ador_storage_updated', refreshLogs);
      window.removeEventListener('ador_attendance_updated', refreshLogs);
      window.removeEventListener('ador_inquiries_updated', refreshLogs);
    };
  }, []);

  const persistParentPhotoState = React.useCallback(
    async (photoUrl: string, nowTs: number, commitServer: boolean) => {
      const parentId = currentUser?.id || matchedParentReg?.id || '';
      if (!parentId && !normalizedParentEmail) return;
      try {
        const matchesParent = (p: any) => {
          if (!p) return false;
          const pEmail = String(p.email || '').trim().toLowerCase();
          if (normalizedParentEmail && pEmail) return pEmail === normalizedParentEmail;
          if (normalizedParentEmail && !pEmail) return false;
          return Boolean(parentId && p.id === parentId);
        };

        const rawRegs = safeStorage.getItem('ador_parent_registrations') || localStorage.getItem('ador_parent_registrations');
        const list = rawRegs ? JSON.parse(rawRegs) : [];
        let updatedList: any[] = Array.isArray(list) ? list : [];
        let foundInList = false;
        let mutatedParent: any = null;
        updatedList = updatedList.map((p: any) => {
          if (matchesParent(p)) {
            foundInList = true;
            mutatedParent = applyProfilePhotoToRecord(p, photoUrl, nowTs);
            return mutatedParent;
          }
          return p;
        });
        if (!foundInList && matchedParentReg) {
          mutatedParent = applyProfilePhotoToRecord(matchedParentReg as any, photoUrl, nowTs);
          updatedList.unshift(mutatedParent);
        }
        if (updatedList.length > 0) {
          safeStorage.setItem('ador_parent_registrations', JSON.stringify(updatedList));
          syncManager.broadcast('ador_parent_registrations', updatedList, false);
        }

        const rawPending = safeStorage.getItem('ador_pending_registrations_v1');
        if (rawPending) {
          const pendingList = JSON.parse(rawPending);
          if (Array.isArray(pendingList)) {
            const nextPending = pendingList.map((p: any) =>
              matchesParent(p) ? applyProfilePhotoToRecord(p, photoUrl, nowTs) : p
            );
            safeStorage.setItem('ador_pending_registrations_v1', JSON.stringify(nextPending));
          }
        }

        if (commitServer && mutatedParent) {
          await syncManager
            .commitStateMutationToServer({
              parents: [mutatedParent],
              parentRegistrations: [mutatedParent],
            })
            .catch(() => {});
        }
      } catch {}

      if (onUpdateCurrentUser) {
        onUpdateCurrentUser({ avatarUrl: photoUrl });
      }
    },
    [currentUser?.id, matchedParentReg, normalizedParentEmail, onUpdateCurrentUser]
  );

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const parentId = currentUser?.id || matchedParentReg?.id || '';
    if (!parentId) return;
    const uploaded = await processProfilePhotoUpload(file, {
      role: 'parent',
      entityId: parentId,
      email: normalizedParentEmail,
      previousUrl: parentAvatar,
      maxDim: 400,
      quality: 0.75,
      onPreviewReady: (previewUrl, ts) => {
        lastLocalAvatarRef.current = { url: previewUrl, ts };
        setParentAvatar(previewUrl);
        void persistParentPhotoState(previewUrl, ts, false);
      },
    });
    if (!uploaded) return;

    lastLocalAvatarRef.current = { url: uploaded.finalUrl, ts: uploaded.updatedAt };
    setParentAvatar(uploaded.finalUrl);
    await persistParentPhotoState(uploaded.finalUrl, uploaded.updatedAt, true);
    showToast('success', cardTr.photoUpdatedSuccess || (language === 'am' ? 'የመለያ ፎቶ በተሳካ ሁኔታ ተዘምኗል!' : 'Profile photo updated successfully!'));
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBank(key);
    showToast('info', `Copied ${text} to clipboard!`);
    setTimeout(() => setCopiedBank(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setReceiptFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptPreview(typeof reader.result === 'string' ? reader.result : '');
      };
      reader.onerror = () => {
        setReceiptPreview('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateSampleReceipt = () => {
    const randomRef = 'CBE-' + Math.floor(100000000 + Math.random() * 900000000);
    setReference(randomRef);
    const sampleSlip = createReceiptPlaceholder('cbe', randomRef, amount || '4,500.00', studentName || parentDisplayName || 'Registered Student', paymentMonth);
    setReceiptPreview(sampleSlip);
    showToast('success', 'Generated realistic CBE digital transaction receipt slip!');
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      showToast('error', 'Please provide the student name.');
      return;
    }
    if (!receiptPreview && !reference.trim()) {
      showToast('error', 'Please attach a receipt screenshot or enter a valid transaction reference.');
      return;
    }
    const finalReceiptUrl = receiptPreview || '';

    setIsSubmitting(true);
    try {
      const activeParentId = currentUser?.id ? String(currentUser.id).trim() : (matchedParentReg?.id || '');
      await Promise.resolve(
        onAddPayment({
          parentId: activeParentId,
          parentName: parentDisplayName,
          parentEmail: parentDisplayEmail,
          studentName,
          month: paymentMonth,
          method: paymentMethod,
          reference: reference || ('TXN-' + Math.floor(100000000 + Math.random() * 900000000)),
          amount: parseFloat(amount) || 4500,
          screenshotUrl: finalReceiptUrl,
        })
      );
      setReference('');
      setReceiptFile(null);
      setReceiptPreview(null);
      showToast('success', 'Receipt uploaded successfully! Under review by Ador Administration.', 'Receipt Submitted');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to submit payment receipt to the server.', 'Submission Failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDecisionSubmit = (reportId: string, decision: 'accepted' | 'declined') => {
    if (decision === 'declined') {
      const currentReason = (feedbackTexts[reportId] || '').trim();
      if (currentReason.length >= 4) {
        onParentDecision(reportId, 'declined', currentReason);
        setActiveInlineDeclineId(null);
        setInlineDeclineError(prev => ({ ...prev, [reportId]: '' }));
        setDeclineConfirmedBannerId(reportId);
        showToast('info', 'Monthly evaluation report declined in-place with your feedback. Status updated immediately.', 'Report Declined');
      } else {
        setActiveInlineDeclineId(reportId);
        setInlineDeclineError(prev => ({
          ...prev,
          [reportId]: 'Please enter or select your reason for declining below, then click "Confirm Decline Report".',
        }));
      }
      return;
    }
    const feedback = feedbackTexts[reportId] || '';
    onParentDecision(reportId, 'accepted', feedback);
    setActiveInlineDeclineId(null);
    showToast('success', 'Monthly progress report approved and signed off.', 'Report Accepted');
  };

  const handleInitiateDecline = (report: MonthlyReport) => {
    setActiveInlineDeclineId(report.id);
    setDeclineReason(feedbackTexts[report.id] || '');
    setDeclineError('');
  };

  const handleConfirmDecline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!declineReason.trim()) {
      setDeclineError('Reason for declining this report is mandatory. Please explain the discrepancy (e.g. wrong hours recorded, tutor missed sessions, topics incomplete).');
      return;
    }
    if (declineReason.trim().length < 6) {
      setDeclineError('Please provide a specific reason (at least 6 characters).');
      return;
    }
    if (declineModalReport) {
      onParentDecision(declineModalReport.id, 'declined', declineReason.trim());
      setFeedbackTexts(prev => ({ ...prev, [declineModalReport.id]: declineReason.trim() }));
      showToast('info', 'Report decline recorded with your mandatory dispute explanation. Ador administration will arbitrate.', 'Report Disputed');
      setDeclineModalReport(null);
      setDeclineReason('');
      setDeclineError('');
    }
  };

  const handleSendInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryMessage.trim()) return;
    const finalSubject = inquirySubject === 'Custom' ? (customInquiryText.trim() || 'Custom Inquiry') : inquirySubject;

    try {
      const existing = safeStorage.getItem('ador_parent_inquiries') || localStorage.getItem('ador_parent_inquiries');
      const list = existing ? JSON.parse(existing) : [];
      const nowTs = Date.now();
      const newInquiry = {
        id: 'inq-' + nowTs,
        parentId: currentUser?.id || matchedParentReg?.id || '',
        parentName: parentDisplayName || currentUser?.name || 'Parent User',
        parentEmail: parentDisplayEmail || currentUser?.email || '',
        parentPhone: parentDisplayPhone || '',
        studentName: matchedParentReg?.studentFullName || 'Student Session',
        date: new Date().toISOString().split('T')[0],
        submittedAt: new Date().toISOString(),
        subject: finalSubject,
        message: inquiryMessage.trim(),
        status: 'new',
        updatedAt: nowTs,
      };
      const updated = [newInquiry, ...(Array.isArray(list) ? list : [])];
      await syncManager.commitStateMutationToServer({ parentInquiries: updated });
      safeStorage.setItem('ador_parent_inquiries', JSON.stringify(updated));
      setParentInquiries(updated);
      syncManager.broadcast('ador_parent_inquiries', updated, false);
      window.dispatchEvent(new Event('ador_inquiries_updated'));

      setInquirySent(true);
      showToast('success', `${cardTr.inquiryDispatchedBtn || 'Your inquiry has been sent to Ador Center coordination desk.'} [${finalSubject}]`, 'Message Sent');
      setTimeout(() => {
        setInquiryMessage('');
        setCustomInquiryText('');
        setInquirySent(false);
      }, 2500);
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save inquiry to the database.', 'Database Save Failed');
    }
  };

  const handleDirectTutorRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedStudentName = reqStudentName.trim();
    const trimmedSubjects = reqSubjects.trim();
    if (!trimmedStudentName || !trimmedSubjects) {
      showToast('error', 'Please provide student name and requested subjects.', 'Missing Information');
      return;
    }
    setIsSubmittingReq(true);

    const nowTs = Date.now();
    const uniqueReqId = `req-tutor-${nowTs}-${Math.random().toString(36).slice(2, 7)}`;
    const resolvedParentId =
      normalizeSequentialId(matchedParentReg?.id || currentUser?.id, 'AP') ||
      matchedParentReg?.id ||
      currentUser?.id ||
      'AP001';

    const newRequest = {
      id: uniqueReqId,
      parentId: resolvedParentId,
      parentName: parentDisplayName,
      parentEmail: parentDisplayEmail,
      parentPhone: parentDisplayPhone,
      studentName: trimmedStudentName,
      studentFullName: trimmedStudentName,
      grade: reqGradeLevel,
      gradeLevel: reqGradeLevel,
      subjects: trimmedSubjects,
      curriculum: reqCurriculum,
      curriculumBranch: reqCurriculumBranch,
      selectedServices: Array.isArray(reqSelectedServices) ? [...reqSelectedServices] : [],
      preferredSchedule: reqSchedule.trim(),
      schedule: reqSchedule.trim(),
      location: reqLocation.trim(),
      budget: reqBudget.trim(),
      landmark: reqLandmark.trim(),
      genderPreference: reqGenderPref,
      nationalCurriculumGrade: nationalCurriculumGrade,
      intlCurriculumName: intlCurriculumName,
      intlCurriculumGradeText: intlCurriculumGradeText,
      nationalExamGrade: nationalExamGrade,
      checkpointIntlName: checkpointIntlName,
      checkpointGradeText: checkpointGradeText,
      internationalCurriculum: intlCurriculumName || checkpointIntlName,
      internationalGrades: intlCurriculumGradeText || checkpointGradeText,
      internationalExamGrade: checkpointGradeText || nationalExamGrade,
      customUnlistedServiceText: reqCustomUnlistedServiceText.trim(),
      notes: reqNotes.trim(),
      additionalNotes: reqNotes.trim(),
      specialNeedsTypes: reqSpecialNeedsActive ? reqSpecialNeedsTypes : [],
      specialNeedsCustomText: reqSpecialNeedsActive ? reqSpecialNeedsCustomText.trim() : '',
      customLanguageText: reqCustomLanguageText.trim(),
      deliveryMode: reqDeliveryMode,
      submittedAt: new Date(nowTs).toISOString(),
      createdAt: nowTs,
      updatedAt: nowTs,
      status: 'pending',
    };

    const mergeRequestsAppendOnly = (lists: any[][]): any[] => {
      const deletedMap = getPersistedDeletedIds();
      const byId = new Map<string, any>();
      for (const arr of lists) {
        if (!Array.isArray(arr)) continue;
        for (const item of arr) {
          if (!item || typeof item !== 'object' || !item.id) continue;
          if (isRecordDeletedByMap(item, deletedMap)) continue;
          const k = String(item.id).trim();
          if (!k) continue;
          const prev = byId.get(k);
          if (!prev) {
            byId.set(k, item);
          } else {
            const prevTs = Math.max(Number(prev.updatedAt || 0), Number(prev.createdAt || 0));
            const nextTs = Math.max(Number(item.updatedAt || 0), Number(item.createdAt || 0));
            byId.set(k, nextTs >= prevTs ? { ...prev, ...item } : { ...item, ...prev });
          }
        }
      }
      const getTs = (rec: any) => {
        const c = Number(rec?.createdAt || 0);
        const u = Number(rec?.updatedAt || 0);
        const s = typeof rec?.submittedAt === 'string' && rec.submittedAt ? Date.parse(rec.submittedAt) : 0;
        return Math.max(Number.isFinite(c) ? c : 0, Number.isFinite(u) ? u : 0, Number.isFinite(s) ? s : 0);
      };
      return Array.from(byId.values()).sort((a, b) => getTs(b) - getTs(a));
    };

    try {
      const existingRaw = safeStorage.getItem('ador_parent_tutoring_requests') || localStorage.getItem('ador_parent_tutoring_requests');
      const parsedExisting = existingRaw ? JSON.parse(existingRaw) : [];
      const optimisticList = mergeRequestsAppendOnly([[newRequest], parentTutorRequests, Array.isArray(parsedExisting) ? parsedExisting : []]);

      // Apply optimistically right away so Parent Dashboard history updates instantly
      safeStorage.setItem('ador_parent_tutoring_requests', JSON.stringify(optimisticList));
      try {
        localStorage.setItem('ador_parent_tutoring_requests', JSON.stringify(optimisticList));
      } catch {}
      setParentTutorRequests(optimisticList);
      syncManager.broadcast('ador_parent_tutoring_requests', optimisticList, false);
      window.dispatchEvent(new CustomEvent('ador_parent_request_submitted', { detail: newRequest }));
      window.dispatchEvent(new Event('ador_storage_updated'));

      // Commit strictly the new request record to WordPress (append-only merge on server)
      const serverResp: any = await syncManager.commitStateMutationToServer({
        parentTutorRequests: [newRequest],
      });
      const serverReqs = Array.isArray(serverResp?.parentTutorRequests) ? serverResp.parentTutorRequests : [];
      const finalMerged = mergeRequestsAppendOnly([[newRequest], serverReqs, optimisticList]);

      safeStorage.setItem('ador_parent_tutoring_requests', JSON.stringify(finalMerged));
      try {
        localStorage.setItem('ador_parent_tutoring_requests', JSON.stringify(finalMerged));
      } catch {}
      setParentTutorRequests(finalMerged);
      syncManager.broadcast('ador_parent_tutoring_requests', finalMerged, false);
      window.dispatchEvent(new Event('ador_storage_updated'));

      setReqStudentName('');
      setReqNotes('');
      setReqLandmark('');
      setReqSpecialNeedsActive(false);
      setReqSpecialNeedsTypes([]);
      setReqSpecialNeedsCustomText('');
      showToast('success', 'Your direct tutor request has been dispatched to the Admin "Parents Requesting Tutor Desk"! An advisor will assign a vetted educator shortly.', 'Tutor Request Received');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save tutor request to the database.', 'Database Save Failed');
    } finally {
      setIsSubmittingReq(false);
    }
  };

  const myTutorRequests = React.useMemo(() => {
    const deletedMap = getPersistedDeletedIds();
    const candidateIds = new Set<string>();
    const addCandidateId = (val?: string) => {
      const clean = String(val || '').trim().toLowerCase();
      if (!clean) return;
      candidateIds.add(clean);
      const norm = (normalizeSequentialId(val, 'AP') || '').trim().toLowerCase();
      if (norm) candidateIds.add(norm);
    };
    addCandidateId(currentUser?.id);
    addCandidateId(matchedParentReg?.id);

    const candidateEmails = new Set<string>();
    if (normalizedParentEmail) candidateEmails.add(normalizedParentEmail);
    const regEmail = String(matchedParentReg?.email || '').trim().toLowerCase();
    if (regEmail) candidateEmails.add(regEmail);

    const filtered = (Array.isArray(parentTutorRequests) ? parentTutorRequests : []).filter((reqItem) => {
      if (!reqItem || typeof reqItem !== 'object') return false;
      if (isRecordDeletedByMap(reqItem, deletedMap)) return false;
      const reqPid = String(reqItem.parentId || '').trim().toLowerCase();
      const reqNormPid = (normalizeSequentialId(reqItem.parentId, 'AP') || '').trim().toLowerCase();
      const reqEmail = String(reqItem.parentEmail || reqItem.email || '').trim().toLowerCase();
      return (
        (reqPid && candidateIds.has(reqPid)) ||
        (reqNormPid && candidateIds.has(reqNormPid)) ||
        (reqEmail && candidateEmails.has(reqEmail))
      );
    });

    const getReqTs = (rec: any): number => {
      const c = Number(rec?.createdAt || 0);
      const u = Number(rec?.updatedAt || 0);
      const s = typeof rec?.submittedAt === 'string' && rec.submittedAt ? Date.parse(rec.submittedAt) : 0;
      return Math.max(Number.isFinite(c) ? c : 0, Number.isFinite(u) ? u : 0, Number.isFinite(s) ? s : 0);
    };
    return [...filtered].sort((a, b) => getReqTs(b) - getReqTs(a));
  }, [parentTutorRequests, currentUser?.id, matchedParentReg?.id, matchedParentReg?.email, normalizedParentEmail]);

  const parentOwnStudents = React.useMemo(() => {
    const list: { name: string; grade: string }[] = [];
    if (matchedParentReg?.studentFullName) {
      const gradeStr = Array.isArray(matchedParentReg.studentGradeLevel)
        ? matchedParentReg.studentGradeLevel.join(', ')
        : matchedParentReg.studentGradeLevel || 'Registered Student';
      list.push({ name: matchedParentReg.studentFullName, grade: gradeStr });
    }
    if (Array.isArray((matchedParentReg as any)?.students)) {
      (matchedParentReg as any).students.forEach((st: any) => {
        const sName = st?.studentFullName || st?.name;
        if (sName && !list.some((s) => s.name.toLowerCase() === String(sName).trim().toLowerCase())) {
          list.push({ name: String(sName).trim(), grade: st?.gradeLevel || st?.grade || 'Registered Student' });
        }
      });
    }
    myTutorRequests.forEach((reqItem) => {
      if (
        reqItem.studentName &&
        !list.some((s) => s.name.toLowerCase() === String(reqItem.studentName).trim().toLowerCase())
      ) {
        list.push({ name: reqItem.studentName, grade: reqItem.gradeLevel || 'Student' });
      }
    });
    return list;
  }, [matchedParentReg, myTutorRequests]);

  const resolvedPayments = React.useMemo(() => {
    const deletedMap = getPersistedDeletedIds();
    const isGenuineTuition = (p: any) => {
      if (!p || typeof p !== 'object') return false;
      const pid = String(p.id || '').trim();
      if (!pid) return false;
      if (isRecordDeletedByMap(p, deletedMap)) return false;
      const m = String(p.month || '').trim().toLowerCase();
      const notes = String(p.adminNotes || '').trim().toLowerCase();
      return (
        m !== 'initial placement' &&
        !m.includes('initial placement') &&
        !notes.startsWith('19-point intake for ') &&
        !/^pay-AP\d+$/i.test(pid)
      );
    };

    const byId = new Map<string, PaymentRecord>();
    try {
      const saved = safeStorage.getItem('ador_payments');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          parsed.forEach((p: any) => {
            if (isGenuineTuition(p)) {
              byId.set(String(p.id).trim(), p);
            }
          });
        }
      }
    } catch {}

    if (Array.isArray(payments)) {
      payments.forEach((p: any) => {
        if (isGenuineTuition(p)) {
          const pid = String(p.id).trim();
          const prev = byId.get(pid);
          byId.set(pid, prev ? { ...prev, ...p } : p);
        }
      });
    }

    return Array.from(byId.values()).sort((a: any, b: any) => {
      const aTs = Math.max(Number(a?.createdAt || 0), Number(a?.updatedAt || 0), Date.parse(a?.date || '') || 0);
      const bTs = Math.max(Number(b?.createdAt || 0), Number(b?.updatedAt || 0), Date.parse(b?.date || '') || 0);
      return bTs - aTs;
    });
  }, [payments]);

  const myPayments = React.useMemo(() => {
    const candidateParentIds = new Set<string>();
    const currentIdClean = String(currentUser?.id || '').trim().toLowerCase();
    const matchedRegIdClean = String(matchedParentReg?.id || '').trim().toLowerCase();
    if (currentIdClean) candidateParentIds.add(currentIdClean);
    if (matchedRegIdClean) candidateParentIds.add(matchedRegIdClean);

    const cleanEmail = normalizedParentEmail;
    const cleanName = parentDisplayName.trim().toLowerCase();

    return resolvedPayments.filter((p) => {
      if (!p) return false;
      const pParentId = String(p.parentId || '').trim().toLowerCase();
      const pEmail = String(p.parentEmail || '').trim().toLowerCase();
      const pParentName = String(p.parentName || '').trim().toLowerCase();
      const pStudentName = String(p.studentName || '').trim().toLowerCase();

      if (cleanEmail && pEmail) return pEmail === cleanEmail;
      const matchId = Boolean(pParentId && candidateParentIds.has(pParentId));
      const matchEmail = Boolean(cleanEmail && pEmail && pEmail === cleanEmail);
      const matchName = Boolean(!pEmail && !pParentId && cleanName && pParentName === cleanName);
      const matchStudent = Boolean(!pEmail && !pParentId && studentName.trim() && pStudentName === studentName.trim().toLowerCase());

      return Boolean(matchId || matchEmail || matchName || matchStudent);
    });
  }, [resolvedPayments, currentUser?.id, matchedParentReg?.id, normalizedParentEmail, parentDisplayName, studentName]);

  const myReports = React.useMemo(() => {
    const candidateParentIds = new Set<string>();
    const addCandidateId = (rawId?: string) => {
      const clean = String(rawId || '').trim().toLowerCase();
      if (!clean) return;
      candidateParentIds.add(clean);
      const digits = clean.match(/(\d+)$/)?.[1];
      if (digits) {
        candidateParentIds.add(`ap${digits.padStart(3, '0')}`);
        candidateParentIds.add(`ap-${digits.padStart(3, '0')}`);
      }
    };
    addCandidateId(currentUser?.id);
    addCandidateId(matchedParentReg?.id);

    const candidateEmails = new Set<string>();
    if (normalizedParentEmail) candidateEmails.add(normalizedParentEmail);
    const matchedRegEmail = String(matchedParentReg?.email || '').trim().toLowerCase();
    if (matchedRegEmail) candidateEmails.add(matchedRegEmail);

    const filtered = reports.filter((r) => {
      if (!r) return false;
      const isDispatched = r.status === 'approved_for_parent' || r.status === 'dispatched_to_parent';
      if (!isDispatched) return false;
      const repEmail = String(r.parentEmail || '').trim().toLowerCase();
      const repTargetEmail = String((r as any).targetParentEmail || '').trim().toLowerCase();
      const repParentId = String((r as any).parentId || '').trim().toLowerCase();
      const repTargetParentId = String((r as any).targetParentId || '').trim().toLowerCase();
      const repStudentName = String(r.studentName || '').trim().toLowerCase();
      const targetRepEmail = repEmail || repTargetEmail;
      if (targetRepEmail && candidateEmails.size > 0) {
        return candidateEmails.has(targetRepEmail);
      }
      return Boolean(
        (repParentId && candidateParentIds.has(repParentId)) ||
          (repTargetParentId && candidateParentIds.has(repTargetParentId)) ||
          (!repParentId && !repTargetParentId && repStudentName && parentOwnStudents.some((s) => repStudentName === s.name.trim().toLowerCase()))
      );
    });

    return [...filtered].sort((a, b) => {
      const aTs = Math.max(
        Number((a as any).dispatchedAt || 0),
        Number((a as any).updatedAt || 0),
        a.adminApprovedDate ? Date.parse(a.adminApprovedDate) || 0 : 0,
        a.submittedDate ? Date.parse(a.submittedDate) || 0 : 0
      );
      const bTs = Math.max(
        Number((b as any).dispatchedAt || 0),
        Number((b as any).updatedAt || 0),
        b.adminApprovedDate ? Date.parse(b.adminApprovedDate) || 0 : 0,
        b.submittedDate ? Date.parse(b.submittedDate) || 0 : 0
      );
      return bTs - aTs;
    });
  }, [reports, normalizedParentEmail, currentUser?.id, matchedParentReg?.id, matchedParentReg?.email, parentOwnStudents]);

  const myAttendanceLogs = React.useMemo(() => {
    const candidateParentIds = new Set<string>();
    const addCandidateId = (rawId?: string) => {
      const clean = String(rawId || '').trim().toLowerCase();
      if (!clean) return;
      candidateParentIds.add(clean);
      const digits = clean.match(/(\d+)$/)?.[1];
      if (digits) {
        candidateParentIds.add(`ap${digits.padStart(3, '0')}`);
        candidateParentIds.add(`ap-${digits.padStart(3, '0')}`);
      }
    };
    addCandidateId(currentUser?.id);
    addCandidateId(matchedParentReg?.id);

    const candidateEmails = new Set<string>();
    if (normalizedParentEmail) candidateEmails.add(normalizedParentEmail);
    const matchedRegEmail = String(matchedParentReg?.email || '').trim().toLowerCase();
    if (matchedRegEmail) candidateEmails.add(matchedRegEmail);

    const matchesParentIdToken = (rawToken: string): boolean => {
      if (!rawToken) return false;
      if (candidateParentIds.has(rawToken)) return true;
      const digits = rawToken.match(/(\d+)$/)?.[1];
      if (digits) {
        return (
          candidateParentIds.has(`ap${digits.padStart(3, '0')}`) ||
          candidateParentIds.has(`ap-${digits.padStart(3, '0')}`)
        );
      }
      return false;
    };

    const filtered = dailyAttendanceLogs.filter((l) => {
      if (!l) return false;
      const dStatus = String((l as any).dispatchStatus || '').trim().toLowerCase();
      const isExplicitlyDispatched =
        dStatus === 'dispatched' ||
        Boolean(
          (l as any).dispatchedParentId ||
            (l as any).dispatchedParentEmail ||
            (l as any).dispatchedAt
        );
      if (!isExplicitlyDispatched) return false;

      const dispatchedIdRaw = String((l as any).dispatchedParentId || '').trim().toLowerCase();
      const fallbackParentIdRaw = !dispatchedIdRaw ? String(l.parentId || '').trim().toLowerCase() : '';
      const dispatchedEmailRaw = String((l as any).dispatchedParentEmail || '').trim().toLowerCase();
      const fallbackEmailRaw = !dispatchedEmailRaw ? String(l.parentEmail || '').trim().toLowerCase() : '';

      const matchId = matchesParentIdToken(dispatchedIdRaw || fallbackParentIdRaw);
      const targetEmail = dispatchedEmailRaw || fallbackEmailRaw;
      if (targetEmail && candidateEmails.size > 0) {
        return candidateEmails.has(targetEmail);
      }
      return matchId;
    });

    return [...filtered].sort((a, b) => {
      const aTs = Math.max(
        Number((a as any).dispatchedAt || 0),
        Number(a.updatedAt || 0),
        a.date ? Date.parse(a.date) || 0 : 0
      );
      const bTs = Math.max(
        Number((b as any).dispatchedAt || 0),
        Number(b.updatedAt || 0),
        b.date ? Date.parse(b.date) || 0 : 0
      );
      return bTs - aTs;
    });
  }, [dailyAttendanceLogs, normalizedParentEmail, currentUser?.id, matchedParentReg?.id, matchedParentReg?.email]);

  const getNormalizedParentAttendanceDecision = (log: any): 'approved' | 'declined' | 'pending' =>
    log?.parentConfirmationStatus === 'approved' || log?.parentConfirmationStatus === 'confirmed'
      ? 'approved'
      : log?.parentConfirmationStatus === 'declined'
      ? 'declined'
      : 'pending';

  const pendingAttendanceCount = myAttendanceLogs.filter(
    (l) => getNormalizedParentAttendanceDecision(l) === 'pending'
  ).length;
  const approvedAttendanceCount = myAttendanceLogs.filter(
    (l) => getNormalizedParentAttendanceDecision(l) === 'approved'
  ).length;
  const declinedAttendanceCount = myAttendanceLogs.filter(
    (l) => getNormalizedParentAttendanceDecision(l) === 'declined'
  ).length;

  const filteredAttendanceLogs = React.useMemo(() => {
    if (attendanceStatusFilter === 'all') return myAttendanceLogs;
    return myAttendanceLogs.filter(
      (l) => getNormalizedParentAttendanceDecision(l) === attendanceStatusFilter
    );
  }, [myAttendanceLogs, attendanceStatusFilter]);

  const handleParentAttendanceDecision = (logId: string, decision: 'approved' | 'declined') => {
    if (pendingAttendanceIdsRef.current.has(logId)) return;
    const noteText = (parentAttendanceNoteById[logId] || '').trim();
    const prevLogs = dailyAttendanceLogsRef.current;
    const prevTarget = prevLogs.find((l) => l.id === logId);
    if (!prevTarget) return;

    const nowTs = Date.now();
    const respondedAt = new Date(nowTs).toISOString();
    const updatedTarget = {
      ...prevTarget,
      parentConfirmationStatus: decision,
      parentDecisionNote: noteText || prevTarget.parentDecisionNote || '',
      parentRespondedAt: respondedAt,
      updatedAt: nowTs,
    };
    const updatedLogs = prevLogs.map((l) => (l.id === logId ? updatedTarget : l));

    // 1. Synchronous same-frame optimistic UI + local cache + broadcast + toast
    pendingAttendanceIdsRef.current.add(logId);
    setSyncingAttendanceIds((prev) => ({ ...prev, [logId]: true }));
    dailyAttendanceLogsRef.current = updatedLogs;
    setDailyAttendanceLogs(updatedLogs);
    try {
      safeStorage.setItem('ador_daily_attendance_logs', JSON.stringify(updatedLogs));
      syncManager.broadcast('ador_daily_attendance_logs', updatedLogs, false);
      window.dispatchEvent(new CustomEvent('ador_attendance_updated', { detail: updatedTarget }));
    } catch {}
    showToast(
      decision === 'approved' ? 'success' : 'info',
      decision === 'approved'
        ? 'Daily session attendance approved. Both tutor and Ador Admin can see your decision.'
        : 'Daily session attendance declined. Your note is visible to Ador Admin and the tutor.',
      decision === 'approved' ? 'Attendance Approved' : 'Attendance Declined'
    );

    // 2. Non-blocking background WordPress REST/AJAX save with automatic rollback on failure
    void syncManager
      .commitStateMutationToServer({
        dailyAttendanceLogs: [updatedTarget],
        fastStatusUpdate: true,
      })
      .catch((err: any) => {
        const rolledBackLogs = dailyAttendanceLogsRef.current.map((l) =>
          l.id === logId && l.updatedAt === nowTs ? prevTarget : l
        );
        dailyAttendanceLogsRef.current = rolledBackLogs;
        setDailyAttendanceLogs(rolledBackLogs);
        try {
          safeStorage.setItem('ador_daily_attendance_logs', JSON.stringify(rolledBackLogs));
          syncManager.broadcast('ador_daily_attendance_logs', rolledBackLogs, false);
          window.dispatchEvent(new CustomEvent('ador_attendance_updated', { detail: prevTarget }));
        } catch {}
        showToast(
          'error',
          err?.message || 'Failed to save attendance decision. Status reverted — please retry.',
          'Update Failed'
        );
      })
      .finally(() => {
        pendingAttendanceIdsRef.current.delete(logId);
        setSyncingAttendanceIds((prev) => {
          const next = { ...prev };
          delete next[logId];
          return next;
        });
      });
  };

  const myInquiries = React.useMemo(() => {
    const normalizedPhone = String(parentDisplayPhone || '').replace(/\D+/g, '');
    const myIds = new Set(
      [currentUser?.id, matchedParentReg?.id]
        .filter(Boolean)
        .map((id) => String(id).trim().toLowerCase())
    );
    return (parentInquiries || [])
      .filter((inq) => {
        if (!inq) return false;
        const inqEmail = String(inq.parentEmail || inq.email || '').trim().toLowerCase();
        const inqId = String(inq.parentId || '').trim().toLowerCase();
        const inqPhone = String(inq.parentPhone || inq.phone || '').replace(/\D+/g, '');
        return (
          (normalizedParentEmail && inqEmail && inqEmail === normalizedParentEmail) ||
          (inqId && myIds.has(inqId)) ||
          (normalizedPhone.length >= 9 && inqPhone && inqPhone.endsWith(normalizedPhone.slice(-9)))
        );
      })
      .slice()
      .sort((a, b) => {
        const ta = Math.max(Number(a.updatedAt || 0), Date.parse(a.respondedAt || a.submittedAt || a.date || '') || 0);
        const tb = Math.max(Number(b.updatedAt || 0), Date.parse(b.respondedAt || b.submittedAt || b.date || '') || 0);
        return tb - ta;
      });
  }, [parentInquiries, normalizedParentEmail, currentUser?.id, matchedParentReg?.id, parentDisplayPhone]);

  const repliedInquiriesCount = React.useMemo(
    () =>
      myInquiries.reduce(
        (acc, inq) =>
          acc + (Boolean(inq.adminReply) || (Array.isArray(inq.responseHistory) && inq.responseHistory.length > 0) ? 1 : 0),
        0
      ),
    [myInquiries]
  );

  return (
    <div className="space-y-8 animate-fade-in pb-24 sm:pb-12 w-full max-w-full min-w-0 overflow-x-hidden" {...getRtlLayoutAttrs(language)}>
      {/* Slide-out Navigation Drawer Modal (Portaled to document.body to prevent ancestor overflow/transform clipping) */}
      {isDrawerOpen && (() => {
        const pendingReportsCount = myReports.filter(r => r.parentDecision === 'pending').length;
        const drawerNode = (
          <div
            id="parent-dashboard-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Parent Dashboard Navigation Menu"
            className="ador-context-ignore fixed inset-0 z-[100000] flex justify-end"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="fixed inset-0 bg-[#004AAD]/40 backdrop-blur-xs transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                setIsDrawerOpen(false);
              }}
            />
            <div
              onClick={(e) => e.stopPropagation()}
              className="ador-context-ignore relative z-10 w-full max-w-sm bg-white text-[#004AAD] shadow-2xl border-l-2 border-[#004AAD] h-full flex flex-col p-6 overflow-y-auto animate-fade-in"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#004AAD]/20 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#004AAD] text-white flex items-center justify-center font-extrabold">≡</div>
                  <h3 className="text-lg font-extrabold text-[#004AAD]">Ador Navigation Hub</h3>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDrawerOpen(false);
                  }}
                  className="p-2 rounded-xl bg-[#004AAD]/10 text-[#004AAD] hover:bg-[#004AAD] hover:text-white transition-all cursor-pointer font-bold"
                  aria-label="Close Navigation Drawer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-desk-nav={PARENT_DESK_TO_SLUG.payments}
                    aria-current={activeTab === 'payments' ? 'page' : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectDesk('payments', { fromDrawer: true });
                    }}
                    className={`flex-1 min-w-0 text-left px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between border ${activeTab === 'payments' ? 'bg-[#004AAD] text-white border-[#004AAD] shadow-md' : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white'}`}
                  >
                    <span className="truncate">{pp.tabPayments}</span>
                  </button>
                  <DrawerDeskCopyButton
                    isActiveRow={activeTab === 'payments'}
                    isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.payments}
                    onCopy={() => handleCopyParentDeskLink('payments')}
                    deskLabel={getDeskDisplayLabel('parent', 'payments')}
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-desk-nav={PARENT_DESK_TO_SLUG.reports}
                    aria-current={activeTab === 'reports' ? 'page' : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectDesk('reports', { fromDrawer: true });
                    }}
                    className={`flex-1 min-w-0 text-left px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between border ${activeTab === 'reports' ? 'bg-[#004AAD] text-white border-[#004AAD] shadow-md' : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white'}`}
                  >
                    <span className="truncate">{pp.tabReports}</span>
                    {pendingReportsCount > 0 && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ml-1.5 ${activeTab === 'reports' ? 'bg-white text-[#004AAD] border-white' : 'bg-[#004AAD] text-white border-[#004AAD]'}`}>
                        {pendingReportsCount}
                      </span>
                    )}
                  </button>
                  <DrawerDeskCopyButton
                    isActiveRow={activeTab === 'reports'}
                    isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.reports}
                    onCopy={() => handleCopyParentDeskLink('reports')}
                    deskLabel={getDeskDisplayLabel('parent', 'reports')}
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    id="parent-drawer-daily-attendance"
                    type="button"
                    data-desk-nav={PARENT_DESK_TO_SLUG.daily_attendance}
                    aria-current={activeTab === 'daily_attendance' ? 'page' : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectDesk('daily_attendance', { fromDrawer: true });
                    }}
                    className={`flex-1 min-w-0 text-left px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between border ${activeTab === 'daily_attendance' ? 'bg-[#004AAD] text-white border-[#004AAD] shadow-md' : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white'}`}
                  >
                    <span className="truncate">{admTr.dailyReportsHeaderTitle || 'Daily Attendance Report'}</span>
                    {pendingAttendanceCount > 0 && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ml-1.5 ${activeTab === 'daily_attendance' ? 'bg-white text-[#004AAD] border-white' : 'bg-[#004AAD] text-white border-[#004AAD]'}`}>
                        {pendingAttendanceCount}
                      </span>
                    )}
                  </button>
                  <DrawerDeskCopyButton
                    isActiveRow={activeTab === 'daily_attendance'}
                    isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.daily_attendance}
                    onCopy={() => handleCopyParentDeskLink('daily_attendance')}
                    deskLabel={getDeskDisplayLabel('parent', 'daily_attendance')}
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-desk-nav={PARENT_DESK_TO_SLUG.request_tutor}
                    aria-current={activeTab === 'request_tutor' ? 'page' : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectDesk('request_tutor', { fromDrawer: true });
                    }}
                    className={`flex-1 min-w-0 text-left px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between border ${activeTab === 'request_tutor' ? 'bg-[#004AAD] text-white border-[#004AAD] shadow-md' : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white'}`}
                  >
                    <span className="truncate">{deskT.requestTutorHeaderBtn}</span>
                    {myTutorRequests.length > 0 && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ml-1.5 ${activeTab === 'request_tutor' ? 'bg-white text-[#004AAD] border-white' : 'bg-[#004AAD] text-white border-[#004AAD]'}`}>
                        {myTutorRequests.length}
                      </span>
                    )}
                  </button>
                  <DrawerDeskCopyButton
                    isActiveRow={activeTab === 'request_tutor'}
                    isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.request_tutor}
                    onCopy={() => handleCopyParentDeskLink('request_tutor')}
                    deskLabel={getDeskDisplayLabel('parent', 'request_tutor')}
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-desk-nav={PARENT_DESK_TO_SLUG.support}
                    aria-current={activeTab === 'support' ? 'page' : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectDesk('support', { fromDrawer: true });
                    }}
                    className={`flex-1 min-w-0 text-left px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between border ${activeTab === 'support' ? 'bg-[#004AAD] text-white border-[#004AAD] shadow-md' : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white'}`}
                  >
                    <span className="truncate">{cardTr.inquiriesAndGuidance || pp.tabSupport}</span>
                    {repliedInquiriesCount > 0 && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ml-1.5 ${activeTab === 'support' ? 'bg-white text-[#004AAD] border-white' : 'bg-[#004AAD] text-white border-[#004AAD]'}`}>
                        {repliedInquiriesCount}
                      </span>
                    )}
                  </button>
                  <DrawerDeskCopyButton
                    isActiveRow={activeTab === 'support'}
                    isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.support}
                    onCopy={() => handleCopyParentDeskLink('support')}
                    deskLabel={getDeskDisplayLabel('parent', 'support')}
                  />
                </div>

                <div className="pt-4 mt-4 border-t border-[#004AAD] space-y-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsDrawerOpen(false);
                      if (onSignOut) {
                        onSignOut();
                      } else {
                        clearSessionOnServer().catch(() => {});
                        wipeUserScopedSessionState({
                          userId: currentUser?.id,
                          role: 'parent',
                          email: currentUser?.email,
                        });
                        try {
                          sessionStorage.setItem('ador_exited_portal', 'true');
                          sessionStorage.removeItem('ador_exited_to_website');
                          if ((window as any).ADOR_WP_CONFIG) {
                            (window as any).ADOR_WP_CONFIG.initialView = 'website';
                            (window as any).ADOR_WP_CONFIG.initialGatewayRoute = '';
                          }
                          window.history.replaceState({ view: 'website', exitedPortal: true }, '', resolveSitePath('/'));
                        } catch {}
                        window.location.replace(resolveSitePath('/'));
                      }
                    }}
                    className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-extrabold text-[#004AAD] bg-white border border-[#004AAD] hover:bg-[#004AAD] hover:text-white transition-all cursor-pointer flex items-center justify-between"
                  >
                    <span>Logout / Return to Website</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
        return typeof document !== 'undefined' && document.body
          ? createPortal(drawerNode, document.body)
          : drawerNode;
      })()}

      {/* Parent Header Card (#004AAD Standardized Header) */}
      <div className="bg-[#004AAD] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-white space-y-5">
        {/* Top Dashboard Header Row with Top-Right Hamburger Trigger */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/20 relative z-10">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="w-2.5 h-2.5 rounded-full bg-white shrink-0" />
            <span className="font-extrabold text-white text-xs sm:text-sm truncate">
              {pp.portalTitle || cardTr.registeredParentBadge || 'Parent & Student Portal'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen((prev) => !prev)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl font-extrabold text-xs sm:text-sm border-2 transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0 ml-auto ${
              isDrawerOpen
                ? 'bg-[#004AAD] text-white border-white'
                : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-white/95'
            }`}
            aria-label="Toggle dashboard navigation menu"
            aria-expanded={isDrawerOpen}
            aria-controls="parent-dashboard-navigation-drawer"
          >
            <span className="text-base leading-none font-black" aria-hidden="true">≡</span>
            <span>Menu</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative z-10">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-5">
            <div className="relative group flex items-center justify-center self-stretch">
              <UserAvatar
                avatarUrl={parentAvatar}
                name={getLocalizedPersonName(parentDisplayName, language)}
                role="parent"
                size="xl"
              />
              <label 
                htmlFor="parent-avatar-upload" 
                className="absolute inset-0 rounded-2xl bg-[#004AAD]/90 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-white text-xs font-bold z-10"
                title={cardTr.changePhoto || 'Change Profile Picture'}
              >
                <Camera className="w-6 h-6 mb-1 text-white" />
                <span>{cardTr.changePhoto || 'Upload Photo'}</span>
              </label>
              <input
                id="parent-avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <span className="absolute -bottom-1 -right-1 p-1 bg-white text-[#004AAD] rounded-lg shadow-sm border border-[#004AAD]" title={cardTr.registeredParentBadge}>
                <CheckCircle2 className="w-4 h-4 text-[#004AAD]" />
              </span>
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 mb-1.5 min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white break-words">{getLocalizedPersonName(parentDisplayName, language)}</h2>
                <span className="px-2 py-0.5 rounded-lg text-xs font-mono font-black bg-white text-[#004AAD] border border-white max-w-full">
                  ID: {formatShortParentId(currentUser?.id || 'AP001')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-[#004AAD] border border-[#004AAD] shadow-xs max-w-full whitespace-normal text-left leading-tight">
                  {cardTr.registeredParentBadge || 'Registered Parent'}
                </span>
              </div>
              <p className="text-sm text-white flex flex-wrap items-center gap-2 min-w-0">
                <span className="break-all">Email: {parentDisplayEmail}</span>
                <span>•</span>
                <span className="break-words">Phone: {parentDisplayPhone}</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-white font-medium">{cardTr.assignedStudentsLabel || 'Assigned Students:'}</span>
                {parentOwnStudents.length > 0 ? (
                  parentOwnStudents.map((stu, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#004AAD] text-white border border-white">
                      {getLocalizedPersonName(stu.name, language)} ({getLocalizedGrade(stu.grade, language)})
                    </span>
                  ))
                ) : (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#004AAD] text-white border border-white">
                    {getLocalizedStatusPill('Pending', language)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions: High-Visibility Request a Tutor Button, Change Password & Update Profile */}
          <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 self-stretch sm:self-auto justify-end">
            <button
              type="button"
              onClick={() => selectDesk('request_tutor', { scrollToPanel: true })}
              className="px-4 py-2.5 rounded-xl bg-white text-[#004AAD] text-xs font-black uppercase tracking-wider transition-all border-2 border-white flex items-center justify-center gap-1.5 shadow-md cursor-pointer active:opacity-75"
            >
              <UserPlus className="w-4 h-4 text-[#004AAD]" />
              <span>{deskT.requestTutorHeaderBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsChangePasswordOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-white text-[#004AAD] text-xs font-bold transition-all border border-[#004AAD] flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:opacity-75"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#004AAD]" />
              <span>{cardTr.changePassword || 'Change Password'}</span>
            </button>
            <label
              htmlFor="parent-avatar-upload-btn"
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-white text-[#004AAD] text-xs font-bold transition-all border border-[#004AAD] flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:opacity-75"
            >
              <Camera className="w-3.5 h-3.5 text-[#004AAD]" />
              <span>{cardTr.changePhoto || 'Change Photo'}</span>
            </label>
            <input
              id="parent-avatar-upload-btn"
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between border-b-2 border-[#004AAD] gap-2 sm:gap-4 dark:border-white pb-1 w-full max-w-full min-w-0">
        <div className="flex flex-wrap gap-2 sm:gap-4 min-w-0 max-w-full">
        <button
          id="parent-tab-payments"
          type="button"
          aria-current={activeTab === 'payments' ? 'page' : undefined}
          onClick={() => selectDesk('payments')}
          className={`pb-4 px-2 sm:px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'payments'
              ? 'border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white'
              : 'border-transparent text-[#004AAD] dark:text-white'
          }`}
        >
          <span>{pp.tabPayments}</span>
        </button>

        <button
          id="parent-tab-reports"
          type="button"
          aria-current={activeTab === 'reports' ? 'page' : undefined}
          onClick={() => selectDesk('reports')}
          className={`pb-4 px-2 sm:px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'reports'
              ? 'border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white'
              : 'border-transparent text-[#004AAD] dark:text-white'
          }`}
        >
          <span>{pp.tabReports}</span>
          {myReports.filter(r => r.parentDecision === 'pending').length > 0 && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] font-extrabold animate-pulse">
              {myReports.filter(r => r.parentDecision === 'pending').length}
            </span>
          )}
        </button>

        <button
          id="parent-tab-daily-attendance"
          type="button"
          aria-current={activeTab === 'daily_attendance' ? 'page' : undefined}
          onClick={() => selectDesk('daily_attendance')}
          className={`pb-4 px-2 sm:px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'daily_attendance'
              ? 'border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white'
              : 'border-transparent text-[#004AAD] dark:text-white'
          }`}
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span>{admTr.dailyReportsHeaderTitle || 'Daily Attendance Report'}</span>
          {pendingAttendanceCount > 0 && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] font-extrabold animate-pulse">
              {pendingAttendanceCount}
            </span>
          )}
        </button>

        <button
          id="parent-tab-request-tutor"
          type="button"
          aria-current={activeTab === 'request_tutor' ? 'page' : undefined}
          onClick={() => selectDesk('request_tutor')}
          className={`pb-4 px-2 sm:px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'request_tutor'
              ? 'border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white'
              : 'border-transparent text-[#004AAD] dark:text-white'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>{deskT.requestTutorHeaderBtn}</span>
          {myTutorRequests.length > 0 && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] font-extrabold">
              {myTutorRequests.length}
            </span>
          )}
        </button>

        <button
          id="parent-tab-support"
          type="button"
          aria-current={activeTab === 'support' ? 'page' : undefined}
          onClick={() => selectDesk('support')}
          className={`pb-4 px-2 sm:px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'support'
              ? 'border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white'
              : 'border-transparent text-[#004AAD] dark:text-white'
          }`}
        >
          <span>{cardTr.inquiriesAndGuidance || pp.tabSupport}</span>
          {repliedInquiriesCount > 0 && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] font-extrabold">
              {repliedInquiriesCount}
            </span>
          )}
        </button>
        </div>

        <DeskCopyLinkButton
          isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG[activeTab]}
          onCopy={() => handleCopyParentDeskLink(activeTab)}
          deskLabel={getDeskDisplayLabel('parent', activeTab)}
          className="mb-2"
        />
      </div>

      {/* TAB 1: PAYMENTS & SCREENSHOTS */}
      {activeTab === 'payments' && (
        <div
          data-desk-panel={PARENT_DESK_TO_SLUG.payments}
          data-desk-label={getDeskDisplayLabel('parent', 'payments')}
          {...deskContextHandlers}
          className="space-y-6 pb-24 sm:pb-12"
        >
          <div className="bg-white dark:bg-[#004AAD] rounded-2xl px-5 py-4 border-2 border-[#004AAD] dark:border-white shadow-xs flex flex-wrap items-center justify-between gap-3 text-[#004AAD] dark:text-white">
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-[#004AAD] dark:text-white">
                {pp.tabPayments}
              </h3>
              <p className="text-xs text-[#004AAD] dark:text-white">
                {pp.uploadPaymentSubtitle}
              </p>
            </div>
            <DeskCopyLinkButton
              isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.payments}
              onCopy={() => handleCopyParentDeskLink('payments')}
              deskLabel={getDeskDisplayLabel('parent', 'payments')}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Upload Form & Bank Info */}
          <div className={myPayments.length > 0 ? "lg:col-span-6 space-y-6 min-w-0" : "lg:col-span-8 lg:col-start-3 space-y-6 min-w-0"}>
            
            {/* Center Bank Accounts Card — Multichannel CBE, Telebirr & BOA */}
            <div className="ador-official-payment-card bg-[#004AAD] text-white rounded-2xl p-4 sm:p-5 border-2 border-white shadow-xs space-y-3 min-w-0 overflow-hidden">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/80">
                <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-white leading-snug min-w-0">
                  {cardTr.parentAccountsCardTitle || 'Official Payment Channels'}
                </h4>
                <span className="text-[11px] font-bold text-white bg-[#004AAD] px-2.5 py-0.5 rounded-full border border-white shrink-0 whitespace-nowrap">
                  3 {getLocalizedStatusPill('Verified', language)}
                </span>
              </div>
              <div className="space-y-3 text-xs">
                {/* 1. CBE */}
                <div className="flex flex-col gap-3 p-3.5 sm:p-4 bg-[#004AAD] rounded-xl border border-white shadow-2xs text-white min-w-0 overflow-hidden">
                  <div className="flex items-start gap-3 min-w-0 w-full">
                    <span className="w-9 h-9 rounded-lg bg-[#004AAD] text-white border border-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      CBE
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-extrabold text-white text-xs sm:text-sm leading-snug break-words">
                        {officialAccounts[0]?.label || cardTr.cbeLabel}
                      </p>
                      <p className="font-mono text-sm sm:text-base font-bold text-white tracking-wider break-all" dir="ltr">
                        1000164108035
                      </p>
                      <p className="text-xs text-white/95 font-black leading-snug">
                        {cardTr.accountHolderPrefix} {officialAccounts[0]?.accountHolder || cardTr.accountHolderName}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('1000164108035', 'cbe')}
                    className="ador-copy-account-btn w-full sm:w-auto sm:self-start px-3.5 py-2 bg-white hover:bg-white/90 rounded-lg text-[#004AAD] border border-[#004AAD] font-bold text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer active:opacity-75"
                    title={cardTr.copyNumberTitle}
                  >
                    {copiedBank === 'cbe' ? <Check className="w-4 h-4 text-[#004AAD] shrink-0" /> : <Copy className="w-4 h-4 text-[#004AAD] shrink-0" />}
                    <span className="text-[#004AAD]">{copiedBank === 'cbe' ? '✓' : cardTr.copyNumberTitle}</span>
                  </button>
                </div>

                {/* 2. Telebirr */}
                <div className="flex flex-col gap-3 p-3.5 sm:p-4 bg-[#004AAD] rounded-xl border border-white shadow-2xs text-white min-w-0 overflow-hidden">
                  <div className="flex items-start gap-3 min-w-0 w-full">
                    <span className="w-9 h-9 rounded-lg bg-[#004AAD] text-white border border-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      TB
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-extrabold text-white text-xs sm:text-sm leading-snug break-words">
                        {officialAccounts[1]?.label || cardTr.telebirrLabel}
                      </p>
                      <p className="font-mono text-sm sm:text-base font-bold text-white tracking-wider break-all" dir="ltr">
                        +251 961 173 718
                      </p>
                      <p className="text-xs text-white/95 font-black leading-snug">
                        {cardTr.accountHolderPrefix} {officialAccounts[1]?.accountHolder || cardTr.accountHolderName}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('+251961173718', 'telebirr')}
                    className="ador-copy-account-btn w-full sm:w-auto sm:self-start px-3.5 py-2 bg-white hover:bg-white/90 rounded-lg text-[#004AAD] border border-[#004AAD] font-bold text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer active:opacity-75"
                    title={cardTr.copyNumberTitle}
                  >
                    {copiedBank === 'telebirr' ? <Check className="w-4 h-4 text-[#004AAD] shrink-0" /> : <Copy className="w-4 h-4 text-[#004AAD] shrink-0" />}
                    <span className="text-[#004AAD]">{copiedBank === 'telebirr' ? '✓' : cardTr.copyNumberTitle}</span>
                  </button>
                </div>

                {/* 3. Bank of Abyssinia */}
                <div className="flex flex-col gap-3 p-3.5 sm:p-4 bg-[#004AAD] rounded-xl border border-white shadow-2xs text-white min-w-0 overflow-hidden">
                  <div className="flex items-start gap-3 min-w-0 w-full">
                    <span className="w-9 h-9 rounded-lg bg-[#004AAD] text-white border border-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      BOA
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-extrabold text-white text-xs sm:text-sm leading-snug break-words">
                        {officialAccounts[2]?.label || 'Bank of Abyssinia'}
                      </p>
                      <p className="font-mono text-sm sm:text-base font-bold text-white tracking-wider break-all" dir="ltr">
                        247891072
                      </p>
                      <p className="text-xs text-white/95 font-black leading-snug">
                        {cardTr.accountHolderPrefix} {officialAccounts[2]?.accountHolder || cardTr.accountHolderName}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('247891072', 'boa')}
                    className="ador-copy-account-btn w-full sm:w-auto sm:self-start px-3.5 py-2 bg-white hover:bg-white/90 rounded-lg text-[#004AAD] border border-[#004AAD] font-bold text-xs transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer active:opacity-75"
                    title={cardTr.copyNumberTitle}
                  >
                    {copiedBank === 'boa' ? <Check className="w-4 h-4 text-[#004AAD] shrink-0" /> : <Copy className="w-4 h-4 text-[#004AAD] shrink-0" />}
                    <span className="text-[#004AAD]">{copiedBank === 'boa' ? '✓' : cardTr.copyNumberTitle}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Upload Payment Form Card */}
            <div className="bg-white dark:bg-[#004AAD] rounded-2xl p-6 border-2 border-[#004AAD] dark:border-white shadow-sm text-[#004AAD] dark:text-white">
              <div className="mb-5">
                <h3 className="text-lg font-bold text-[#004AAD] dark:text-white">{pp.uploadPaymentTitle}</h3>
                <p className="text-xs text-[#004AAD] dark:text-white">
                  {pp.uploadPaymentSubtitle}
                </p>
              </div>

              <form onSubmit={handleSubmitPayment} className="space-y-4">
                {/* Month Dropdown */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] dark:text-white mb-1.5">
                    {pp.monthLabel} <span className="font-bold ml-1">*</span>
                  </label>
                  <select
                    id="parent-payment-month-select"
                    value={paymentMonth}
                    onChange={(e) => setPaymentMonth(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#004AAD] dark:border-white text-sm font-medium text-[#004AAD] dark:text-white bg-white dark:bg-[#004AAD] focus:outline-none"
                  >
                    <option value="Registration Fee">{getLocalizedMonth('Registration Fee', language)}</option>
                    <option value="First Month (Meskerem / Month 1)">{getLocalizedMonth('First Month (Meskerem / Month 1)', language)}</option>
                    <option value="Second Month (Tikimt / Month 2)">{getLocalizedMonth('Second Month (Tikimt / Month 2)', language)}</option>
                    <option value="Third Month (Hidar / Month 3)">{getLocalizedMonth('Third Month (Hidar / Month 3)', language)}</option>
                    <option value="Fourth Month (Tahsas / Month 4)">{getLocalizedMonth('Fourth Month (Tahsas / Month 4)', language)}</option>
                    <option value="Fifth Month (Tir / Month 5)">{getLocalizedMonth('Fifth Month (Tir / Month 5)', language)}</option>
                    <option value="Sixth Month (Yekatit / Month 6)">{getLocalizedMonth('Sixth Month (Yekatit / Month 6)', language)}</option>
                    <option value="Seventh Month (Megabit / Month 7)">{getLocalizedMonth('Seventh Month (Megabit / Month 7)', language)}</option>
                    <option value="Eighth Month (Miyazya / Month 8)">{getLocalizedMonth('Eighth Month (Miyazya / Month 8)', language)}</option>
                    <option value="Ninth Month (Ginbot / Month 9)">{getLocalizedMonth('Ninth Month (Ginbot / Month 9)', language)}</option>
                    <option value="Tenth Month (Sene / Month 10)">{getLocalizedMonth('Tenth Month (Sene / Month 10)', language)}</option>
                    <option value="Eleventh Month (Hamle / Month 11)">{getLocalizedMonth('Eleventh Month (Hamle / Month 11)', language)}</option>
                    <option value="Twelfth Month (Nehasie / Month 12)">{getLocalizedMonth('Twelfth Month (Nehasie / Month 12)', language)}</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Student Full Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] dark:text-white mb-1.5">
                      {pp.studentNameLabel} <span className="font-bold ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      required
                      placeholder={pp.studentNameLabel}
                      className="w-full px-3.5 py-2 rounded-xl border-2 border-[#004AAD] dark:border-white text-sm text-[#004AAD] dark:text-white bg-white dark:bg-[#004AAD] focus:outline-none"
                    />
                  </div>

                  {/* Payment Amount */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] dark:text-white mb-1.5">
                      {pp.amountLabel} <span className="font-bold ml-1">*</span>
                    </label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      placeholder="e.g. 4500"
                      min="100"
                      className="w-full px-3.5 py-2 rounded-xl border-2 border-[#004AAD] dark:border-white text-sm text-[#004AAD] dark:text-white bg-white dark:bg-[#004AAD] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] dark:text-white mb-1.5">
                      {extraTr.paymentMethodLabel} <span className="font-bold ml-1">*</span>
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      required
                      className="w-full px-3.5 py-2 rounded-xl border-2 border-[#004AAD] dark:border-white text-sm font-semibold text-[#004AAD] dark:text-white bg-white dark:bg-[#004AAD] focus:outline-none"
                    >
                      <option value="Commercial Bank of Ethiopia (CBE)">{officialAccounts[0]?.dropdownText || 'Commercial Bank of Ethiopia (CBE: 1000164108035 — Frehiwot Sisay)'}</option>
                      <option value="Telebirr">{officialAccounts[1]?.dropdownText || 'Telebirr (+251 961 173 718 — Frehiwot Sisay)'}</option>
                      <option value="Bank of Abyssinia (BOA)">{officialAccounts[2]?.dropdownText || 'Bank of Abyssinia (247891072 — Frehiwot Sisay)'}</option>
                    </select>
                  </div>

                  {/* Transaction Ref */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] dark:text-white mb-1.5">
                      {extraTr.transactionRefLabel}
                    </label>
                    <input
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="e.g. TXN987654321"
                      className="w-full px-3.5 py-2 rounded-xl border-2 border-[#004AAD] dark:border-white text-sm text-[#004AAD] dark:text-white bg-white dark:bg-[#004AAD] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Receipt Screenshot Upload */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] dark:text-white mb-1.5">
                    {extraTr.receiptScreenshotLabel} <span className="font-bold ml-1">*</span>
                  </label>

                  <div className="relative border-2 border-dashed border-[#004AAD] dark:border-white rounded-xl p-4 text-center bg-white dark:bg-[#004AAD] transition-colors text-[#004AAD] dark:text-white">
                    {receiptPreview && receiptPreview.trim() !== '' ? (
                      <div className="flex flex-col items-center">
                        <img
                          src={receiptPreview}
                          alt="Receipt Preview"
                          className="h-28 object-contain rounded-lg border border-[#004AAD] dark:border-white mb-2 shadow-xs"
                        />
                        <p className="text-xs font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {cardTr.receiptAttached}
                        </p>
                        <button
                          type="button"
                          onClick={() => { setReceiptFile(null); setReceiptPreview(null); }}
                          title={deskT.deleteBtn}
                          className="ador-detach-btn px-3 py-1 rounded-lg bg-white text-[#004AAD] border-[1.5px] border-[#004AAD] text-xs font-bold mt-2 transition-colors cursor-pointer"
                        >
                          {deskT.deleteBtn}
                        </button>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-7 h-7 mx-auto mb-1.5" />
                        <label className="cursor-pointer text-xs font-semibold underline">
                          <span>{cardTr.dropzoneUploadText}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                        <p className="text-[11px] mt-1">
                          {cardTr.dropzoneHintText}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white dark:text-[#004AAD] bg-[#004AAD] dark:bg-white border-2 border-[#004AAD] dark:border-white active:scale-[0.99] transition-all shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? `${getLocalizedStatusPill('Pending', language)}...` : pp.submitPaymentBtn}
                </button>
              </form>
            </div>

          </div>

          {/* Right Column: Payment History & Status Table */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#004AAD] rounded-2xl p-6 border-2 border-[#004AAD] dark:border-white shadow-sm h-full flex flex-col text-[#004AAD] dark:text-white">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-lg font-bold text-[#004AAD] dark:text-white">{pp.paymentHistoryTitle}</h3>
                  <p className="text-xs text-[#004AAD] dark:text-white">{extraTr.trackVerificationsDesc}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white shrink-0 ml-auto">
                  {myPayments.length} {extraTr.badgePayments}
                </span>
              </div>

              {myPayments.length === 0 ? (
                <div className="text-center py-12 text-[#004AAD] dark:text-white flex-1 flex flex-col items-center justify-center">
                  <CreditCard className="w-10 h-10 mx-auto mb-2 opacity-80" />
                  <p className="text-sm font-medium">{pp.noPaymentsYet || 'No payment records submitted yet.'}</p>
                </div>
              ) : (
                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white font-semibold text-xs uppercase tracking-wider">
                        <th className="pb-3 pr-2">{cardTr.thMonthStudent || 'Month / Student'}</th>
                        <th className="pb-3 px-2">{cardTr.thPaymentMethod || 'Method'}</th>
                        <th className="pb-3 px-2">{cardTr.thReceiptProof || 'Receipt'}</th>
                        <th className="pb-3 pl-2 text-right">{cardTr.thStatus || 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#004AAD] dark:divide-white">
                      {myPayments.map((p) => {
                        const isApproved = p.status === 'approved';
                        const isPending = p.status === 'pending';
                        return (
                          <tr key={p.id} className="transition-colors">
                            <td className="py-3.5 pr-2">
                              <span className="font-bold text-[#004AAD] dark:text-white block text-xs sm:text-sm">{getLocalizedMonth(p.month, language)}</span>
                              <span className="text-[11px] text-[#004AAD] dark:text-white">{getLocalizedPersonName(p.studentName, language)} • {p.amount} ETB</span>
                            </td>
                            <td className="py-3.5 px-2">
                              <span className="font-medium text-[#004AAD] dark:text-white text-xs block">{p.method}</span>
                              <span className="font-mono text-[11px] text-[#004AAD] dark:text-white">{p.reference}</span>
                            </td>
                            <td className="py-3.5 px-2">
                              <button
                                onClick={() => onViewReceipt(p.screenshotUrl, {
                                  payerOrStudent: getLocalizedPersonName(p.studentName, language),
                                  amount: p.amount,
                                  method: p.method,
                                  reference: p.reference,
                                  monthOrPurpose: getLocalizedMonth(p.month, language),
                                  status: p.status,
                                })}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#004AAD] dark:text-white underline cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" /> {cardTr.btnViewReceipt || 'View'}
                              </button>
                            </td>
                            <td className="py-3.5 pl-2 text-right">
                              {isApproved ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white">
                                  <CheckCircle2 className="w-3 h-3" /> {cardTr.statusApproved || 'Approved'}
                                </span>
                              ) : isPending ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white">
                                  <Clock className="w-3 h-3" /> {cardTr.statusPending || 'Pending'}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white">
                                  <XCircle className="w-3 h-3" /> {cardTr.statusRejected || 'Rejected'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

        </div>
        </div>
      )}

      {/* TAB 2: PROGRESS REPORTS & APPROVAL */}
      {activeTab === 'reports' && (
        <div
          data-desk-panel={PARENT_DESK_TO_SLUG.reports}
          data-desk-label={getDeskDisplayLabel('parent', 'reports')}
          {...deskContextHandlers}
          className="space-y-6"
        >
          <div className="bg-white dark:bg-[#004AAD] rounded-2xl p-6 border-2 border-[#004AAD] dark:border-white shadow-sm text-[#004AAD] dark:text-white">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-[#004AAD] dark:text-white">{pp.reportsTitle}</h3>
                <p className="text-xs text-[#004AAD] dark:text-white">
                  {pp.reportsSubtitle}
                </p>
              </div>
              <DeskCopyLinkButton
                isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.reports}
                onCopy={() => handleCopyParentDeskLink('reports')}
                deskLabel={getDeskDisplayLabel('parent', 'reports')}
              />
            </div>

            {myReports.length === 0 ? (
              <div className="text-center py-12 text-[#004AAD] dark:text-white">
                <FileText className="w-10 h-10 mx-auto mb-2" />
                <p className="text-sm font-medium">{pp.noReportsYet}</p>
              </div>
            ) : (
              <div className="space-y-6">
                {myReports.map((report) => {
                  const isPending = report.parentDecision === 'pending';
                  const isAccepted = report.parentDecision === 'accepted';
                  const isDeclined = report.parentDecision === 'declined';

                  return (
                    <div
                      key={report.id}
                      className="rounded-2xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] transition-all p-5 sm:p-6 shadow-sm text-[#004AAD] dark:text-white"
                    >
                      {/* Report Head */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#004AAD] dark:border-white">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-base font-extrabold text-[#004AAD] dark:text-white">
                              {getLocalizedMonth(report.month, language)} — {getLocalizedPersonName(report.studentName, language)}
                            </h4>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white">
                              {report.totalHours} {cardTr.totalHoursLabel || 'Hours Completed'}
                            </span>
                          </div>
                          <p className="text-xs text-[#004AAD] dark:text-white mt-1">
                            <strong>{cardTr.tutorLabel || 'Tutor'}:</strong> {getLocalizedPersonName(report.tutorName, language)} &bull; <strong>{cardTr.ratingLabel || 'Rating'}:</strong> {getLocalizedScore(report.overallScore, language)}
                          </p>
                        </div>

                        <div>
                          {isAccepted && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white">
                              <CheckCircle2 className="w-3.5 h-3.5" /> {pp.approvedBadge}
                            </span>
                          )}
                          {isDeclined && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white">
                              <XCircle className="w-3.5 h-3.5" /> {pp.disputedBadge}
                            </span>
                          )}
                          {isPending && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white animate-pulse">
                              <Clock className="w-3.5 h-3.5" /> {pp.pendingBadge}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* UP-FRONT IN-PLACE DECISION & REASON FOR DECLINING PROMPT */}
                      {isPending ? (
                        <div className="mt-4 mb-2 bg-white dark:bg-[#004AAD] p-4 sm:p-5 rounded-2xl border-2 border-[#004AAD] dark:border-white shadow-xs space-y-3.5 text-[#004AAD] dark:text-white">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <label
                                htmlFor={`decline-reason-top-${report.id}`}
                                className="text-xs sm:text-sm font-extrabold text-[#004AAD] dark:text-white flex items-center gap-1.5"
                              >
                                <MessageSquare className="w-4 h-4" />
                                <span>
                                  {pp.feedbackPromptLabel}
                                </span>
                              </label>
                              <p className="text-[11px] text-[#004AAD] dark:text-white mt-0.5">
                                {pp.reportsSubtitle}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleDecisionSubmit(report.id, 'accepted');
                                }}
                                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white dark:text-[#004AAD] bg-[#004AAD] dark:bg-white border-2 border-[#004AAD] dark:border-white shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{pp.approveReportBtn}</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const currentText = (feedbackTexts[report.id] || '').trim();
                                  if (activeInlineDeclineId === report.id && currentText.length >= 4) {
                                    onParentDecision(report.id, 'declined', currentText);
                                    setActiveInlineDeclineId(null);
                                    setInlineDeclineError(prev => ({ ...prev, [report.id]: '' }));
                                    setDeclineConfirmedBannerId(report.id);
                                    showToast('info', pp.disputedBadge, pp.declineReportBtn);
                                  } else {
                                    setActiveInlineDeclineId(report.id);
                                    const el = document.getElementById(`decline-reason-top-${report.id}`);
                                    if (el) el.focus();
                                  }
                                }}
                                className="ador-declined-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#004AAD] border-[1.5px] border-white transition-all flex items-center gap-1.5 cursor-pointer"
                              >
                                <XCircle className="w-4 h-4 text-white" />
                                <span>{pp.declineReportBtn}</span>
                              </button>
                            </div>
                          </div>

                          {/* In-Place Feedback Prompt Box */}
                          <div className={`p-3.5 rounded-xl border-2 transition-all space-y-2.5 ${
                            activeInlineDeclineId === report.id
                              ? 'border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] ring-2 ring-[#004AAD]'
                              : 'border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD]'
                          }`}>
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-black text-[#004AAD] dark:text-white">
                                {pp.feedbackPromptLabel} {activeInlineDeclineId === report.id ? '*' : ''}
                              </span>
                              <span className="text-[11px] font-bold">
                                {(feedbackTexts[report.id] || '').length}
                              </span>
                            </div>

                            <textarea
                              id={`decline-reason-top-${report.id}`}
                              value={feedbackTexts[report.id] || ''}
                              onChange={(e) => {
                                setFeedbackTexts({ ...feedbackTexts, [report.id]: e.target.value });
                                if (inlineDeclineError[report.id]) {
                                  setInlineDeclineError(prev => ({ ...prev, [report.id]: '' }));
                                }
                              }}
                              placeholder={pp.feedbackPlaceholder}
                              rows={3}
                              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] focus:outline-none text-[#004AAD] dark:text-white font-medium"
                            />

                            {inlineDeclineError[report.id] && (
                              <p className="text-xs font-bold text-[#004AAD] dark:text-white flex items-center gap-1.5">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{inlineDeclineError[report.id]}</span>
                              </p>
                            )}

                            {/* Quick Preset Decline Reasons */}
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {[
                                extraTr.declinePresetHoursExceed || 'Reported hours exceed actual tutoring sessions',
                                extraTr.declinePresetSessionsCancelled || 'Two sessions were cancelled without makeup',
                                extraTr.declinePresetHomework || 'Homework feedback was not provided',
                                extraTr.declinePresetCurriculum || 'Curriculum chapters were not completed',
                              ].map((preset) => (
                                <button
                                  type="button"
                                  key={preset}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setFeedbackTexts({ ...feedbackTexts, [report.id]: preset });
                                    setActiveInlineDeclineId(report.id);
                                    if (inlineDeclineError[report.id]) {
                                      setInlineDeclineError(prev => ({ ...prev, [report.id]: '' }));
                                    }
                                  }}
                                  className="px-2.5 py-1 rounded-md bg-white dark:bg-[#004AAD] text-[10px] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white font-bold hover:bg-[#004AAD] hover:text-white transition-colors cursor-pointer"
                                >
                                  + {preset}
                                </button>
                              ))}
                            </div>

                            {/* In-Place Confirm Decline Action Bar */}
                            {(activeInlineDeclineId === report.id || (feedbackTexts[report.id] || '').trim().length > 0) && (
                              <div className="pt-3 border-t border-[#004AAD] dark:border-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full bg-white dark:bg-[#004AAD]">
                                <span className="text-[11px] font-bold text-[#004AAD] dark:text-white leading-snug">
                                  {pp.feedbackPromptLabel}
                                </span>
                                <div className="flex items-center justify-end gap-2 shrink-0 sm:ml-auto w-full sm:w-auto">
                                  {activeInlineDeclineId === report.id && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setActiveInlineDeclineId(null);
                                        setInlineDeclineError(prev => ({ ...prev, [report.id]: '' }));
                                      }}
                                      className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white cursor-pointer"
                                    >
                                      {deskT.cancelBtn}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      const reasonText = (feedbackTexts[report.id] || '').trim();
                                      if (reasonText.length < 4) {
                                        setInlineDeclineError(prev => ({
                                          ...prev,
                                          [report.id]: pp.feedbackPlaceholder,
                                        }));
                                        return;
                                      }
                                      onParentDecision(report.id, 'declined', reasonText);
                                      setActiveInlineDeclineId(null);
                                      setInlineDeclineError(prev => ({ ...prev, [report.id]: '' }));
                                      setDeclineConfirmedBannerId(report.id);
                                      showToast('info', pp.disputedBadge, pp.declineReportBtn);
                                    }}
                                    className="px-4 py-2 rounded-xl text-xs font-black text-white bg-[#004AAD] border-2 border-white shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:opacity-75"
                                  >
                                    <XCircle className="w-4 h-4 text-white shrink-0" />
                                    <span>{deskT.confirmBtn} &bull; {pp.declineReportBtn}</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 p-4 rounded-xl bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white text-xs text-[#004AAD] dark:text-white flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            {isAccepted ? (
                              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            )}
                            <div>
                              <span className="font-semibold">{extraTr.yourResponseLabel}:</span>{' '}
                              <span className="font-black uppercase">
                                {isAccepted ? extraTr.responseApproved : extraTr.responseDisputed}
                              </span>
                              {report.parentFeedback && (
                                <p className="mt-1 font-semibold">"{report.parentFeedback}"</p>
                              )}
                              {declineConfirmedBannerId === report.id && (
                                <p className="mt-1 text-[11px] font-black">
                                  ✓ {extraTr.responseDisputed}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Report Content Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 text-xs sm:text-sm">
                        <div className="p-4 bg-white dark:bg-[#004AAD] rounded-xl border border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white">
                          <p className="font-bold mb-1 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            {pp.strengthsLabel}:
                          </p>
                          <p className="leading-relaxed whitespace-pre-line">
                            {report.strengths}
                          </p>
                        </div>

                        <div className="p-4 bg-white dark:bg-[#004AAD] rounded-xl border border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white">
                          <p className="font-bold mb-1 flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4" />
                            {pp.growthLabel}:
                          </p>
                          <p className="leading-relaxed whitespace-pre-line">
                            {report.improvements}
                          </p>
                        </div>
                      </div>

                      {/* Admin Dispatch Note / Feedback (when included by Admin) */}
                      {report.adminNotes && report.adminNotes.trim() && (
                        <div className="mt-4 p-4 bg-white dark:bg-[#004AAD] rounded-xl border-2 border-[#004AAD] dark:border-white text-xs sm:text-sm text-[#004AAD] dark:text-white">
                          <p className="font-extrabold mb-1 flex items-center gap-1.5">
                            <MessageSquare className="w-4 h-4 shrink-0" />
                            <span>Admin Dispatch Feedback</span>
                          </p>
                          <p className="leading-relaxed whitespace-pre-line">{report.adminNotes}</p>
                        </div>
                      )}

                      {/* Attached Tutor Monthly Report PDF (View & Download) */}
                      <div className="mt-4 p-4 rounded-xl bg-[#004AAD] text-white border-2 border-[#004AAD] dark:border-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <FileText className="w-5 h-5 text-white shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-extrabold text-white truncate">
                              {report.reportPdfFileName || 'Monthly Report.pdf'}
                            </p>
                            <p className="text-[11px] text-white/90 font-medium">
                              Tutor Monthly Report Document (PDF)
                              {report.reportPdfFileSizeMb ? ` • ${report.reportPdfFileSizeMb}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedReportForPdf(report)}
                            className="px-3.5 py-2 rounded-xl bg-white text-[#004AAD] border border-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-white/95 transition-colors shadow-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Monthly Report (PDF)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadMonthlyReportPdf(report)}
                            className="px-3.5 py-2 rounded-xl bg-[#004AAD] text-white border-2 border-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-white hover:text-[#004AAD] transition-colors shadow-xs"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download PDF</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick Shortcut to Dedicated Daily Attendance Report Desk */}
            {myAttendanceLogs.length > 0 && (
              <div className="mt-8 pt-6 border-t-2 border-[#004AAD] dark:border-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <h4 className="text-sm sm:text-base font-extrabold text-[#004AAD] dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{admTr.dailyReportsHeaderTitle || 'Daily Attendance Report'} ({myAttendanceLogs.length})</span>
                  </h4>
                  <p className="text-xs font-medium text-[#004AAD] dark:text-white/90">
                    Review, approve, or decline your tutor&apos;s daily session attendance logs in the dedicated receiving desk.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectDesk('daily_attendance', { scrollToPanel: true })}
                  className="px-4 py-2 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-2 border-[#004AAD] dark:border-white text-xs font-black cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                >
                  <span>Open Daily Attendance Report</span>
                  {pendingAttendanceCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white text-[10px] font-black">
                      {pendingAttendanceCount}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2.2: DEDICATED PARENT DAILY ATTENDANCE REPORT RECEIVING DESK */}
      {activeTab === 'daily_attendance' && (
        <div
          data-desk-panel={PARENT_DESK_TO_SLUG.daily_attendance}
          data-desk-label={getDeskDisplayLabel('parent', 'daily_attendance')}
          {...deskContextHandlers}
          className="space-y-6 animate-fade-in w-full max-w-full min-w-0"
        >
          <div className="bg-white dark:bg-[#004AAD] rounded-3xl p-5 sm:p-8 border-2 border-[#004AAD] dark:border-white shadow-xl space-y-5 text-[#004AAD] dark:text-white w-full max-w-full min-w-0 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b-2 border-[#004AAD] dark:border-white pb-5 min-w-0">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border border-[#004AAD] dark:border-white">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{admTr.dailyReportsHeaderTitle || 'Daily Attendance Report'}</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border border-[#004AAD] dark:border-white">
                    {myAttendanceLogs.length} Total
                  </span>
                  {pendingAttendanceCount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]">
                      {pendingAttendanceCount} {getLocalizedStatusPill('Pending', language)}
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#004AAD] dark:text-white break-words">
                  Daily Attendance Report Receiving Desk
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#004AAD] dark:text-white/90 leading-relaxed break-words">
                  Daily session reports dispatched to your family account by Ador Admin appear here. Inspect session hours, topics covered, and proof, then Approve or Decline.
                </p>
              </div>
              <DeskCopyLinkButton
                isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.daily_attendance}
                onCopy={() => handleCopyParentDeskLink('daily_attendance')}
                deskLabel={getDeskDisplayLabel('parent', 'daily_attendance')}
              />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 w-full min-w-0">
              {(
                [
                  { id: 'all', label: `All (${myAttendanceLogs.length})` },
                  { id: 'pending', label: `Pending Review (${pendingAttendanceCount})` },
                  { id: 'approved', label: `${getLocalizedStatusPill('Approved', language)} (${approvedAttendanceCount})` },
                  { id: 'declined', label: `${getLocalizedStatusPill('Declined', language)} (${declinedAttendanceCount})` },
                ] as const
              ).map((item) => {
                const isActive = attendanceStatusFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAttendanceStatusFilter(item.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-[#004AAD] dark:border-white shadow-xs'
                        : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-[#004AAD] dark:border-white hover:opacity-90'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {filteredAttendanceLogs.length === 0 ? (
              <div className="py-12 px-4 rounded-2xl border-2 border-dashed border-[#004AAD] dark:border-white text-center space-y-2">
                <Clock className="w-10 h-10 mx-auto text-[#004AAD] dark:text-white" />
                <h4 className="text-base font-black text-[#004AAD] dark:text-white">
                  {myAttendanceLogs.length === 0
                    ? 'No Dispatched Daily Attendance Reports Yet'
                    : 'No Reports Match This Filter'}
                </h4>
                <p className="text-xs sm:text-sm font-medium text-[#004AAD] dark:text-white/90 max-w-md mx-auto">
                  {myAttendanceLogs.length === 0
                    ? 'Daily attendance reports submitted by tutors will appear here once Ador Admin dispatches them directly to your family account.'
                    : 'Select another status filter above to inspect all received daily attendance logs.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0 max-w-full">
                {filteredAttendanceLogs.map((log) => {
                  const parentDecision = getNormalizedParentAttendanceDecision(log);
                  return (
                    <article
                      key={log.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white text-[#004AAD] dark:text-white space-y-3 shadow-xs min-w-0 max-w-full overflow-hidden flex flex-col justify-between"
                    >
                      <div className="space-y-3 min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                          <div className="min-w-0 flex-1">
                            <span className="font-extrabold text-sm sm:text-base block break-words [overflow-wrap:anywhere]">
                              {getLocalizedPersonName(log.studentName, language)} &bull; {getLocalizedSubject(log.subject, language)}
                            </span>
                            {log.tutorName && (
                              <span className="text-xs font-bold opacity-90 block break-words [overflow-wrap:anywhere]">
                                Tutor: {getLocalizedPersonName(log.tutorName, language)}
                              </span>
                            )}
                            {(log as any).dispatchedAt && (
                              <span className="text-[11px] font-semibold opacity-80 block break-words">
                                Dispatched: {new Date(Number((log as any).dispatchedAt) || String((log as any).dispatchedAt)).toLocaleString()}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border border-[#004AAD] dark:border-white">
                              Admin: {log.status === 'verified' ? admTr.badgeVerified : log.status === 'rejected' ? getLocalizedStatusPill('Declined', language) : admTr.badgePendingReview}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white">
                              Parent: {parentDecision === 'approved' ? getLocalizedStatusPill('Approved', language) : parentDecision === 'declined' ? getLocalizedStatusPill('Declined', language) : getLocalizedStatusPill('Pending Verification', language)}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs font-bold break-words [overflow-wrap:anywhere]">
                          <span>{getLocalizedDate(log.date, language)} &bull; {log.hours} {admTr.labelHoursTutored}</span>
                          {log.topicsCovered && <span> &bull; {log.topicsCovered}</span>}
                        </p>

                        <div className="text-xs leading-relaxed space-y-1 p-3 rounded-xl border border-[#004AAD]/40 dark:border-white/40 break-words [overflow-wrap:anywhere]">
                          {log.strengths && <p><strong>{admTr.labelStrengths}:</strong> {log.strengths}</p>}
                          {log.improvements && <p><strong>{admTr.labelGrowth}:</strong> {log.improvements}</p>}
                          {!log.strengths && !log.improvements && log.topicsCovered && (
                            <p><strong>Topics Covered:</strong> {log.topicsCovered}</p>
                          )}
                        </div>

                        {log.parentDecisionNote && (
                          <p className="text-xs font-bold p-2.5 rounded-xl border border-[#004AAD]/40 dark:border-white/40 break-words [overflow-wrap:anywhere]">
                            Your Note: {log.parentDecisionNote}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2.5 pt-3 border-t border-[#004AAD]/30 dark:border-white/30">
                        <input
                          type="text"
                          value={parentAttendanceNoteById[log.id] ?? ''}
                          onChange={(e) => setParentAttendanceNoteById((prev) => ({ ...prev, [log.id]: e.target.value }))}
                          placeholder="Optional attendance note or reason..."
                          className="w-full px-3 py-2 rounded-xl border border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-xs text-[#004AAD] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#004AAD]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {log.screenshotUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                onViewReceipt(log.screenshotUrl, {
                                  payerOrStudent: log.studentName,
                                  amount: `${log.hours} hrs`,
                                  method: log.subject,
                                  reference: log.date,
                                  monthOrPurpose: 'Daily Session Attendance Proof',
                                  status: parentDecision === 'approved' ? 'Parent Approved' : parentDecision === 'declined' ? 'Parent Declined' : 'Pending Parent Review',
                                })
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#004AAD] dark:border-white text-xs font-bold hover:opacity-85 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{admTr.btnViewProof}</span>
                            </button>
                          ) : <span />}
                          <div className="flex flex-wrap items-center gap-1.5 ml-auto">
                            <button
                              type="button"
                              disabled={Boolean(syncingAttendanceIds[log.id])}
                              onClick={() => handleParentAttendanceDecision(log.id, 'approved')}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black border border-[#004AAD] dark:border-white transition-colors disabled:opacity-70 cursor-pointer ${
                                parentDecision === 'approved'
                                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]'
                                  : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white hover:bg-[#004AAD] hover:text-white'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{getLocalizedStatusPill('Approved', language)}</span>
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(syncingAttendanceIds[log.id])}
                              onClick={() => handleParentAttendanceDecision(log.id, 'declined')}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black border border-[#004AAD] dark:border-white transition-colors disabled:opacity-70 cursor-pointer ${
                                parentDecision === 'declined'
                                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]'
                                  : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white hover:bg-[#004AAD] hover:text-white'
                              }`}
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{getLocalizedStatusPill('Declined', language)}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2.5: DIRECT TUTOR REQUEST & HIRING FLOW (Requirement B.5) */}
      {activeTab === 'request_tutor' && (
        <div
          data-desk-panel={PARENT_DESK_TO_SLUG.request_tutor}
          data-desk-label={getDeskDisplayLabel('parent', 'request_tutor')}
          {...deskContextHandlers}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in"
        >
          <div className="lg:col-span-8 bg-white dark:bg-[#004AAD] rounded-3xl p-6 sm:p-8 border-2 border-[#004AAD] dark:border-white shadow-xl space-y-6 text-[#004AAD] dark:text-white">
            <div className="border-b-2 border-[#004AAD] dark:border-white pb-4 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-black uppercase tracking-wider block mb-1">
                  {deskT.tabParentRequests}
                </span>
                <h3 className="text-xl sm:text-2xl font-black">
                  {deskT.requestCustomTutorModalTitle}
                </h3>
                <p className="text-xs sm:text-sm font-medium mt-1">
                  {deskT.requestCustomTutorModalSubtitle}
                </p>
              </div>
              <DeskCopyLinkButton
                isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.request_tutor}
                onCopy={() => handleCopyParentDeskLink('request_tutor')}
                deskLabel={getDeskDisplayLabel('parent', 'request_tutor')}
              />
            </div>

            <form onSubmit={handleDirectTutorRequest} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    {pp.studentNameLabel} <span className="text-[#004AAD] dark:text-white font-black">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={reqStudentName}
                    onChange={(e) => setReqStudentName(e.target.value)}
                    placeholder={pp.studentNameLabel}
                    className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 space-y-4">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white space-y-4">
                    <div>
                      <label className="block text-xs font-black text-[#004AAD] dark:text-white uppercase tracking-wider mb-1">
                        የአገልግሎት ዘርፎችና ንዑስ ክፍሎች (8 Service Categories & Sub-items) <span className="text-[#004AAD] dark:text-white">*</span>
                      </label>
                      <p className="text-[11px] text-[#004AAD] dark:text-white font-semibold mb-3">
                        እባክዎ የሚፈልጉትን ምድብና ንዑስ ክፍሎች ይምረጡ (Select required categories and sub-items):
                      </p>
                    </div>

                    <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
                      {MULTILINGUAL_SERVICES.map((cat, catIdx) => {
                        const catTitle = cat.title[language] || cat.title.en;
                        return (
                          <div key={cat.id} className="p-3 rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] space-y-2">
                            <h5 className="text-xs font-black text-[#004AAD] dark:text-white border-b border-[#004AAD]/20 dark:border-white/20 pb-1.5">
                              {catTitle}
                            </h5>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {cat.subItems.map((sub, subIdx) => {
                                const subLabel = sub.label[language] || sub.label.en;
                                const active = reqSelectedServices.includes(sub.canonicalAmharic) || reqSelectedServices.includes(subLabel);
                                const isNatCurr = sub.id === 'nat_curr';
                                const isIntlCurr = sub.id === 'intl_curr';
                                const isNatExam = sub.id === 'nat_exam';
                                const isCheckPoint = sub.id === 'intl_checkpoint';
                                const isSpecialNeeds = sub.id === 'special_needs' || catIdx === 4;

                                return (
                                  <div key={sub.id} className="space-y-2 w-full">
                                    <button
                                      type="button"
                                      onClick={() => toggleReqServiceItem(sub.canonicalAmharic)}
                                      className={`px-2.5 py-1.5 rounded-lg border-2 text-[11px] font-bold transition-colors cursor-pointer text-left active:opacity-75 ${
                                        active
                                          ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-[#004AAD] dark:border-white'
                                          : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-[#004AAD] dark:border-white hover:bg-[#004AAD] hover:text-white dark:hover:bg-white dark:hover:text-[#004AAD]'
                                      }`}
                                    >
                                      {active ? '✓ ' : '+ '}{subLabel}
                                    </button>

                                  {active && isNatCurr && (
                                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white space-y-1 mt-1.5">
                                      <label className="block text-[11px] font-bold text-[#004AAD] dark:text-white">
                                        {getSubSelectorPrompts(language).natGradePrompt}
                                      </label>
                                      <select
                                        value={nationalCurriculumGrade}
                                        onChange={(e) => setNationalCurriculumGrade(e.target.value)}
                                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white font-semibold focus:outline-none"
                                      >
                                        {['KG 1', 'KG 2', 'KG 3', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'University'].map(g => (
                                          <option key={g} value={g}>{g}</option>
                                        ))}
                                      </select>
                                    </div>
                                  )}

                                  {active && isIntlCurr && (
                                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white space-y-2 mt-1.5">
                                      <div>
                                        <label className="block text-[11px] font-bold text-[#004AAD] dark:text-white mb-1">
                                          {getSubSelectorPrompts(language).intlCurrPrompt}
                                        </label>
                                        <select
                                          value={intlCurriculumName}
                                          onChange={(e) => setIntlCurriculumName(e.target.value)}
                                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white font-semibold focus:outline-none"
                                        >
                                          {ParentCurrOpts.INTERNATIONAL_CURRICULA_LIST.map(c => (
                                            <option key={c.id} value={c.name}>{c.name}</option>
                                          ))}
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-bold text-[#004AAD] dark:text-white mb-1">
                                          {getSubSelectorPrompts(language).intlGradePrompt}
                                        </label>
                                        <input
                                          type="text"
                                          value={intlCurriculumGradeText}
                                          onChange={(e) => setIntlCurriculumGradeText(e.target.value)}
                                          placeholder="Write exact grade / year level..."
                                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white font-semibold focus:outline-none"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {active && isNatExam && (
                                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white space-y-1 mt-1.5">
                                      <label className="block text-[11px] font-bold text-[#004AAD] dark:text-white">
                                        {getSubSelectorPrompts(language).natExamPrompt}
                                      </label>
                                      <div className="flex gap-2">
                                        {['Grade 6', 'Grade 8', 'Grade 12'].map(eg => (
                                          <button
                                            key={eg}
                                            type="button"
                                            onClick={() => setNationalExamGrade(eg)}
                                            className={`px-3 py-1 rounded-md text-xs font-bold border ${nationalExamGrade === eg ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-[#004AAD] dark:border-white' : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-[#004AAD] dark:border-white'}`}
                                          >
                                            {eg}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {active && isCheckPoint && (
                                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white space-y-2 mt-1.5">
                                      <div>
                                        <label className="block text-[11px] font-bold text-[#004AAD] dark:text-white mb-1">
                                          {getSubSelectorPrompts(language).checkpointPrompt}
                                        </label>
                                        <select
                                          value={checkpointIntlName}
                                          onChange={(e) => setCheckpointIntlName(e.target.value)}
                                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white font-semibold focus:outline-none"
                                        >
                                          {ParentCurrOpts.INTERNATIONAL_CURRICULA_LIST.map(c => (
                                            <option key={c.id} value={c.name}>{c.name}</option>
                                          ))}
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-bold text-[#004AAD] dark:text-white mb-1">
                                          {getSubSelectorPrompts(language).checkpointGradePrompt}
                                        </label>
                                        <input
                                          type="text"
                                          value={checkpointGradeText}
                                          onChange={(e) => setCheckpointGradeText(e.target.value)}
                                          placeholder="Write exact grade / year level..."
                                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white font-semibold focus:outline-none"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {active && isSpecialNeeds && (
                                    <div className="p-3.5 rounded-xl bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white space-y-3 mt-2">
                                      <label className="block text-xs font-black text-[#004AAD] dark:text-white">
                                        {getLocalizedSpecialNeedsPrompt(language)}
                                      </label>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {SPECIAL_NEEDS_OPTIONS.map((opt) => {
                                          const isOptSelected = reqSpecialNeedsTypes.includes(opt.id);
                                          const optLabel = getLocalizedSpecialNeedsOption(opt.id, language);
                                          return (
                                            <button
                                              key={opt.id}
                                              type="button"
                                              onClick={() => {
                                                setReqSpecialNeedsTypes(prev => 
                                                  prev.includes(opt.id) ? prev.filter(x => x !== opt.id) : [...prev, opt.id]
                                                );
                                              }}
                                              className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                                                isOptSelected
                                                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-white shadow-xs'
                                                  : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-[#004AAD] dark:border-white'
                                              }`}
                                            >
                                              <span>{optLabel}</span>
                                              <span className="font-black text-sm">{isOptSelected ? '✓' : '+'}</span>
                                            </button>
                                          );
                                        })}
                                      </div>

                                      {reqSpecialNeedsTypes.some(t => t.includes('Other')) && (
                                        <div className="pt-2">
                                          <label className="block text-[11px] font-bold text-[#004AAD] dark:text-white mb-1">
                                            {getLocalizedCustomPlaceholder(language)}
                                          </label>
                                          <input
                                            type="text"
                                            value={reqSpecialNeedsCustomText}
                                            onChange={(e) => setReqSpecialNeedsCustomText(e.target.value)}
                                            placeholder={getLocalizedCustomPlaceholder(language)}
                                            className="w-full px-3 py-2 text-xs rounded-lg border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white font-semibold focus:outline-none"
                                          />
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {active && (sub.id === 'lang_other' || sub.canonicalAmharic === 'በተጨማሪም ሌሎች') && (
                                    <div className="p-3 rounded-xl bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white space-y-2 mt-2">
                                      <label className="block text-xs font-black">
                                        {language === 'am' ? 'ሌላ ቋንቋ (እባክዎ ይግለጹ - Other / Please specify):' : 'Other Language (Please specify):'}
                                      </label>
                                      <input
                                        type="text"
                                        value={reqCustomLanguageText}
                                        onChange={(e) => setReqCustomLanguageText(e.target.value)}
                                        placeholder={language === 'am' ? 'ለምሳሌ፡ ስፓንኛ፣ ፖርቱጋልኛ፣ ጃፓንኛ...' : 'e.g. Spanish, Portuguese, Japanese...'}
                                        className="w-full px-3 py-2 text-xs rounded-lg border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] font-semibold focus:outline-none"
                                      />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Explicit Delivery Mode Selection */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white space-y-2.5">
                <label className="block text-xs font-black uppercase tracking-wider">
                  {language === 'am' ? 'የትምህርት አሰጣጥ ዘዴ (Delivery Mode)' : 'Delivery Mode'} <span className="text-[#004AAD] dark:text-white">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {getLocalizedDeliveryModeOptions(language).map(mode => {
                    const fullModeStr = `${mode.label}: ${mode.desc}`;
                    const active = reqDeliveryMode.includes(mode.id) || reqDeliveryMode === fullModeStr;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setReqDeliveryMode(fullModeStr)}
                        className={`p-3 rounded-xl border-2 text-left text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                          active
                            ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-[#004AAD] dark:border-white shadow-xs'
                            : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-[#004AAD] dark:border-white'
                        }`}
                      >
                        <div>
                          <div className="font-black">{mode.label}</div>
                          <div className="text-[10px] opacity-90">{mode.desc}</div>
                        </div>
                        <span>{active ? '✓' : '+'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                <div className="flex flex-col justify-end min-w-0 h-full">
                  <label
                    htmlFor="parent-req-preferred-schedule"
                    className="flex items-end min-h-[2rem] text-[11px] font-bold uppercase tracking-wider leading-snug mb-1.5 break-words"
                  >
                    {deskT.preferredLabel}
                  </label>
                  <input
                    id="parent-req-preferred-schedule"
                    type="text"
                    value={reqSchedule}
                    onChange={(e) => setReqSchedule(e.target.value)}
                    placeholder="e.g., 3 Days / Week (Mon, Wed, Fri • 4:30 PM)"
                    className="w-full min-w-0 h-11 min-h-[44px] px-3.5 py-2 text-xs font-semibold leading-normal rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white focus:outline-none box-border"
                  />
                </div>

                <div className="flex flex-col justify-end min-w-0 h-full">
                  <label
                    htmlFor="parent-req-preferences-location"
                    className="flex items-end min-h-[2rem] text-[11px] font-bold uppercase tracking-wider leading-snug mb-1.5 break-words"
                  >
                    {deskT.colPreferencesLocation}
                  </label>
                  <input
                    id="parent-req-preferences-location"
                    type="text"
                    value={reqLocation}
                    onChange={(e) => setReqLocation(e.target.value)}
                    placeholder="e.g., In-Person: Bole, Addis Ababa"
                    className="w-full min-w-0 h-11 min-h-[44px] px-3.5 py-2 text-xs font-semibold leading-normal rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white focus:outline-none box-border"
                  />
                </div>

                <div className="flex flex-col justify-end min-w-0 h-full">
                  <label
                    htmlFor="parent-req-amount-etb"
                    className="flex items-end min-h-[2rem] text-[11px] font-bold uppercase tracking-wider leading-snug mb-1.5 break-words"
                  >
                    {pp.amountLabel}
                  </label>
                  <input
                    id="parent-req-amount-etb"
                    type="text"
                    value={reqBudget}
                    onChange={(e) => setReqBudget(e.target.value)}
                    placeholder="4,500 ETB"
                    className="w-full min-w-0 h-11 min-h-[44px] px-3.5 py-2 text-xs font-semibold leading-normal rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white focus:outline-none box-border"
                  />
                </div>

                <div className="flex flex-col justify-end min-w-0 h-full">
                  <label
                    htmlFor="parent-req-gender-pref"
                    className="flex items-end min-h-[2rem] text-[11px] font-bold uppercase tracking-wider leading-snug mb-1.5 break-words"
                  >
                    {deskT.genderPreferenceLabel}
                  </label>
                  <select
                    id="parent-req-gender-pref"
                    value={reqGenderPref}
                    onChange={(e) => setReqGenderPref(e.target.value as any)}
                    className="w-full min-w-0 h-11 min-h-[44px] px-3.5 py-2 text-xs font-semibold leading-normal rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white focus:outline-none box-border"
                  >
                    <option value="Both / No Preference">{getLocalizedGenderPreference('Both / No Preference', language)}</option>
                    <option value="Female">{getLocalizedGenderPreference('Female', language)}</option>
                    <option value="Male">{getLocalizedGenderPreference('Male', language)}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  {cardTr.thLocationLandmark}
                </label>
                <input
                  type="text"
                  value={reqLandmark}
                  onChange={(e) => setReqLandmark(e.target.value)}
                  placeholder={cardTr.thLocationLandmark}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Other Service Not Listed (Please specify)
                </label>
                <input
                  type="text"
                  value={reqCustomUnlistedServiceText}
                  onChange={(e) => setReqCustomUnlistedServiceText(e.target.value)}
                  placeholder="Describe any unlisted service, coaching, or specialized academic requirement..."
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  {pp.growthLabel}
                </label>
                <textarea
                  rows={3}
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder={deskT.requestCustomTutorModalSubtitle}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSubmittingReq}
                  className="px-6 py-3 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] font-black text-xs uppercase tracking-wider border-2 border-[#004AAD] dark:border-white shadow-md hover:opacity-90 cursor-pointer transition active:opacity-75"
                >
                  {isSubmittingReq
                    ? `${getLocalizedStatusPill('Pending', language)}...`
                    : deskT.submitTutorRequestBtn}
                </button>
              </div>
            </form>

            {/* Submitted Requests Full Append-Only History Tracker for Parent */}
            <div className="pt-6 border-t-2 border-[#004AAD] dark:border-white space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-black uppercase tracking-wider">
                  {deskT.parentRequestsTitle} ({myTutorRequests.length})
                </h4>
                {myTutorRequests.length > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] font-black text-[10px] uppercase">
                    {myTutorRequests.length} {myTutorRequests.length === 1 ? 'Record' : 'Records'}
                  </span>
                )}
              </div>
              {myTutorRequests.length === 0 ? (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#004AAD] border-2 border-dashed border-[#004AAD] dark:border-white text-xs font-semibold text-center">
                  {deskT.noParentRequestsFound || 'No custom tutor requests submitted yet. Submit the form above to request a tutor.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {myTutorRequests.map((reqItem, reqIdx) => {
                    const displayStudentName =
                      String(reqItem.studentName || reqItem.studentFullName || reqItem.student || matchedParentReg?.studentFullName || 'Student').trim();
                    const displayGrade = reqItem.gradeLevel || reqItem.grade || '';
                    const displayDate = reqItem.submittedAt
                      ? getLocalizedDate(String(reqItem.submittedAt).split('T')[0], language)
                      : reqItem.createdAt
                        ? getLocalizedDate(new Date(Number(reqItem.createdAt)).toISOString().split('T')[0], language)
                        : '';
                    return (
                      <div
                        key={reqItem.id || `parent-req-${reqIdx}`}
                        className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#004AAD] border-2 border-[#004AAD] dark:border-white text-xs space-y-2 shadow-xs min-w-0 max-w-full overflow-hidden"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-[#004AAD]/20 dark:border-white/25 min-w-0 max-w-full">
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <span className="block text-[10px] font-black uppercase tracking-wider opacity-80">
                              {pp.studentNameLabel || 'Student Name'}
                            </span>
                            <div className="font-black text-sm sm:text-base leading-snug break-words">
                              {getLocalizedPersonName(displayStudentName, language)}
                              {displayGrade ? (
                                <span className="font-bold text-xs sm:text-sm">
                                  {' '}• {getLocalizedGrade(displayGrade, language)}
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
                            {displayDate && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white font-bold text-[10px] max-w-full whitespace-normal break-words leading-tight">
                                <Clock className="w-3 h-3 shrink-0" />
                                <span>{displayDate}</span>
                              </span>
                            )}
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border border-[#004AAD] dark:border-white font-black text-[10px] uppercase max-w-full whitespace-normal break-words text-left leading-snug">
                              {reqItem.status === 'assigned'
                                ? `${deskT.assignedToLabel} ${getLocalizedPersonName(reqItem.assignedTutorName || 'Tutor', language)}`
                                : getLocalizedStatusPill(reqItem.status || 'Pending Review', language)}
                            </span>
                          </div>
                        </div>
                        <p className="font-bold leading-relaxed break-words">
                          <span className="font-black uppercase text-[10px] tracking-wider mr-1.5">{deskT.colStudentAcademicNeed}:</span>
                          {getLocalizedSubject(reqItem.subjects, language)} • {getLocalizedCurriculum(reqItem.curriculum, language)}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2 pt-2 border-t border-[#004AAD]/15 dark:border-white/20 font-medium items-start">
                          <div className="min-w-0 break-words leading-snug">
                            <strong className="font-bold">{deskT.preferredLabel}:</strong>{' '}
                            <span>{getLocalizedSchedule(reqItem.preferredSchedule || reqItem.schedule, language)}</span>
                          </div>
                          <div className="min-w-0 break-words leading-snug">
                            <strong className="font-bold">{deskT.colPreferencesLocation}:</strong>{' '}
                            <span>{getLocalizedLocation(reqItem.location, language)}</span>
                          </div>
                          {reqItem.budget && (
                            <div className="min-w-0 break-words leading-snug">
                              <strong className="font-bold">{pp.amountLabel}:</strong>{' '}
                              <span>{reqItem.budget}</span>
                            </div>
                          )}
                          {reqItem.genderPreference && (
                            <div className="min-w-0 break-words leading-snug">
                              <strong className="font-bold">{deskT.genderPreferenceLabel}:</strong>{' '}
                              <span>{getLocalizedGenderPreference(reqItem.genderPreference, language)}</span>
                            </div>
                          )}
                        </div>
                        {(reqItem.notes || reqItem.additionalNotes) && (
                          <div className="pt-1.5 border-t border-[#004AAD]/15 dark:border-white/20 text-[11px] font-medium break-words">
                            <strong className="font-bold">{pp.growthLabel || 'Notes'}:</strong>{' '}
                            <span>{reqItem.notes || reqItem.additionalNotes}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="p-6 bg-[#004AAD] text-white rounded-3xl border-2 border-white shadow-lg space-y-3">
              <GraduationCap className="w-8 h-8 text-white" />
              <h4 className="text-base font-black">{deskT.parentRequestsTitle}</h4>
              <p className="text-xs leading-relaxed text-white/95">
                {deskT.requestCustomTutorModalSubtitle}
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-[#004AAD] rounded-3xl border-2 border-[#004AAD] dark:border-white shadow-lg space-y-2 text-[#004AAD] dark:text-white">
              <h4 className="text-sm font-black uppercase tracking-wider">{cardTr.coordinationDeskTitle}</h4>
              <p className="text-xs font-semibold">
                {deskT.parentRequestsSubtitle}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CENTER & TUTOR SUPPORT */}
      {activeTab === 'support' && (
        <div
          data-desk-panel={PARENT_DESK_TO_SLUG.support}
          data-desk-label={getDeskDisplayLabel('parent', 'support')}
          {...deskContextHandlers}
          className="space-y-6 pb-24 sm:pb-12 w-full max-w-full min-w-0 overflow-x-hidden"
        >
          <div className="bg-white dark:bg-[#004AAD] rounded-2xl px-5 py-4 border-2 border-[#004AAD] dark:border-white shadow-xs flex flex-wrap items-center justify-between gap-3 text-[#004AAD] dark:text-white">
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-[#004AAD] dark:text-white">
                {cardTr.inquiriesAndGuidance || pp.tabSupport}
              </h3>
              <p className="text-xs text-[#004AAD] dark:text-white">
                {cardTr.coordinationDeskSubtitle || 'Need to reschedule a tutorial session, request a subject adjustment, or reach an academic advisor?'}
              </p>
            </div>
            <DeskCopyLinkButton
              isCopied={copiedDeskSlug === PARENT_DESK_TO_SLUG.support}
              onCopy={() => handleCopyParentDeskLink('support')}
              deskLabel={getDeskDisplayLabel('parent', 'support')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-w-0 max-w-full">
          <div className="md:col-span-6 space-y-6 min-w-0 max-w-full">
            <div className="bg-white dark:bg-[#004AAD] rounded-2xl p-4 sm:p-6 border-2 border-[#004AAD] dark:border-white shadow-sm text-[#004AAD] dark:text-white min-w-0 max-w-full overflow-hidden">
              <h3 className="text-lg font-bold text-[#004AAD] dark:text-white mb-2 break-words">
                {cardTr.coordinationDeskTitle || 'Ador Tutorial Center Coordination Desk'}
              </h3>
              <p className="text-xs text-[#004AAD] dark:text-white mb-6 break-words">
                {cardTr.coordinationDeskSubtitle || 'Need to reschedule a tutorial session, request a subject adjustment, or reach an academic advisor?'}
              </p>

              <div className="space-y-4 min-w-0 max-w-full">
                <a
                  href="https://t.me/adortutors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-white dark:bg-[#004AAD] rounded-xl border border-[#004AAD] dark:border-white transition-colors group cursor-pointer text-[#004AAD] dark:text-white min-w-0 max-w-full"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-lg bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white flex items-center justify-center shrink-0">
                      <Send className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs block break-words">{cardTr.telegramChannelLabel || 'Official Telegram Coordinator'}</span>
                      <span className="text-sm font-bold block break-words">@adortutors</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold underline inline-flex items-center gap-1 shrink-0 ml-auto">
                    <span>{cardTr.openChannelBtn || 'Contact Coordinator'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </a>

                <a
                  href="mailto:info@adortutorial.com"
                  className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-white dark:bg-[#004AAD] rounded-xl border border-[#004AAD] dark:border-white transition-colors group cursor-pointer text-[#004AAD] dark:text-white min-w-0 max-w-full"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-lg bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs block break-words">{cardTr.emailSupportLabel || 'Email Support (Click to compose)'}</span>
                      <span className="text-sm font-bold block break-all">info@adortutorial.com</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold underline inline-flex items-center gap-1 shrink-0 ml-auto">
                    <span>{cardTr.sendEmailBtn || 'Send Email'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </a>

                <a
                  href="tel:+251912629431"
                  className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-white dark:bg-[#004AAD] rounded-xl border border-[#004AAD] dark:border-white transition-colors group cursor-pointer text-[#004AAD] dark:text-white min-w-0 max-w-full"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-lg bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs block break-words">{cardTr.callHotlineLabel || 'Call Hotline'}</span>
                      <span className="text-sm font-bold block break-words">+251 912 629 431</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold underline inline-flex items-center gap-1 shrink-0 ml-auto">
                    <span>{cardTr.callNowBtn || 'Call Now'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </a>

                <a
                  href="tel:+251961173718"
                  className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-white dark:bg-[#004AAD] rounded-xl border border-[#004AAD] dark:border-white transition-colors group cursor-pointer text-[#004AAD] dark:text-white min-w-0 max-w-full"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-lg bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs block break-words">{cardTr.callDirectLabel || 'Call Direct'}</span>
                      <span className="text-sm font-bold block break-words">+251 961 173 718</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold underline inline-flex items-center gap-1 shrink-0 ml-auto">
                    <span>{cardTr.callNowBtn || 'Call Now'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-6 min-w-0 max-w-full">
            <div className="bg-white dark:bg-[#004AAD] rounded-2xl p-4 sm:p-6 border-2 border-[#004AAD] dark:border-white shadow-sm text-[#004AAD] dark:text-white min-w-0 max-w-full overflow-hidden">
              <h3 className="text-lg font-bold text-[#004AAD] dark:text-white mb-1">{cardTr.inquiryFormTitle || 'Quick Message to Coordinator'}</h3>
              <p className="text-xs text-[#004AAD] dark:text-white mb-4">{cardTr.inquiryFormDesc || 'Send a direct message to Ador administration.'}</p>

              <form onSubmit={handleSendInquiry} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] dark:text-white mb-1.5">
                    {cardTr.inquiryTopicLabel || 'Inquiry Topic'}
                  </label>
                  <select
                    value={inquirySubject}
                    onChange={(e) => setInquirySubject(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border-2 border-[#004AAD] dark:border-white text-sm text-[#004AAD] dark:text-white bg-white dark:bg-[#004AAD] focus:outline-none"
                  >
                    <option value="Session Rescheduling">{cardTr.inquiryTopicRescheduling || 'Session Rescheduling'}</option>
                    <option value="Tutor Feedback / Change">{cardTr.inquiryTopicTutorFeedback || 'Tutor Feedback or Adjustment'}</option>
                    <option value="Payment Inquiry">{cardTr.inquiryTopicPayment || 'Payment / Receipt Inquiry'}</option>
                    <option value="Exam Preparation Strategy">{cardTr.inquiryTopicExamStrategy || 'National / Ministry Exam Strategy'}</option>
                    <option value="Curriculum Progress">{extraTr.topicCurriculum || 'Curriculum & Syllabus Coverage'}</option>
                    <option value="Homework Feedback">{extraTr.topicHomework || 'Homework & Diagnostic Review'}</option>
                    <option value="Tech Support">{extraTr.topicTech || 'Online Tutoring & Tech Support'}</option>
                    <option value="Additional Hours">{extraTr.topicAdditional || 'Request Additional Tutoring Days / Hours'}</option>
                    <option value="Billing Verification">{extraTr.topicBilling || 'Billing & Receipt Confirmation'}</option>
                    <option value="Urgent Escalation">{extraTr.topicUrgent || 'Urgent Academic Escalation'}</option>
                    <option value="Custom">{extraTr.customInquiryOption || 'Other / Custom Inquiry Topic (Write your own)'}</option>
                  </select>

                  {inquirySubject === 'Custom' && (
                    <div className="mt-2.5 animate-fade-in">
                      <label className="block text-xs font-semibold text-[#004AAD] dark:text-white mb-1">
                        {extraTr.customInquiryLabel || 'Specify Custom Inquiry Topic'} <span>*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={customInquiryText}
                        onChange={(e) => setCustomInquiryText(e.target.value)}
                        placeholder={extraTr.customInquiryPlaceholder || 'Enter your specific topic or question...'}
                        className="w-full px-3.5 py-2 rounded-xl border-2 border-[#004AAD] dark:border-white text-sm text-[#004AAD] dark:text-white bg-white dark:bg-[#004AAD] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] dark:text-white mb-1.5">
                    {cardTr.inquiryDetailsLabel || 'Message Details'}
                  </label>
                  <textarea
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    required
                    placeholder={cardTr.inquiryPlaceholder || 'Describe your request or schedule update...'}
                    rows={4}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#004AAD] dark:border-white text-sm text-[#004AAD] dark:text-white bg-white dark:bg-[#004AAD] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={inquirySent}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white dark:text-[#004AAD] bg-[#004AAD] dark:bg-white border-2 border-[#004AAD] dark:border-white transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {inquirySent ? (cardTr.inquiryDispatchedBtn || 'Message Dispatched!') : (cardTr.inquirySendBtn || 'Send Inquiry to Coordination Desk')}
                </button>
              </form>

              {inquirySent && (
                <div className="mt-4 p-4 rounded-xl bg-white border-2 border-[#004AAD] text-[#004AAD] space-y-2 animate-fade-in">
                  <p className="font-black text-xs uppercase tracking-wider">{cardTr.inquiryDispatchedBtn || 'Message Dispatched!'}</p>
                  <div className="space-y-1 text-xs font-semibold">
                    <p className="font-bold">Ador Tutorial Center Contact Information & Telegram Coordination:</p>
                    <p>Hotline: +251 912 629 431 / +251 961 173 718</p>
                    <p>Email: info@adortutorial.com</p>
                    <p>Address: Bole Medhanealem, Addis Ababa, Ethiopia</p>
                    <p>Official Telegram Coordinator: @adortutors (https://t.me/adortutors)</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

          {/* Sent Inquiries & Live Admin Response Thread */}
          <div className="bg-white dark:bg-[#004AAD] rounded-2xl p-4 sm:p-6 border-2 border-[#004AAD] dark:border-white shadow-sm text-[#004AAD] dark:text-white space-y-4 min-w-0 max-w-full overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#004AAD] dark:border-white pb-3">
              <div className="min-w-0">
                <h4 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>Sent Inquiries &amp; Admin Responses</span>
                </h4>
                <p className="text-xs opacity-90">
                  Track every question sent to Ador Administration and view live coordinator replies.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border border-[#004AAD] dark:border-white shrink-0">
                {myInquiries.length}
              </span>
            </div>

            {myInquiries.length === 0 ? (
              <div className="p-6 rounded-xl border-2 border-dashed border-[#004AAD]/40 dark:border-white/40 text-center text-xs font-bold">
                No inquiries sent yet. Use the form above to message the coordination desk.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0 max-w-full">
                {myInquiries.map((inq) => {
                  const responses: Array<{ id: string; message: string; respondedAt: string; respondedBy: string }> =
                    Array.isArray(inq.responseHistory) && inq.responseHistory.length > 0
                      ? inq.responseHistory
                      : inq.adminReply
                      ? [
                          {
                            id: 'reply-main',
                            message: inq.adminReply,
                            respondedAt: inq.respondedAt || '',
                            respondedBy: inq.respondedBy || 'Ador Administration',
                          },
                        ]
                      : [];
                  const statusLabel =
                    inq.status === 'resolved'
                      ? 'Resolved'
                      : responses.length > 0 || inq.status === 'contacted'
                      ? 'Responded'
                      : 'Pending Review';
                  return (
                    <div
                      key={inq.id}
                      className="p-4 rounded-2xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white space-y-3 min-w-0 max-w-full overflow-hidden"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#004AAD]/30 dark:border-white/30">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] text-xs font-black break-words max-w-full">
                          {inq.subject || 'Inquiry'}
                        </span>
                        <span className="text-[11px] font-black px-2 py-0.5 rounded-full border border-[#004AAD] dark:border-white">
                          {statusLabel}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                        {inq.message}
                      </p>
                      <p className="text-[11px] font-bold opacity-80">
                        Sent: {inq.date || (inq.submittedAt ? new Date(inq.submittedAt).toLocaleDateString() : '')}
                      </p>

                      {responses.length > 0 ? (
                        <div className="space-y-2 pt-2 border-t border-[#004AAD]/30 dark:border-white/30">
                          <span className="text-[11px] font-black uppercase tracking-wider block">
                            Admin Response{responses.length > 1 ? `s (${responses.length})` : ''}
                          </span>
                          {responses.map((resp) => (
                            <div
                              key={resp.id}
                              className="p-3 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border border-[#004AAD] dark:border-white space-y-1 text-xs"
                            >
                              <p className="font-semibold leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                                {resp.message}
                              </p>
                              <p className="text-[10px] font-bold opacity-90">
                                {resp.respondedBy || 'Ador Administration'}
                                {resp.respondedAt ? ` • ${new Date(resp.respondedAt).toLocaleString()}` : ''}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-xl border border-dashed border-[#004AAD]/50 dark:border-white/50 text-[11px] font-bold">
                          Awaiting coordinator reply.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MANDATORY DECLINE REASON MODAL */}
      {declineModalReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#004AAD]/80 backdrop-blur-xs overflow-hidden overscroll-contain animate-fade-in">
          <div className="app-modal-container bg-white dark:bg-[#004AAD] rounded-2xl max-w-lg w-full max-h-[90vh] h-fit p-5 sm:p-6 shadow-2xl border border-[#004AAD] dark:border-white space-y-4 text-[#004AAD] dark:text-white">
            
            <div className="w-full flex items-center justify-between gap-3 pb-3 border-b border-[#004AAD] dark:border-white shrink-0 relative">
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#004AAD] border border-[#004AAD] dark:border-white flex items-center justify-center text-[#004AAD] dark:text-white shrink-0">
                  <XCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black text-[#004AAD] dark:text-white truncate">
                    {pp.declineReportBtn}
                  </h3>
                  <p className="text-xs text-[#004AAD] dark:text-white truncate">
                    {getLocalizedMonth(declineModalReport.month, language)} &bull; {getLocalizedPersonName(declineModalReport.studentName, language)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-auto shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setDeclineModalReport(null);
                    setDeclineReason('');
                    setDeclineError('');
                  }}
                  className="w-8 h-8 rounded-full bg-white dark:bg-[#004AAD] hover:bg-white dark:hover:bg-[#004AAD] flex items-center justify-center text-[#004AAD] dark:text-white transition-colors ml-1 cursor-pointer"
                  aria-label="Close"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Mandatory Policy Notice */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#004AAD] border border-[#004AAD] dark:border-white text-xs text-[#004AAD] dark:text-white space-y-1">
              <p className="font-bold flex items-center gap-1.5 text-[#004AAD] dark:text-white">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {pp.feedbackPromptLabel}
              </p>
              <p className="leading-relaxed text-[11px] text-[#004AAD] dark:text-white">
                {pp.reportsSubtitle}
              </p>
            </div>

            <form onSubmit={handleConfirmDecline} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-[#004AAD] dark:text-white">
                    {pp.feedbackPromptLabel} <span className="text-[#004AAD] font-extrabold dark:text-white">*</span>
                  </label>
                  <span className="text-[11px] text-[#004AAD] dark:text-white">
                    {declineReason.length}
                  </span>
                </div>

                <textarea
                  required
                  rows={4}
                  value={declineReason}
                  onChange={(e) => {
                    setDeclineReason(e.target.value);
                    if (declineError) setDeclineError('');
                  }}
                  placeholder={pp.feedbackPlaceholder}
                  className={`w-full p-3 text-xs sm:text-sm rounded-xl border ${
                    declineError 
                      ? 'border-[#004AAD] ring-2 ring-[#004AAD]' 
                      : 'border-[#004AAD] dark:border-white focus:border-[#004AAD] focus:ring-2 focus:ring-[#004AAD]'
                  } bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white placeholder:text-[#004AAD] focus:outline-none transition-all`}
                />

                {declineError && (
                  <p className="text-xs text-[#004AAD] dark:text-white font-semibold flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {declineError}
                  </p>
                )}
              </div>

              {/* Quick Prompt Tags to help parents fill quickly */}
              <div className="space-y-1">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    extraTr.declinePresetHoursExceed || 'Reported hours exceed actual tutoring sessions',
                    extraTr.declinePresetSessionsCancelled || 'Two sessions were cancelled without makeup',
                    extraTr.declinePresetHomework || 'Homework feedback was not provided',
                    extraTr.declinePresetCurriculum || 'Curriculum chapters were not completed',
                  ].map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setDeclineReason(preset)}
                      className="px-2 py-1 rounded-md bg-white dark:bg-[#004AAD] hover:bg-white dark:hover:bg-[#004AAD] text-[10px] text-[#004AAD] dark:text-white font-medium transition-colors text-left"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#004AAD] dark:border-white flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeclineModalReport(null);
                    setDeclineReason('');
                    setDeclineError('');
                  }}
                  className="ador-declined-btn px-4 py-2 rounded-xl text-xs font-bold text-[#004AAD] bg-white border-[1.5px] border-[#004AAD] hover:bg-[#004AAD] hover:text-white transition-colors cursor-pointer"
                >
                  {deskT.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#004AAD] hover:bg-[#004AAD] border-[1.5px] border-white dark:border-white active:scale-95 shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-4 h-4 text-white" />
                  <span>{deskT.confirmBtn} &bull; {pp.declineReportBtn}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Change Password Modal for Parent */}
      {isChangePasswordOpen && (
        <React.Suspense fallback={null}>
          <ChangePasswordModal
            isOpen={isChangePasswordOpen}
            onClose={() => setIsChangePasswordOpen(false)}
            userEmail={parentDisplayEmail}
            userRole="parent"
            language={language}
            onSuccessToast={(msg) => showToast('success', msg, 'Password Updated')}
          />
        </React.Suspense>
      )}

      {/* Monthly Report PDF Preview Modal for Parent */}
      {selectedReportForPdf && (
        <React.Suspense fallback={null}>
          <MonthlyReportPdfModal
            isOpen={Boolean(selectedReportForPdf)}
            onClose={() => setSelectedReportForPdf(null)}
            report={selectedReportForPdf}
            tutorName={selectedReportForPdf.tutorName}
            language={language}
            onDownloadPdf={() => handleDownloadMonthlyReportPdf(selectedReportForPdf)}
          />
        </React.Suspense>
      )}

      <DeskContextPopup
        menu={deskContextMenu}
        coords={menuCoords}
        menuRef={menuRef}
        onClose={closeMenu}
        onCopyLink={handleCopyDeskLinkFromMenu}
        onJumpToDeskHeader={handleJumpToDeskHeader}
        onShareLink={handleShareDeskLinkFromMenu}
        onJumpToTop={handleJumpToTopFromMenu}
      />

    </div>
  );
};
