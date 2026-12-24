import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Eye,
  FileText,
  Globe,
  Lock,
  Save,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import type { SupportedLanguage, TutorAdditionalCertificate, TutorProfile, TutorRegistration21 } from '../types';
import {
  readFileAsDataUrlRecord,
  uploadBinaryFileToServer,
} from '../utils/documentVaultDb';
import { getTutorCredentialTranslations } from '../data/tutorCredentialLocalization';
import { SafeDocumentViewer } from './SafeDocumentViewer';

export interface TutorProfileUpdatePayload {
  fullName?: string;
  phone?: string;
  mobileNumber?: string;
  telegramUsername?: string;
  city?: string;
  specificArea?: string;
  religion: string;
  customReligion?: string;
  qualificationTier?: string;
  fieldOfStudy?: string;
  specialties?: string[];
  coverLetterText?: string;
  nationalIdUrl?: string;
  nationalIdBackUrl?: string;
  universityStudentIdUrl?: string;
  universityStudentIdBackUrl?: string;
  languageProficiencyCertUrl?: string;
  languageProficiencyNote?: string;
  additionalCertificates?: TutorAdditionalCertificate[];
  documentMetaUpdates?: Record<
    string,
    { name: string; url?: string; size?: number; type?: string; uploadedAt?: string }
  >;
}

interface TutorProfileUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutor: TutorProfile;
  regRecord?: TutorRegistration21 | null;
  language?: SupportedLanguage;
  onSaveProfile: (payload: TutorProfileUpdatePayload) => Promise<void> | void;
}

const RELIGION_OPTIONS = ['Orthodox', 'Muslim', 'Protestant', 'Catholic', 'Other'];

