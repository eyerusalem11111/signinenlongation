import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  GraduationCap,
  RefreshCw,
  Search,
  Send,
  X,
} from 'lucide-react';
import type { QualificationDocReviewStatus, TutorAcademicQualificationDoc } from '../types';
import { safeStorage } from '../utils/safeStorage';
import { syncManager } from '../utils/syncManager';
import {
  formatQualificationDateLabel,
  formatQualificationStatusLabel,
  loadQualificationDocsFromStorage,
  QUALIFICATION_STORAGE_KEY,
  triggerSafeDocumentDownload,
} from '../utils/qualificationUtils';
const SafeDocumentViewer = React.lazy(() =>
  import('./SafeDocumentViewer').then((m) => ({ default: m.SafeDocumentViewer }))
);

interface AdminQualificationReviewDeskProps {
  reviewerName?: string;
  showToast?: (type: 'success' | 'error' | 'info' | 'warning', message: string, title?: string) => void;
  onPendingCountChange?: (count: number) => void;
}

type StatusFilter = 'all' | QualificationDocReviewStatus;

export const AdminQualificationReviewDesk: React.FC<AdminQualificationReviewDeskProps> = ({
  reviewerName = 'Ador Admin',
  showToast,
  onPendingCountChange,
}) => {
  const [docs, setDocs] = useState<TutorAcademicQualificationDoc[]>(() =>
    loadQualificationDocsFromStorage()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [syncingDocIds, setSyncingDocIds] = useState<Record<string, boolean>>({});
  const pendingDocIdsRef = useRef<Set<string>>(new Set());
  const docsRef = useRef<TutorAcademicQualificationDoc[]>(docs);
  docsRef.current = docs;
  const [reuploadDocId, setReuploadDocId] = useState<string | null>(null);
  const [reuploadNote, setReuploadNote] = useState('');
  const [actionError, setActionError] = useState('');
  const [previewDoc, setPreviewDoc] = useState<TutorAcademicQualificationDoc | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [loadingAttachmentId, setLoadingAttachmentId] = useState<string | null>(null);

  const ensureDocFileUrl = async (
    doc: TutorAcademicQualificationDoc
  ): Promise<TutorAcademicQualificationDoc | null> => {
    if (doc.fileUrl && !doc.attachmentDeferred) {
      return doc;
    }
    setLoadingAttachmentId(doc.id);
    setActionError('');
    try {
      const fetchedUrl = await syncManager.fetchQualificationAttachment(doc.id);
      if (!fetchedUrl) {
        setActionError('Could not load document attachment from server. Please refresh and retry.');
        return null;
      }
      const hydratedDoc: TutorAcademicQualificationDoc = {
        ...doc,
        fileUrl: fetchedUrl,
        attachmentDeferred: false,
        hasAttachment: true,
      };
      setDocs((prev) => prev.map((item) => (item.id === doc.id ? hydratedDoc : item)));
      return hydratedDoc;
    } catch {
      setActionError('Failed to fetch document attachment. Please retry.');
      return null;
    } finally {
      setLoadingAttachmentId(null);
    }
  };

  const syncFromWordPress = async () => {
    setIsSyncing(true);
    try {
      await syncManager.pullScopedTabData('qualifications', 'academicQualificationDocs,tutors');
      setDocs(loadQualificationDocsFromStorage());
    } catch {
      // Non-blocking fallback keeps cached documents visible
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const refreshFromStorage = () => {
      setDocs(loadQualificationDocsFromStorage());
    };
    refreshFromStorage();
    void syncFromWordPress();
    window.addEventListener('ador_storage_updated', refreshFromStorage);
    const unsub = syncManager.subscribe((event) => {
      if (event.key === QUALIFICATION_STORAGE_KEY && Array.isArray(event.value)) {
        setDocs(event.value);
      }
    });
    return () => {
      window.removeEventListener('ador_storage_updated', refreshFromStorage);
      unsub();
    };
  }, []);

  const counts = useMemo(() => {
    const pending = docs.filter((d) => !d.status || d.status === 'pending_review').length;
    const approved = docs.filter((d) => d.status === 'approved').length;
    const reupload = docs.filter((d) => d.status === 'reupload_requested').length;
    return { all: docs.length, pending, approved, reupload };
  }, [docs]);

  useEffect(() => {
    onPendingCountChange?.(counts.pending);
  }, [counts.pending, onPendingCountChange]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...docs]
      .filter((d) => {
        if (!d) return false;
        const normalizedStatus: QualificationDocReviewStatus = d.status || 'pending_review';
        if (statusFilter !== 'all' && normalizedStatus !== statusFilter) return false;
        if (!q) return true;
        const haystack = [
          d.tutorName,
          d.tutorEmail,
          d.tutorId,
          d.documentTitle,
          d.qualificationTier,
          d.institutionName,
          d.fileName,
          d.graduationYear,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }, [docs, searchQuery, statusFilter]);

  const persistReviewDecision = (
    targetDoc: TutorAcademicQualificationDoc,
    nextStatus: QualificationDocReviewStatus,
    note?: string
  ) => {
    if (pendingDocIdsRef.current.has(targetDoc.id)) return;
    setActionError('');

    const nowTs = Date.now();
    const cleanedNote = note?.trim() || '';
    const previousDoc = docsRef.current.find((d) => d.id === targetDoc.id) || targetDoc;
    const updatedDoc: TutorAcademicQualificationDoc = {
      ...previousDoc,
      status: nextStatus,
      adminNote: cleanedNote || undefined,
      reviewedAt: new Date(nowTs).toISOString(),
      reviewedBy: reviewerName,
      updatedAt: nowTs,
    };
    if (!cleanedNote) {
      delete updatedDoc.adminNote;
    }

    // 1. Synchronous same-frame optimistic UI update + local cache + cross-tab broadcast
    pendingDocIdsRef.current.add(targetDoc.id);
    setSyncingDocIds((prev) => ({ ...prev, [targetDoc.id]: true }));
    const nextAll = docsRef.current.map((d) => (d.id === targetDoc.id ? updatedDoc : d));
    docsRef.current = nextAll;
    setDocs(nextAll);
    try {
      safeStorage.setItem(QUALIFICATION_STORAGE_KEY, JSON.stringify(nextAll));
      syncManager.broadcast(QUALIFICATION_STORAGE_KEY, nextAll, false);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('ador_storage_updated'));
      }
    } catch {}

    setReuploadDocId(null);
    setReuploadNote('');
    showToast?.(
      'success',
      nextStatus === 'approved'
        ? `${targetDoc.documentTitle} approved for ${targetDoc.tutorName}.`
        : `Re-upload requested for ${targetDoc.tutorName}'s ${targetDoc.documentTitle}.`,
      nextStatus === 'approved' ? 'Qualification Approved' : 'Re-upload Requested'
    );

    // 2. Non-blocking background WordPress REST/AJAX save with automatic rollback on failure
    void syncManager
      .commitStateMutationToServer({
        academicQualificationDocs: [updatedDoc],
        fastStatusUpdate: true,
      })
      .catch(() => {
        const rolledBack = docsRef.current.map((d) =>
          d.id === targetDoc.id && d.updatedAt === nowTs ? previousDoc : d
        );
        docsRef.current = rolledBack;
        setDocs(rolledBack);
        try {
          safeStorage.setItem(QUALIFICATION_STORAGE_KEY, JSON.stringify(rolledBack));
          syncManager.broadcast(QUALIFICATION_STORAGE_KEY, rolledBack, false);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('ador_storage_updated'));
          }
        } catch {}
        const errMsg =
          'Failed to persist review decision to WordPress server. Status reverted — please retry.';
        setActionError(errMsg);
        showToast?.('error', errMsg, 'Save Failed');
      })
      .finally(() => {
        pendingDocIdsRef.current.delete(targetDoc.id);
        setSyncingDocIds((prev) => {
          const next = { ...prev };
          delete next[targetDoc.id];
          return next;
        });
      });
  };

  const renderStatusBadge = (status?: QualificationDocReviewStatus) => {
    const label = formatQualificationStatusLabel(status);
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#004AAD] text-white text-[11px] font-black shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{label}</span>
        </span>
      );
    }
    if (status === 'reupload_requested') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#004AAD] text-white text-[11px] font-black border border-[#004AAD] shrink-0">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{label}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#004AAD] text-[11px] font-black border-2 border-[#004AAD] shrink-0">
        <Clock className="w-3.5 h-3.5" />
        <span>{label}</span>
      </span>
    );
  };

  return (
    <div className="space-y-5 w-full max-w-full min-w-0 text-[#004AAD]">
      {/* Header Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#004AAD] text-white border-2 border-[#004AAD] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white text-[#004AAD] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-black text-white break-words">
              Recent Highest Academic Qualification Documents
            </h2>
            <p className="text-xs text-white/90 mt-0.5 break-words">
              Review, preview, download, approve, or request re-upload / reject tutors&apos; submitted academic qualification documents.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void syncFromWordPress()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#004AAD] text-xs font-black hover:opacity-90 disabled:opacity-70 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Refresh'}</span>
          </button>
          <span className="px-3 py-1 rounded-full bg-white text-[#004AAD] text-xs font-black">
            {counts.pending} Pending
          </span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl bg-white border-2 border-[#004AAD] space-y-3 w-full max-w-full overflow-hidden">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#004AAD] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by tutor name, email, ID, degree title, or university..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]/25"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'pending_review', label: `Pending (${counts.pending})` },
              { id: 'approved', label: `Approved (${counts.approved})` },
              { id: 'reupload_requested', label: `Re-upload Requested (${counts.reupload})` },
            ] as Array<{ id: StatusFilter; label: string }>
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setStatusFilter(btn.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                statusFilter === btn.id
                  ? 'bg-[#004AAD] text-white border-[#004AAD]'
                  : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD]/10'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div role="alert" className="p-3 rounded-xl bg-[#004AAD] text-white text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Documents List */}
      {filteredDocs.length === 0 ? (
        <div className="p-8 rounded-2xl border-2 border-dashed border-[#004AAD]/40 bg-white text-center space-y-1">
          <GraduationCap className="w-9 h-9 mx-auto text-[#004AAD]/60" />
          <p className="text-sm font-black text-[#004AAD]">
            No qualification documents match this filter
          </p>
          <p className="text-xs text-[#004AAD]/80">
            Tutor uploads from the Recent Highest Academic Qualification Documents desk appear here automatically for verification.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredDocs.map((doc) => {
            const isBusy = Boolean(syncingDocIds[doc.id]);
            const isReuploadOpen = reuploadDocId === doc.id;
            return (
              <div
                key={doc.id}
                className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-[#004AAD] space-y-3 w-full max-w-full overflow-hidden min-w-0 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 min-w-0">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <h3 className="text-sm sm:text-base font-black text-[#004AAD] break-words">
                        {doc.documentTitle}
                      </h3>
                      {doc.qualificationTier && (
                        <span className="px-2 py-0.5 rounded-full border border-[#004AAD] bg-white text-[#004AAD] text-[10px] font-bold">
                          {doc.qualificationTier}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-extrabold text-[#004AAD] break-words">
                      {doc.tutorName}
                      {doc.tutorId ? ` · ${doc.tutorId}` : ''}
                      {doc.tutorEmail ? ` · ${doc.tutorEmail}` : ''}
                    </p>
                    <p className="text-xs font-semibold text-[#004AAD]/80 break-words">
                      {[
                        doc.institutionName,
                        formatQualificationDateLabel(doc.graduationYear),
                        doc.fileName,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <p className="text-[11px] font-medium text-[#004AAD]/70 break-words">
                      Uploaded {new Date(doc.uploadedAt).toLocaleString()}
                      {doc.reviewedAt
                        ? ` · Reviewed ${new Date(doc.reviewedAt).toLocaleString()}${doc.reviewedBy ? ` by ${doc.reviewedBy}` : ''}`
                        : ''}
                    </p>
                  </div>
                  {renderStatusBadge(doc.status)}
                </div>

                {doc.adminNote && !isReuploadOpen && (
                  <div className="p-3 rounded-xl bg-[#004AAD] text-white text-xs font-bold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-white/85 block font-black">
                        Latest Admin Note
                      </span>
                      <span className="break-words">{doc.adminNote}</span>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#004AAD]/20">
                  <button
                    type="button"
                    disabled={loadingAttachmentId === doc.id}
                    onClick={async () => {
                      const readyDoc = await ensureDocFileUrl(doc);
                      if (readyDoc) setPreviewDoc(readyDoc);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] text-xs font-bold hover:bg-[#004AAD] hover:text-white disabled:opacity-60 transition cursor-pointer"
                  >
                    {loadingAttachmentId === doc.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{loadingAttachmentId === doc.id ? 'Loading...' : 'Preview'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={loadingAttachmentId === doc.id}
                    onClick={async () => {
                      const readyDoc = await ensureDocFileUrl(doc);
                      if (readyDoc) {
                        void triggerSafeDocumentDownload(readyDoc.fileUrl, readyDoc.fileName);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] text-xs font-bold hover:bg-[#004AAD] hover:text-white disabled:opacity-60 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy || doc.status === 'approved'}
                    onClick={() => persistReviewDecision(doc, 'approved')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#004AAD] text-white text-xs font-black hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                  >
                    {isBusy && doc.status !== 'approved' ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>{doc.status === 'approved' ? 'Approved' : 'Approve'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      if (isReuploadOpen) {
                        setReuploadDocId(null);
                        setReuploadNote('');
                      } else {
                        setReuploadDocId(doc.id);
                        setReuploadNote(doc.adminNote || '');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] text-xs font-black hover:bg-[#004AAD] hover:text-white disabled:opacity-50 transition cursor-pointer"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Request Re-upload / Reject</span>
                  </button>
                </div>

                {isReuploadOpen && (
                  <div className="p-3.5 rounded-xl border-2 border-[#004AAD] bg-white space-y-2.5">
                    <label className="block text-xs font-black text-[#004AAD]">
                      Review Note (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={reuploadNote}
                      onChange={(e) => setReuploadNote(e.target.value)}
                      placeholder="Optional: e.g. Scan is blurry or missing official stamp. Please upload a clearer PDF."
                      className="w-full px-3 py-2 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]/25"
                    />
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReuploadDocId(null);
                          setReuploadNote('');
                        }}
                        className="px-3 py-1.5 rounded-xl border border-[#004AAD] bg-white text-[#004AAD] text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => persistReviewDecision(doc, 'reupload_requested', reuploadNote)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#004AAD] text-white text-xs font-black disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Re-upload Request</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Inline Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-[10020] flex items-center justify-center p-2 sm:p-4 bg-[#004AAD]/85 backdrop-blur-xs">
          <div className="w-full max-w-[95vw] sm:max-w-4xl max-h-[90dvh] bg-white rounded-2xl border-2 border-[#004AAD] shadow-2xl flex flex-col overflow-hidden text-[#004AAD]">
            <div className="px-4 py-3 bg-[#004AAD] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black truncate">{previewDoc.documentTitle}</p>
                <p className="text-[11px] text-white/85 truncate">{previewDoc.tutorName} · {previewDoc.fileName}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="w-8 h-8 rounded-full border border-white text-white hover:bg-white hover:text-[#004AAD] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-3">
              <React.Suspense
                fallback={
                  <div className="p-8 text-center text-xs font-bold text-[#004AAD]">
                    Loading document preview...
                  </div>
                }
              >
                <SafeDocumentViewer
                  url={previewDoc.fileUrl}
                  title={previewDoc.documentTitle}
                  fileName={previewDoc.fileName}
                  mimeType={previewDoc.mimeType}
                  fileSize={previewDoc.size}
                  tutorName={previewDoc.tutorName}
                  docType={previewDoc.qualificationTier || 'Academic Qualification'}
                  uploadedAt={previewDoc.uploadedAt}
                  onDownload={() =>
                    triggerSafeDocumentDownload(previewDoc.fileUrl, previewDoc.fileName)
                  }
                />
              </React.Suspense>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
