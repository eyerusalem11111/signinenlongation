import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  GraduationCap,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import type {
  QualificationDocReviewStatus,
  TutorAcademicQualificationDoc,
  TutorProfile,
  TutorRegistration21,
} from '../types';
import {
  readFileAsDataUrlRecord,
  uploadBinaryFileToServer,
} from '../utils/documentVaultDb';
import { safeStorage } from '../utils/safeStorage';
import { syncManager } from '../utils/syncManager';
import {
  formatQualificationDateLabel,
  formatQualificationStatusLabel,
  loadQualificationDocsFromStorage,
  QUALIFICATION_STORAGE_KEY,
  triggerSafeDocumentDownload,
} from '../utils/qualificationUtils';
export {
  formatQualificationDateLabel,
  formatQualificationStatusLabel,
  loadQualificationDocsFromStorage,
  QUALIFICATION_STORAGE_KEY,
  triggerSafeDocumentDownload,
};
const SafeDocumentViewer = React.lazy(() =>
  import('./SafeDocumentViewer').then((m) => ({ default: m.SafeDocumentViewer }))
);

const QUALIFICATION_TIERS = [
  'PhD',
  'MSc/MA',
  'BSc/BA/LLB',
  'Postgraduate Diploma',
  'Diploma / TVET',
  'Student(University)',
  'Certificate',
  'Other',
];

const MAX_QUAL_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

interface AcademicQualificationDeskProps {
  tutor: TutorProfile;
  regRecord?: TutorRegistration21 | null;
  showToast?: (type: 'success' | 'error' | 'info' | 'warning', message: string, title?: string) => void;
}