export const TutorProfileUpdateModal: React.FC<TutorProfileUpdateModalProps> = ({
  isOpen,
  onClose,
  tutor,
  regRecord,
  language = 'en',
  onSaveProfile,
}) => {
  const credTr = getTutorCredentialTranslations(language);
  const initialRawReligion = String(regRecord?.religion || tutor.religion || 'Orthodox').trim();
  const isCustomInitReligion =
    initialRawReligion.startsWith('Other (') ||
    (Boolean(initialRawReligion) && !RELIGION_OPTIONS.includes(initialRawReligion));
  const parsedCustomReligion = initialRawReligion.startsWith('Other (')
    ? initialRawReligion.replace(/^Other\s*\(/, '').replace(/\)$/, '').trim()
    : isCustomInitReligion
    ? initialRawReligion
    : String(regRecord?.customReligion || tutor.customReligion || '').trim();

  const [fullName, setFullName] = useState(regRecord?.fullName || tutor.name || '');
  const [phone, setPhone] = useState(regRecord?.phoneNumber || tutor.phone || '');
  const [mobileNumber, setMobileNumber] = useState(regRecord?.mobileNumber || '');
  const [telegramUsername, setTelegramUsername] = useState(regRecord?.telegramUsername || '');
  const [city, setCity] = useState(regRecord?.city || '');
  const [specificArea, setSpecificArea] = useState(regRecord?.specificArea || '');
  const [religion, setReligion] = useState(isCustomInitReligion ? 'Other' : initialRawReligion || 'Orthodox');
  const [customReligion, setCustomReligion] = useState(parsedCustomReligion);
  const [qualificationTier, setQualificationTier] = useState(
    regRecord?.qualificationTier || tutor.education || 'BSc/BA/LLB'
  );
  const [fieldOfStudy, setFieldOfStudy] = useState(regRecord?.fieldOfStudy || '');
  const [specialtiesText, setSpecialtiesText] = useState(
    (tutor.specialties || tutor.subjects || []).join(', ')
  );
  const [coverLetterText, setCoverLetterText] = useState(
    regRecord?.coverLetterText || tutor.coverLetterText || tutor.bio || ''
  );

  const [nationalIdUrl, setNationalIdUrl] = useState(
    regRecord?.nationalIdUrl || tutor.nationalIdUrl || ''
  );
  const [nationalIdBackUrl, setNationalIdBackUrl] = useState(
    regRecord?.nationalIdBackUrl || tutor.nationalIdBackUrl || ''
  );
  const [studentIdUrl, setStudentIdUrl] = useState(
    regRecord?.universityStudentIdUrl || tutor.universityStudentIdUrl || ''
  );
  const [studentIdBackUrl, setStudentIdBackUrl] = useState(
    regRecord?.universityStudentIdBackUrl || tutor.universityStudentIdBackUrl || ''
  );
  const [languageProficiencyCertUrl, setLanguageProficiencyCertUrl] = useState(
    regRecord?.languageProficiencyCertUrl || tutor.languageProficiencyCertUrl || ''
  );
  const [languageProficiencyNote, setLanguageProficiencyNote] = useState(
    regRecord?.languageProficiencyNote || tutor.languageProficiencyNote || ''
  );
  const [additionalCertificates, setAdditionalCertificates] = useState<TutorAdditionalCertificate[]>(
    Array.isArray(regRecord?.additionalCertificates)
      ? regRecord.additionalCertificates
      : Array.isArray(tutor.additionalCertificates)
      ? tutor.additionalCertificates
      : []
  );
  const [docMetaUpdates, setDocMetaUpdates] = useState<
    Record<string, { name: string; url?: string; size?: number; type?: string; uploadedAt?: string }>
  >({});
  const [newCertTitle, setNewCertTitle] = useState('');
  const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string; fileName?: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const rawRel = String(regRecord?.religion || tutor.religion || 'Orthodox').trim();
    const isCustom =
      rawRel.startsWith('Other (') || (Boolean(rawRel) && !RELIGION_OPTIONS.includes(rawRel));
    const customRel = rawRel.startsWith('Other (')
      ? rawRel.replace(/^Other\s*\(/, '').replace(/\)$/, '').trim()
      : isCustom
      ? rawRel
      : String(regRecord?.customReligion || tutor.customReligion || '').trim();

    setFullName(regRecord?.fullName || tutor.name || '');
    setPhone(regRecord?.phoneNumber || tutor.phone || '');
    setMobileNumber(regRecord?.mobileNumber || '');
    setTelegramUsername(regRecord?.telegramUsername || '');
    setCity(regRecord?.city || '');
    setSpecificArea(regRecord?.specificArea || '');
    setReligion(isCustom ? 'Other' : rawRel || 'Orthodox');
    setCustomReligion(customRel);
    setQualificationTier(regRecord?.qualificationTier || tutor.education || 'BSc/BA/LLB');
    setFieldOfStudy(regRecord?.fieldOfStudy || '');
    setSpecialtiesText((tutor.specialties || tutor.subjects || []).join(', '));
    setCoverLetterText(regRecord?.coverLetterText || tutor.coverLetterText || tutor.bio || '');
    setNationalIdUrl(regRecord?.nationalIdUrl || tutor.nationalIdUrl || '');
    setNationalIdBackUrl(regRecord?.nationalIdBackUrl || tutor.nationalIdBackUrl || '');
    setStudentIdUrl(regRecord?.universityStudentIdUrl || tutor.universityStudentIdUrl || '');
    setStudentIdBackUrl(regRecord?.universityStudentIdBackUrl || tutor.universityStudentIdBackUrl || '');
    setLanguageProficiencyCertUrl(
      regRecord?.languageProficiencyCertUrl || tutor.languageProficiencyCertUrl || ''
    );
    setLanguageProficiencyNote(
      regRecord?.languageProficiencyNote || tutor.languageProficiencyNote || ''
    );
    setAdditionalCertificates(
      Array.isArray(regRecord?.additionalCertificates)
        ? regRecord.additionalCertificates
        : Array.isArray(tutor.additionalCertificates)
        ? tutor.additionalCertificates
        : []
    );
    setDocMetaUpdates({});
    setNewCertTitle('');
    setPreviewDoc(null);
    setErrorMsg('');
  }, [isOpen, tutor, regRecord]);

  if (!isOpen) return null;

  const isStudentApplicant =
    qualificationTier === 'Student(University)' || Boolean(studentIdUrl) || Boolean(studentIdBackUrl);

  const uploadSingleDocument = async (
    field: 'languageProficiencyCertUrl',
    file: File | null,
    inputEl?: HTMLInputElement | null
  ) => {
    if (!file) return;
    setErrorMsg('');
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const isImg =
      /^image\/(png|jpe?g|webp|gif)$/i.test(file.type) ||
      /\.(png|jpe?g|webp|gif)$/i.test(file.name);
    if (!isPdf && !isImg) {
      setErrorMsg(credTr.invalidFileTypeError);
      if (inputEl) inputEl.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg(credTr.fileTooLargeError);
      if (inputEl) inputEl.value = '';
      return;
    }

    setIsUploading(true);
    try {
      const [fileRec, uploaded] = await Promise.all([
        readFileAsDataUrlRecord(file, {
          tutorEmail: tutor.email,
          docField: field,
          enforcePdfOnly: false,
        }),
        uploadBinaryFileToServer(file, file.name, { category: field }).catch(() => null),
      ]);
      const finalUrl =
        uploaded?.url && !uploaded.url.startsWith('blob:')
          ? uploaded.url
          : fileRec.dataUrl && !fileRec.dataUrl.startsWith('blob:')
          ? fileRec.dataUrl
          : '';
      if (!finalUrl) {
        setErrorMsg(credTr.uploadFailedError);
        return;
      }
      if (field === 'languageProficiencyCertUrl') setLanguageProficiencyCertUrl(finalUrl);
      setDocMetaUpdates((prev) => ({
        ...prev,
        [field]: {
          name: file.name,
          url: finalUrl,
          size: file.size,
          type: file.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
          uploadedAt: new Date().toISOString(),
        },
      }));
    } catch {
      setErrorMsg(credTr.uploadFailedError);
    } finally {
      setIsUploading(false);
      if (inputEl) inputEl.value = '';
    }
  };

  const handleAddCertificates = async (
    files: FileList | null,
    inputEl?: HTMLInputElement | null
  ) => {
    if (!files || files.length === 0) return;
    setErrorMsg('');
    setIsUploading(true);
    try {
      const nextItems: TutorAdditionalCertificate[] = [];
      for (const file of Array.from(files)) {
        const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
        const isImg =
          /^image\/(png|jpe?g|webp|gif)$/i.test(file.type) ||
          /\.(png|jpe?g|webp|gif)$/i.test(file.name);
        if (!isPdf && !isImg) {
          setErrorMsg(`${file.name}: ${credTr.invalidFileTypeError}`);
          continue;
        }
        if (file.size > 2 * 1024 * 1024) {
          setErrorMsg(`${file.name}: ${credTr.fileTooLargeError}`);
          continue;
        }
        const certId = `cert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const [fileRec, uploaded] = await Promise.all([
          readFileAsDataUrlRecord(file, {
            tutorEmail: tutor.email,
            docField: `additionalCert_${certId}`,
            enforcePdfOnly: false,
          }),
          uploadBinaryFileToServer(file, file.name, { category: 'additionalCertificates' }).catch(() => null),
        ]);
        const finalUrl =
          uploaded?.url && !uploaded.url.startsWith('blob:')
            ? uploaded.url
            : fileRec.dataUrl && !fileRec.dataUrl.startsWith('blob:')
            ? fileRec.dataUrl
            : '';
        if (!finalUrl) continue;
        nextItems.push({
          id: certId,
          title:
            newCertTitle.trim() ||
            file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') ||
            credTr.additionalCertsDefaultTitle,
          url: finalUrl,
          fileName: file.name,
          mimeType: file.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
          size: file.size,
          uploadedAt: new Date().toISOString(),
        });
      }
      if (nextItems.length > 0) {
        setAdditionalCertificates((prev) => [...prev, ...nextItems]);
        setNewCertTitle('');
      }
    } finally {
      setIsUploading(false);
      if (inputEl) inputEl.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (religion === 'Other' && !customReligion.trim()) {
      setErrorMsg(credTr.religionRequiredError);
      return;
    }
    const resolvedReligion =
      religion === 'Other' && customReligion.trim()
        ? `Other (${customReligion.trim()})`
        : religion || 'Orthodox';

    // Strip any locked identification document keys before saving
    const safeDocMetaUpdates: Record<
      string,
      { name: string; url?: string; size?: number; type?: string; uploadedAt?: string }
    > = {};
    for (const [k, v] of Object.entries(docMetaUpdates)) {
      if (
        k !== 'nationalIdUrl' &&
        k !== 'nationalIdBackUrl' &&
        k !== 'universityStudentIdUrl' &&
        k !== 'universityStudentIdBackUrl'
      ) {
        safeDocMetaUpdates[k] = v;
      }
    }

    setIsSaving(true);
    try {
      await onSaveProfile({
        mobileNumber: mobileNumber.trim(),
        telegramUsername: telegramUsername.trim(),
        city: city.trim(),
        specificArea: specificArea.trim(),
        religion: resolvedReligion,
        customReligion: customReligion.trim(),
        qualificationTier,
        fieldOfStudy: fieldOfStudy.trim(),
        specialties: specialtiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        coverLetterText: coverLetterText.trim(),
        languageProficiencyCertUrl,
        languageProficiencyNote: languageProficiencyNote.trim(),
        additionalCertificates,
        documentMetaUpdates: safeDocMetaUpdates,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || credTr.saveFailedError);
    } finally {
      setIsSaving(false);
    }
  };

  const isPreviewableImage = (url?: string) =>
    Boolean(url && (/^data:image\//i.test(url) || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url)));

  const religionLabelMap: Record<string, string> = {
    Orthodox: credTr.religionOrthodox,
    Muslim: credTr.religionMuslim,
    Protestant: credTr.religionProtestant,
    Catholic: credTr.religionCatholic,
    Other: credTr.religionOther,
  };

  const modal = (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-2 sm:p-4 bg-[#004AAD]/80 backdrop-blur-xs overflow-hidden">
      <div className="w-full max-w-[95vw] sm:max-w-3xl max-h-[90dvh] bg-white rounded-2xl border-2 border-[#004AAD] shadow-2xl flex flex-col overflow-hidden text-[#004AAD]">
        {/* Sticky Header */}
        <div className="px-4 sm:px-6 py-4 bg-[#004AAD] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white text-[#004AAD] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-white truncate">
                {credTr.profileUpdateTitle}
              </h3>
              <p className="text-[11px] text-white/90 truncate">
                {credTr.profileUpdateSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={credTr.cancelBtn}
            className="w-8 h-8 rounded-full border border-white text-white hover:bg-white hover:text-[#004AAD] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#004AAD] text-white text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-white" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Personal, Religion & Contact */}
          <div className="p-4 rounded-2xl border-2 border-[#004AAD] bg-white space-y-3">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#004AAD] border-b border-[#004AAD] pb-1.5">
              {credTr.profileUpdateSec1}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="min-w-0">
                <label className="flex items-center justify-between gap-2 font-bold mb-1">
                  <span className="truncate">{credTr.fullNameLabel}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#004AAD] text-white text-[10px] font-black shrink-0">
                    <Lock className="w-2.5 h-2.5" />
                    <span>Locked</span>
                  </span>
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  aria-readonly="true"
                  value={fullName}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD]/40 bg-[#004AAD]/5 text-[#004AAD]/80 font-semibold cursor-not-allowed"
                />
                <p className="mt-1 text-[10px] font-semibold text-[#004AAD]/75">
                  Locked after registration. Contact Ador Admin to update.
                </p>
              </div>
              <div className="min-w-0">
                <label className="block font-bold mb-1">{credTr.tutorReligionLabel} *</label>
                <select
                  value={religion}
                  onChange={(e) => setReligion(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
                >
                  {RELIGION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {religionLabelMap[opt] || opt}
                    </option>
                  ))}
                </select>
                {religion === 'Other' && (
                  <input
                    type="text"
                    value={customReligion}
                    onChange={(e) => setCustomReligion(e.target.value)}
                    placeholder={credTr.customReligionPlaceholder}
                    className="w-full mt-1.5 px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
                  />
                )}
              </div>
              <div className="min-w-0">
                <label className="flex items-center justify-between gap-2 font-bold mb-1">
                  <span className="truncate">{credTr.primaryPhoneLabel}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#004AAD] text-white text-[10px] font-black shrink-0">
                    <Lock className="w-2.5 h-2.5" />
                    <span>Locked</span>
                  </span>
                </label>
                <input
                  type="tel"
                  readOnly
                  disabled
                  aria-readonly="true"
                  value={phone}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD]/40 bg-[#004AAD]/5 text-[#004AAD]/80 font-semibold cursor-not-allowed"
                />
                <p className="mt-1 text-[10px] font-semibold text-[#004AAD]/75">
                  Locked after registration. Contact Ador Admin to update.
                </p>
              </div>
              <div>
                <label className="block font-bold mb-1">{credTr.secondaryPhoneLabel}</label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">{credTr.telegramLabel}</label>
                <input
                  type="text"
                  value={telegramUsername}
                  onChange={(e) => setTelegramUsername(e.target.value)}
                  placeholder="@username"
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">{credTr.cityAreaLabel}</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Addis Ababa - Bole"
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">{credTr.fieldOfStudyLabel}</label>
                <input
                  type="text"
                  value={fieldOfStudy}
                  onChange={(e) => setFieldOfStudy(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">{credTr.specialtiesLabel}</label>
                <input
                  type="text"
                  value={specialtiesText}
                  onChange={(e) => setSpecialtiesText(e.target.value)}
                  placeholder="Mathematics, Physics, English"
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Front & Back ID Documents (Read-Only / Admin Locked) */}
          <div className="p-4 rounded-2xl border-2 border-[#004AAD] bg-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#004AAD] pb-1.5">
              <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#004AAD] flex items-center gap-1.5 min-w-0">
                <Lock className="w-4 h-4 text-[#004AAD] shrink-0" />
                <span className="truncate">{credTr.profileUpdateSec2}</span>
              </h4>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#004AAD] text-white text-[10px] font-black shrink-0">
                <Lock className="w-3 h-3" />
                <span>Admin-Managed · Read-Only</span>
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#004AAD] text-white text-xs font-extrabold flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0 text-white" />
              <span>
                Identification documents are locked after registration and cannot be replaced by tutors. Contact Ador Admin if an update is required.
              </span>
            </div>

            {/* National ID Front & Back (Read-Only) */}
            <div className="p-3 rounded-xl border border-[#004AAD] space-y-2">
              <span className="text-xs font-black text-[#004AAD] block">
                {credTr.nationalIdModalTitle}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[
                  { label: credTr.frontPageLabel, url: nationalIdUrl, title: `${credTr.nationalIdModalTitle} (${credTr.frontPageLabel})` },
                  { label: credTr.backPageLabel, url: nationalIdBackUrl, title: `${credTr.nationalIdModalTitle} (${credTr.backPageLabel})` },
                ].map((docItem) => (
                  <div key={docItem.label} className="p-2.5 rounded-lg border border-[#004AAD]/40 bg-[#004AAD]/5 flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      {isPreviewableImage(docItem.url) && (
                        <img src={docItem.url} alt={docItem.label} className="w-8 h-8 object-cover rounded border border-[#004AAD] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase block truncate">{docItem.label}</span>
                        <span className="text-[11px] font-bold block truncate">
                          {docItem.url ? credTr.attachedStatus : credTr.notUploadedStatus}
                        </span>
                      </div>
                    </div>
                    {docItem.url ? (
                      <button
                        type="button"
                        onClick={() => setPreviewDoc({ title: docItem.title, url: docItem.url })}
                        className="px-2.5 py-1.5 rounded-lg bg-white text-[#004AAD] border border-[#004AAD] text-[11px] font-bold cursor-pointer shrink-0 flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#004AAD]/70 shrink-0">
                        <Lock className="w-3 h-3" />
                        <span>Locked</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* University Student ID Front & Back (Read-Only) */}
            {isStudentApplicant && (
              <div className="p-3 rounded-xl border border-[#004AAD] space-y-2">
                <span className="text-xs font-black text-[#004AAD] block">
                  {credTr.studentIdModalTitle}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {[
                    { label: credTr.frontPageLabel, url: studentIdUrl, title: `${credTr.studentIdModalTitle} (${credTr.frontPageLabel})` },
                    { label: credTr.backPageLabel, url: studentIdBackUrl, title: `${credTr.studentIdModalTitle} (${credTr.backPageLabel})` },
                  ].map((docItem) => (
                    <div key={docItem.label} className="p-2.5 rounded-lg border border-[#004AAD]/40 bg-[#004AAD]/5 flex items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        {isPreviewableImage(docItem.url) && (
                          <img src={docItem.url} alt={docItem.label} className="w-8 h-8 object-cover rounded border border-[#004AAD] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <span className="text-[10px] font-black uppercase block truncate">{docItem.label}</span>
                          <span className="text-[11px] font-bold block truncate">
                            {docItem.url ? credTr.attachedStatus : credTr.notUploadedStatus}
                          </span>
                        </div>
                      </div>
                      {docItem.url ? (
                        <button
                          type="button"
                          onClick={() => setPreviewDoc({ title: docItem.title, url: docItem.url })}
                          className="px-2.5 py-1.5 rounded-lg bg-white text-[#004AAD] border border-[#004AAD] text-[11px] font-bold cursor-pointer shrink-0 flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#004AAD]/70 shrink-0">
                          <Lock className="w-3 h-3" />
                          <span>Locked</span>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Language Proficiency Certificate */}
          <div className="p-4 rounded-2xl border-2 border-[#004AAD] bg-white space-y-3">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#004AAD] border-b border-[#004AAD] pb-1.5 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#004AAD]" />
              <span>{credTr.profileUpdateSec3}</span>
            </h4>
            <p className="text-[11px] text-[#004AAD]">
              {credTr.languageProfDesc}
            </p>
            <input
              type="text"
              value={languageProficiencyNote}
              onChange={(e) => setLanguageProficiencyNote(e.target.value)}
              placeholder={credTr.languageProfNotePlaceholder}
              className="w-full px-3 py-2 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-xl border border-[#004AAD]">
              <div className="flex items-center gap-2.5 min-w-0">
                {isPreviewableImage(languageProficiencyCertUrl) ? (
                  <img
                    src={languageProficiencyCertUrl}
                    alt={credTr.languageProfCardTitle}
                    className="w-10 h-10 object-cover rounded-lg border border-[#004AAD] shrink-0"
                  />
                ) : (
                  <FileText className="w-5 h-5 text-[#004AAD] shrink-0" />
                )}
                <div className="min-w-0 text-xs">
                  <span className="font-black block truncate">
                    {languageProficiencyCertUrl
                      ? docMetaUpdates.languageProficiencyCertUrl?.name ||
                        regRecord?.documentMeta?.languageProficiencyCertUrl?.name ||
                        credTr.languageProfAttachedFallback
                      : credTr.languageProfNoFile}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <label className="px-3 py-1.5 rounded-lg bg-[#004AAD] text-white text-xs font-bold cursor-pointer flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{languageProficiencyCertUrl ? credTr.replaceBtn : credTr.languageProfUploadBtn}</span>
                  <input
                    type="file"
                    accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) =>
                      uploadSingleDocument('languageProficiencyCertUrl', e.target.files?.[0] || null, e.target)
                    }
                  />
                </label>
                {languageProficiencyCertUrl && (
                  <button
                    type="button"
                    onClick={() => setLanguageProficiencyCertUrl('')}
                    className="px-2.5 py-1.5 rounded-lg bg-white text-[#004AAD] border border-[#004AAD] text-xs font-bold cursor-pointer"
                  >
                    {credTr.removeBtn}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Section 4: Additional Certificates (Achievements, Recognition, etc.) */}
          <div className="p-4 rounded-2xl border-2 border-[#004AAD] bg-white space-y-3">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#004AAD] border-b border-[#004AAD] pb-1.5 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#004AAD]" />
              <span>{credTr.profileUpdateSec4}</span>
            </h4>
            <p className="text-[11px] text-[#004AAD]">
              {credTr.additionalCertsDesc}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newCertTitle}
                onChange={(e) => setNewCertTitle(e.target.value)}
                placeholder={credTr.additionalCertsTitlePlaceholder}
                className="flex-1 px-3 py-2 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
              />
              <label className="px-3.5 py-2 rounded-xl bg-[#004AAD] text-white text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{credTr.additionalCertsAddBtn}</span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => handleAddCertificates(e.target.files, e.target)}
                />
              </label>
            </div>

            {additionalCertificates.length === 0 ? (
              <p className="text-xs text-[#004AAD]/80 font-semibold">
                {credTr.additionalCertsEmpty}
              </p>
            ) : (
              <div className="space-y-2">
                {additionalCertificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#004AAD] bg-white"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isPreviewableImage(cert.url) ? (
                        <img
                          src={cert.url}
                          alt={cert.title}
                          className="w-9 h-9 object-cover rounded-lg border border-[#004AAD] shrink-0"
                        />
                      ) : (
                        <FileText className="w-4 h-4 text-[#004AAD] shrink-0" />
                      )}
                      <div className="min-w-0 text-xs">
                        <strong className="block truncate">{cert.title}</strong>
                        {cert.fileName && (
                          <span className="text-[10px] font-mono block truncate opacity-80">{cert.fileName}</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAdditionalCertificates((prev) => prev.filter((item) => item.id !== cert.id))
                      }
                      className="px-2 py-1 rounded-lg bg-white text-[#004AAD] border border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{credTr.removeBtn}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Footer inside form */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t-2 border-[#004AAD]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] text-xs font-bold cursor-pointer"
            >
              {credTr.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={isUploading || isSaving}
              className="px-5 py-2 rounded-xl bg-[#004AAD] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <span>{credTr.savingBtn}</span>
              ) : isUploading ? (
                <span>{credTr.uploadingBtn}</span>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{credTr.saveUpdatesBtn}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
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
              <SafeDocumentViewer
                url={previewDoc.url}
                title={previewDoc.title}
                fileName={previewDoc.fileName}
                tutorName={fullName || tutor.name}
                docType="Identification Document"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