export const AcademicQualificationDesk: React.FC<AcademicQualificationDeskProps> = ({
  tutor,
  regRecord,
  showToast,
}) => {
  const [allDocs, setAllDocs] = useState<TutorAcademicQualificationDoc[]>(() =>
    loadQualificationDocsFromStorage()
  );
  const [documentTitle, setDocumentTitle] = useState('');
  const rawInitialTier = String(regRecord?.qualificationTier || tutor.education || 'BSc/BA/LLB').trim();
  const initialTierIsPreset = QUALIFICATION_TIERS.includes(rawInitialTier);
  const [qualificationTier, setQualificationTier] = useState(
    initialTierIsPreset ? rawInitialTier : 'Other'
  );
  const [customQualificationTier, setCustomQualificationTier] = useState(
    initialTierIsPreset ? '' : rawInitialTier
  );
  const [institutionName, setInstitutionName] = useState('');
  const todayIso = new Date().toISOString().split('T')[0];
  const [graduationYear, setGraduationYear] = useState(todayIso);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replacingDocId, setReplacingDocId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [loadingAttachmentId, setLoadingAttachmentId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    url: string;
    fileName?: string;
    mimeType?: string;
    fileSize?: number;
    uploadedAt?: string;
  } | null>(null);

  const ensureTutorDocFileUrl = async (
    doc: TutorAcademicQualificationDoc
  ): Promise<TutorAcademicQualificationDoc | null> => {
    if (doc.fileUrl && !doc.attachmentDeferred) return doc;
    setLoadingAttachmentId(doc.id);
    setFormError('');
    try {
      const fetchedUrl = await syncManager.fetchQualificationAttachment(doc.id);
      if (!fetchedUrl) {
        setFormError('Could not load document attachment from server. Please try again.');
        return null;
      }
      const hydrated: TutorAcademicQualificationDoc = {
        ...doc,
        fileUrl: fetchedUrl,
        attachmentDeferred: false,
        hasAttachment: true,
      };
      setAllDocs((prev) => prev.map((d) => (d.id === doc.id ? hydrated : d)));
      return hydrated;
    } catch {
      setFormError('Could not load document attachment from server.');
      return null;
    } finally {
      setLoadingAttachmentId(null);
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const openDatePicker = () => {
    const el = dateInputRef.current;
    if (!el) return;
    try {
      if (typeof (el as HTMLInputElement & { showPicker?: () => void }).showPicker === 'function') {
        (el as HTMLInputElement & { showPicker: () => void }).showPicker();
        return;
      }
    } catch {
      // Fallback to focus
    }
    el.focus();
  };

  useEffect(() => {
    const refreshFromStorage = () => {
      setAllDocs(loadQualificationDocsFromStorage());
    };
    refreshFromStorage();
    void syncManager.pullUnifiedStateFromServer(true, { skipSince: true }).catch(() => {});
    window.addEventListener('ador_storage_updated', refreshFromStorage);
    const unsub = syncManager.subscribe((event) => {
      if (event.key === QUALIFICATION_STORAGE_KEY && Array.isArray(event.value)) {
        setAllDocs(event.value);
      }
    });
    return () => {
      window.removeEventListener('ador_storage_updated', refreshFromStorage);
      unsub();
    };
  }, []);

  const tutorEmailLower = (tutor.email || '').trim().toLowerCase();

  const myDocs = useMemo(() => {
    return allDocs
      .filter((doc) => {
        if (!doc) return false;
        const matchId = tutor.id && doc.tutorId === tutor.id;
        const matchEmail =
          tutorEmailLower && String(doc.tutorEmail || '').trim().toLowerCase() === tutorEmailLower;
        return matchId || matchEmail;
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }, [allDocs, tutor.id, tutorEmailLower]);

  const validateFile = (file: File): string | null => {
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const isImg =
      /^image\/(png|jpe?g|webp|gif)$/i.test(file.type) ||
      /\.(png|jpe?g|webp|gif)$/i.test(file.name);
    if (!isPdf && !isImg) {
      return 'Please select a PDF, JPG, PNG, or WEBP file.';
    }
    if (file.size > MAX_QUAL_FILE_BYTES) {
      return 'File size must be 5 MB or less.';
    }
    return null;
  };

  const uploadQualificationFile = async (file: File, docField: string) => {
    const [fileRec, uploaded] = await Promise.all([
      readFileAsDataUrlRecord(file, {
        tutorEmail: tutor.email,
        docField,
        enforcePdfOnly: false,
      }),
      uploadBinaryFileToServer(file, file.name, { category: 'academic_qualification' }).catch(
        () => null
      ),
    ]);
    const finalUrl =
      uploaded?.url && !uploaded.url.startsWith('blob:')
        ? uploaded.url
        : fileRec.dataUrl && !fileRec.dataUrl.startsWith('blob:')
        ? fileRec.dataUrl
        : '';
    return finalUrl;
  };

  const persistDocsUpdate = async (
    nextAllDocs: TutorAcademicQualificationDoc[],
    mutatedDoc: TutorAcademicQualificationDoc
  ) => {
    setAllDocs(nextAllDocs);
    safeStorage.setItem(QUALIFICATION_STORAGE_KEY, JSON.stringify(nextAllDocs));
    syncManager.broadcast(QUALIFICATION_STORAGE_KEY, nextAllDocs, false);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ador_storage_updated'));
    }
    await syncManager.commitStateMutationToServer({
      academicQualificationDocs: [mutatedDoc],
    });
  };

  const handleUploadNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError('');

    const trimmedTitle = documentTitle.trim();
    if (!trimmedTitle) {
      setFormError('Please enter a document title (e.g. MSc Degree Certificate).');
      return;
    }
    const resolvedQualificationTier =
      qualificationTier === 'Other' ? customQualificationTier.trim() : qualificationTier;
    if (qualificationTier === 'Other' && !resolvedQualificationTier) {
      setFormError('Please specify your qualification level.');
      return;
    }
    if (!selectedFile) {
      setFormError('Please choose a PDF or image file to upload.');
      return;
    }
    const fileErr = validateFile(selectedFile);
    if (fileErr) {
      setFormError(fileErr);
      return;
    }

    setIsSubmitting(true);
    try {
      const docId = `QUAL-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const finalUrl = await uploadQualificationFile(selectedFile, `qualification_${docId}`);
      if (!finalUrl) {
        setFormError('Upload failed. Please try again with a smaller file.');
        return;
      }

      const nowTs = Date.now();
      const newDoc: TutorAcademicQualificationDoc = {
        id: docId,
        tutorId: tutor.id,
        tutorName: tutor.name,
        tutorEmail: (tutor.email || '').trim().toLowerCase(),
        qualificationTier: resolvedQualificationTier,
        fieldOfStudy: regRecord?.fieldOfStudy || '',
        documentTitle: trimmedTitle,
        institutionName: institutionName.trim() || undefined,
        graduationYear: graduationYear.trim() || undefined,
        fileUrl: finalUrl,
        fileName: selectedFile.name,
        mimeType:
          selectedFile.type ||
          (/\.pdf$/i.test(selectedFile.name) ? 'application/pdf' : 'image/jpeg'),
        size: selectedFile.size,
        uploadedAt: new Date(nowTs).toISOString(),
        status: 'pending_review',
        updatedAt: nowTs,
      };

      const nextAll = [newDoc, ...allDocs.filter((d) => d.id !== newDoc.id)];
      await persistDocsUpdate(nextAll, newDoc);

      setDocumentTitle('');
      if (qualificationTier === 'Other') {
        setCustomQualificationTier('');
      }
      setInstitutionName('');
      setGraduationYear(todayIso);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      showToast?.(
        'success',
        'Your qualification document has been submitted for Admin review.',
        'Document Uploaded'
      );
    } catch {
      setFormError('Could not save your document to the server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReplaceFile = async (
    targetDoc: TutorAcademicQualificationDoc,
    file: File | null,
    inputEl?: HTMLInputElement | null
  ) => {
    if (!file) return;
    setFormError('');
    const fileErr = validateFile(file);
    if (fileErr) {
      setFormError(fileErr);
      if (inputEl) inputEl.value = '';
      return;
    }

    setReplacingDocId(targetDoc.id);
    try {
      const finalUrl = await uploadQualificationFile(file, `qualification_replace_${targetDoc.id}`);
      if (!finalUrl) {
        setFormError('Replacement upload failed. Please try again.');
        return;
      }

      const nowTs = Date.now();
      const updatedDoc: TutorAcademicQualificationDoc = {
        ...targetDoc,
        fileUrl: finalUrl,
        fileName: file.name,
        mimeType: file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : 'image/jpeg'),
        size: file.size,
        uploadedAt: new Date(nowTs).toISOString(),
        status: 'pending_review',
        adminNote: undefined,
        reviewedAt: undefined,
        reviewedBy: undefined,
        replacedFromDocId: targetDoc.id,
        updatedAt: nowTs,
      };

      const nextAll = allDocs.map((d) => (d.id === targetDoc.id ? updatedDoc : d));
      await persistDocsUpdate(nextAll, updatedDoc);
      showToast?.(
        'success',
        'Replacement file uploaded and sent back for Admin verification.',
        'Document Replaced'
      );
    } catch {
      setFormError('Could not replace document. Please try again.');
    } finally {
      setReplacingDocId(null);
      if (inputEl) inputEl.value = '';
    }
  };

  const renderStatusBadge = (status: QualificationDocReviewStatus) => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#004AAD] text-white text-[11px] font-black border border-[#004AAD] shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Approved</span>
        </span>
      );
    }
    if (status === 'reupload_requested') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#004AAD] text-white text-[11px] font-black border-2 border-[#004AAD] shrink-0">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Re-upload Requested</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#004AAD] text-[11px] font-black border-2 border-[#004AAD] shrink-0">
        <Clock className="w-3.5 h-3.5" />
        <span>Pending Review</span>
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
              Upload or replace your latest degree, official transcript, tempo, or higher academic credential for Ador Admin verification.
            </p>
          </div>
        </div>
        <span className="self-start sm:self-center px-3 py-1 rounded-full bg-white text-[#004AAD] text-xs font-black shrink-0">
          {myDocs.length} {myDocs.length === 1 ? 'Document' : 'Documents'}
        </span>
      </div>

      {/* Upload New Qualification Form */}
      <form
        onSubmit={handleUploadNew}
        className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-[#004AAD] space-y-4 w-full max-w-full overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#004AAD]/25 pb-2">
          <h3 className="text-sm font-black uppercase tracking-wider text-[#004AAD] flex items-center gap-2">
            <Upload className="w-4 h-4 shrink-0" />
            <span>Upload Qualification Document</span>
          </h3>
          <span className="text-[11px] font-bold text-[#004AAD]/80 shrink-0">PDF / Image · Max 5MB</span>
        </div>

        {formError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-[#004AAD] text-white text-xs font-bold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="break-words min-w-0">{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="min-w-0">
            <label className="block font-bold mb-1">
              Document Title <span className="text-[#004AAD]">*</span>
            </label>
            <input
              type="text"
              required
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
              placeholder="e.g. MSc Degree Certificate, Official Transcript"
              className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]/30"
            />
          </div>
          <div className="min-w-0">
            <label className="block font-bold mb-1">Qualification Level</label>
            <select
              value={qualificationTier}
              onChange={(e) => {
                setQualificationTier(e.target.value);
                if (e.target.value !== 'Other') setCustomQualificationTier('');
              }}
              className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]/30"
            >
              {QUALIFICATION_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>
          </div>
          {qualificationTier === 'Other' && (
            <div className="min-w-0 sm:col-span-2">
              <label className="block font-bold mb-1">
                Specify Qualification Level <span className="text-[#004AAD]">*</span>
              </label>
              <input
                type="text"
                required
                value={customQualificationTier}
                onChange={(e) => setCustomQualificationTier(e.target.value)}
                placeholder="e.g. Higher Diploma in Education, ACCA, Professional Certificate"
                className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]/30"
              />
            </div>
          )}
          <div className="min-w-0">
            <label className="block font-bold mb-1">Institution / University</label>
            <input
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="e.g. Addis Ababa University"
              className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]/30"
            />
          </div>
          <div className="min-w-0">
            <label className="block font-bold mb-1">Year Issued / Graduated</label>
            <div className="relative flex items-center">
              <input
                ref={dateInputRef}
                type="date"
                value={graduationYear}
                max={todayIso}
                onClick={openDatePicker}
                onChange={(e) => setGraduationYear(e.target.value)}
                className="w-full px-3 py-2 pr-10 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]/30 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
              />
              <button
                type="button"
                onClick={openDatePicker}
                aria-label="Open calendar date picker"
                className="absolute right-2.5 p-1 text-[#004AAD] hover:opacity-75 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] text-xs font-extrabold cursor-pointer hover:bg-[#004AAD] hover:text-white transition shrink-0">
              <FileText className="w-3.5 h-3.5" />
              <span>{selectedFile ? 'Change File' : 'Choose PDF / Image *'}</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (file) {
                    const err = validateFile(file);
                    if (err) {
                      setFormError(err);
                      setSelectedFile(null);
                      e.target.value = '';
                      return;
                    }
                    setFormError('');
                  }
                  setSelectedFile(file);
                }}
              />
            </label>
            <span className="text-xs font-semibold text-[#004AAD]/85 truncate max-w-[260px]">
              {selectedFile
                ? `${selectedFile.name} (${Math.max(1, Math.round(selectedFile.size / 1024))} KB)`
                : 'No file selected'}
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-[#004AAD] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                <span>Submit for Admin Review</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Uploaded Documents List */}
      <div className="space-y-3 w-full max-w-full min-w-0">
        <h3 className="text-sm font-black uppercase tracking-wider text-[#004AAD]">
          Your Submitted Qualification Documents
        </h3>

        {myDocs.length === 0 ? (
          <div className="p-6 rounded-2xl border-2 border-dashed border-[#004AAD]/40 bg-white text-center space-y-1">
            <GraduationCap className="w-8 h-8 mx-auto text-[#004AAD]/60" />
            <p className="text-sm font-black text-[#004AAD]">
              No recent qualification documents uploaded yet
            </p>
            <p className="text-xs text-[#004AAD]/80">
              Use the form above to upload your latest degree, transcript, or certificate for verification.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {myDocs.map((doc) => {
              const isReplacing = replacingDocId === doc.id;
              return (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl bg-white border-2 border-[#004AAD] space-y-3 w-full max-w-full overflow-hidden min-w-0"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <h4 className="text-sm font-black text-[#004AAD] break-words">
                          {doc.documentTitle}
                        </h4>
                        {doc.qualificationTier && (
                          <span className="px-2 py-0.5 rounded-full bg-white text-[#004AAD] border border-[#004AAD] text-[10px] font-bold">
                            {doc.qualificationTier}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-[#004AAD]/80 break-words">
                        {[
                          doc.institutionName,
                          formatQualificationDateLabel(doc.graduationYear),
                          doc.fileName,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <p className="text-[11px] font-medium text-[#004AAD]/70">
                        Uploaded {new Date(doc.uploadedAt).toLocaleString()}
                        {doc.reviewedAt
                          ? ` · Reviewed ${new Date(doc.reviewedAt).toLocaleDateString()}`
                          : ''}
                      </p>
                    </div>
                    {renderStatusBadge(doc.status)}
                  </div>

                  {doc.adminNote && (
                    <div className="p-3 rounded-xl bg-[#004AAD] text-white text-xs font-bold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-white/85 font-black">
                          Admin Review Feedback
                        </p>
                        <p className="break-words">{doc.adminNote}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#004AAD]/20">
                    <button
                      type="button"
                      disabled={loadingAttachmentId === doc.id}
                      onClick={async () => {
                        const readyDoc = await ensureTutorDocFileUrl(doc);
                        if (!readyDoc) return;
                        setPreviewDoc({
                          title: readyDoc.documentTitle,
                          url: readyDoc.fileUrl,
                          fileName: readyDoc.fileName,
                          mimeType: readyDoc.mimeType,
                          fileSize: readyDoc.size,
                          uploadedAt: readyDoc.uploadedAt,
                        });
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
                        const readyDoc = await ensureTutorDocFileUrl(doc);
                        if (readyDoc) {
                          void triggerSafeDocumentDownload(readyDoc.fileUrl, readyDoc.fileName);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] text-xs font-bold hover:bg-[#004AAD] hover:text-white disabled:opacity-60 transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#004AAD] text-white text-xs font-bold cursor-pointer hover:opacity-90 transition">
                      {isReplacing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Replacing...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Replace File</span>
                        </>
                      )}
                      <input
                        type="file"
                        disabled={isReplacing}
                        accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => handleReplaceFile(doc, e.target.files?.[0] || null, e.target)}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Inline Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-[10020] flex items-center justify-center p-2 sm:p-4 bg-[#004AAD]/85 backdrop-blur-xs">
          <div className="w-full max-w-[95vw] sm:max-w-4xl max-h-[90dvh] bg-white rounded-2xl border-2 border-[#004AAD] shadow-2xl flex flex-col overflow-hidden text-[#004AAD]">
            <div className="px-4 py-3 bg-[#004AAD] text-white flex items-center justify-between gap-2 shrink-0">
              <span className="text-xs sm:text-sm font-black truncate">{previewDoc.title}</span>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="w-8 h-8 rounded-full border border-white text-white hover:bg-white hover:text-[#004AAD] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4">
              <React.Suspense
                fallback={
                  <div className="p-8 text-center text-xs font-bold text-[#004AAD]">
                    Loading document preview...
                  </div>
                }
              >
                <SafeDocumentViewer
                  url={previewDoc.url}
                  title={previewDoc.title}
                  fileName={previewDoc.fileName}
                  mimeType={previewDoc.mimeType}
                  fileSize={previewDoc.fileSize}
                  tutorName={tutor.name}
                  docType="Academic Qualification Document"
                  uploadedAt={previewDoc.uploadedAt}
                  onDownload={() =>
                    triggerSafeDocumentDownload(previewDoc.url, previewDoc.fileName || 'qualification.pdf')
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
