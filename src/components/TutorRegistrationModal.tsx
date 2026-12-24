import React, { useState, useMemo, useRef, useEffect } from 'react';
import { TutorRegistration21, SupportedLanguage } from '../types';
import { TranslationDictionary } from '../data/translations';
import { getRegistrationTranslations } from '../data/registrationTranslations';
import { AdorLogo } from './AdorLogo';
import { syncCredentialsToServer, syncManager, uploadDataUrlToServer } from '../utils/syncManager';
import { getTabScopedDraftKey } from '../utils/safeStorage';
import { 
  X, 
  CheckCircle2, 
  ArrowLeft, 
  UserCheck, 
  MapPin, 
  Clock, 
  Calendar, 
  BookOpen, 
  Upload, 
  Phone, 
  Mail, 
  Send, 
  AlertCircle, 
  Lock, 
  Eye, 
  EyeOff, 
  Award, 
  FileCheck, 
  Camera, 
  ShieldCheck, 
  FileText, 
  Check, 
  ExternalLink,
  GraduationCap,
  Globe,
  Copy
} from 'lucide-react';
import { getGatewayTranslations } from '../data/gatewayTranslations';
import { buildGatewayWelcomeShareMessage, copyTextToClipboard } from '../utils/seoAndRouting';
import { useKeyboardSafeScroll } from '../utils/mobileKeyboard';
import { redirectToAdorTutorsTelegram, openTelegramTabImmediate, buildTelegramCoordinatorUrl, TELEGRAM_URL } from '../utils/telegramRedirect';
import {
  readFileAsDataUrlRecord,
  saveFileRecordToVault,
  validateStrictPdfFile,
  checkDocumentDuplicateSecurity,
  createSessionPreviewUrl,
  uploadBinaryFileToServer,
  stripCacheBusterFromUrl,
  normalizeAndUpsertTutorDocumentsArray,
  STRICT_PDF_ONLY_ERROR_MSG,
  SAME_ACCOUNT_DUPLICATE_ERROR_MSG,
  TutorFileRecord,
} from '../utils/documentVaultDb';
import { 
  ETHIOPIAN_CITIES, 
  getSubcitiesForCity, 
  getAreasForCityAndSubcity, 
  getLandmarksForCityAndSubcity 
} from '../data/ethiopianLocations';
import { 
  validateEthiopianPhone, 
  validateGmailAddress,
  checkRegistrationUniqueness, 
  arePhonesIdentical,
  UserUniquenessCheckItem 
} from '../utils/ethiopianValidation';
import { validatePassword } from '../utils/passwordUtils';
import { PasswordValidatorField } from './PasswordValidatorField';
import { getAuthTranslations } from '../data/authTranslations';
import { compressFileToDataUrl } from '../utils/imageCompressor';
import { getNextTutorId, buildEmailBoundTutorId } from '../utils/idGenerator';
import { INTERNATIONAL_CURRICULUM_TAXONOMY } from '../data/curriculumTaxonomy';
import { getTutorCredentialTranslations } from '../data/tutorCredentialLocalization';

interface TutorRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TutorRegistration21) => void | Promise<void>;
  onSwitchRole?: () => void;
  onSwitchToSignIn?: () => void;
  existingUsers?: UserUniquenessCheckItem[];
  t: TranslationDictionary;
  language?: SupportedLanguage;
}

export const TutorRegistrationModal: React.FC<TutorRegistrationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  onSwitchRole: _onSwitchRole,
  onSwitchToSignIn: _onSwitchToSignIn,
  existingUsers = [],
  t,
  language = 'en',
}) => {
  const reg = getRegistrationTranslations(language);
  const authTr = getAuthTranslations(language);
  const gw = getGatewayTranslations(language);
  const credTr = getTutorCredentialTranslations(language);
  const tutorRegMeta = gw.routes['tutor-registration'];
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedIntlCategoryId, setSelectedIntlCategoryId] = useState<string>('cambridge');
  const [pendingTargetJobId, setPendingTargetJobId] = useState<string>('');
  const [pendingTargetJobTitle, setPendingTargetJobTitle] = useState<string>('');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const handleCopyTutorRegInvite = async () => {
    await copyTextToClipboard(
      buildGatewayWelcomeShareMessage('tutor-registration', tutorRegMeta.shareDescription)
    );
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2200);
  };
  const formScrollRef = useRef<HTMLDivElement>(null);
  const modalWrapperRef = useRef<HTMLDivElement>(null);
  const { isFieldFocused, onFocusCapture, onBlurCapture } = useKeyboardSafeScroll(formScrollRef);
  const hasHydratedDraftRef = useRef(false);
  const lastStepTransitionRef = useRef(0);
  const STEP_TRANSITION_LOCK_MS = 450;

  // Scroll form container and modal wrapper to top on every step change
  useEffect(() => {
    if (formScrollRef.current) {
      formScrollRef.current.scrollTop = 0;
    }
    if (modalWrapperRef.current) {
      modalWrapperRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  // Form State for 21 Requests + Detailed Document Records
  const [formData, setFormData] = useState<Partial<TutorRegistration21> & {
    subcity?: string;
    landmark?: string;
    customCity?: string;
    customSubcity?: string;
    customLandmark?: string;
    customPreferredArea?: string;
    customInternationalCurriculum?: string;
    confirmPassword?: string;
    // Upload document tracking
    qualificationDocFile?: string;
    qualificationDocName?: string;
    qualificationDocSize?: string;
    tempoDocFile?: string;
    tempoDocName?: string;
    tempoDocSize?: string;
    transcriptDocFile?: string;
    transcriptDocName?: string;
    transcriptDocSize?: string;
    entranceExamDocFile?: string;
    entranceExamDocName?: string;
    entranceExamDocSize?: string;
    cvDocFile?: string;
    cvDocName?: string;
    cvDocSize?: string;
    studentIdFile?: string;
    studentIdName?: string;
    studentIdSize?: string;
    studentIdBackFile?: string;
    studentIdBackName?: string;
    studentIdBackSize?: string;
    nationalIdFile?: string;
    nationalIdName?: string;
    nationalIdSize?: string;
    nationalIdBackFile?: string;
    nationalIdBackName?: string;
    nationalIdBackSize?: string;
    languageProficiencyFile?: string;
    languageProficiencyName?: string;
    languageProficiencySize?: string;
    languageProficiencyNote?: string;
    customReligion?: string;
    additionalCertificates?: Array<{
      id: string;
      title: string;
      url: string;
      fileName?: string;
      mimeType?: string;
      size?: number;
      uploadedAt?: string;
    }>;
  }>({
    profilePictureUrl: '',
    fullName: '',
    gender: 'Male',
    phoneNumber: '',
    mobileNumber: '',
    city: 'Addis Ababa',
    subcity: 'Bole',
    specificArea: '',
    landmark: '',
    customCity: '',
    customSubcity: '',
    customLandmark: '',
    customPreferredArea: '',
    email: '',
    telegramUsername: '',
    password: '',
    confirmPassword: '',
    religion: 'Orthodox',
    customReligion: '',
    qualificationTier: 'BSc/BA/LLB',
    qualificationDocFile: '',
    tempoDocFile: '',
    transcriptDocFile: '',
    entranceExamDocFile: '',
    cvDocFile: '',
    studentIdFile: '',
    studentIdBackFile: '',
    nationalIdFile: '',
    nationalIdBackFile: '',
    languageProficiencyFile: '',
    languageProficiencyNote: '',
    additionalCertificates: [],
    fieldOfStudy: '',
    studentAcademicYear: '',
    tutorTeachingPreferences: ['Grade 5-Grade 8', 'Grade 9-Grade 10', 'Exam Preparation'],
    jobSitePreference: ['In Person/On site'],
    expNationalCurriculum: 'Yes',
    yearsOfExperience: '1-3 Years',
    expInternationalCurriculum: 'No',
    internationalCurriculums: ['Cambridge Curriculum'],
    customInternationalCurriculum: '',
    leadershipExperience: 'Yes',
    preferredLocations: ['Bole', 'CMC / Ayat'],
    nationalIdUrl: '',
    nationalIdBackUrl: '',
    universityStudentIdUrl: '',
    universityStudentIdBackUrl: '',
    languageProficiencyCertUrl: '',
    cvResumeUrl: '',
    coverLetterText: '',
    agreedTerms: true,
  });

  const [newAchievementTitle, setNewAchievementTitle] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    phoneNumber?: string;
    mobileNumber?: string;
    email?: string;
    telegramUsername?: string;
    fullName?: string;
  }>({});

  // Helper: Count words in cover letter (Requirement 4)
  const getWordCount = (text: string) => {
    const words = (text || '').trim().split(/\s+/).filter(Boolean);
    return words.length;
  };

  const isUndergraduate = formData.qualificationTier === 'Student(University)';

  // Adaptive subcities and areas (Requirement 13 & 14)
  const effectiveCity = formData.city === 'Other' ? (formData.customCity || 'Custom City') : (formData.city || 'Addis Ababa');
  const availableSubcities = useMemo(() => {
    if (formData.city === 'Other') return ['Other'];
    return [...getSubcitiesForCity(formData.city || 'Addis Ababa'), 'Other'];
  }, [formData.city]);

  const effectiveSubcity = formData.subcity === 'Other' ? (formData.customSubcity || '') : (formData.subcity || '');
  const suggestedAreas = useMemo(() => {
    return getAreasForCityAndSubcity(effectiveCity, effectiveSubcity);
  }, [effectiveCity, effectiveSubcity]);

  const suggestedLandmarks = useMemo(() => {
    return getLandmarksForCityAndSubcity(effectiveCity, effectiveSubcity);
  }, [effectiveCity, effectiveSubcity]);

  // Adaptive Preferred Tutoring Areas based on selected city & subcity (Requirement 13 & 14)
  const availableTutoringAreas = useMemo(() => {
    const list = getAreasForCityAndSubcity(effectiveCity, effectiveSubcity);
    if (list.length === 0) {
      return ['Central Area', 'Residential Zones', 'North District', 'South District', 'East Hub', 'West District', 'Other'];
    }
    return [...list, 'Other'];
  }, [effectiveCity, effectiveSubcity]);

  const resetTutorWizardState = () => {
    setCurrentStep(1);
    setShowConfirmPassword(false);
    setIsSubmitting(false);
    setIsSuccess(false);
    setErrorMsg('');
    setFieldErrors({});
    setFormData({
      profilePictureUrl: '',
      fullName: '',
      gender: 'Male',
      phoneNumber: '',
      mobileNumber: '',
      city: 'Addis Ababa',
      subcity: 'Bole',
      specificArea: '',
      landmark: '',
      customCity: '',
      customSubcity: '',
      customLandmark: '',
      customPreferredArea: '',
      email: '',
      telegramUsername: '',
      password: '',
      confirmPassword: '',
      religion: 'Orthodox',
      customReligion: '',
      qualificationTier: 'BSc/BA/LLB',
      qualificationDocFile: '',
      qualificationDocName: '',
      qualificationDocSize: '',
      tempoDocFile: '',
      tempoDocName: '',
      tempoDocSize: '',
      transcriptDocFile: '',
      transcriptDocName: '',
      transcriptDocSize: '',
      entranceExamDocFile: '',
      entranceExamDocName: '',
      entranceExamDocSize: '',
      cvDocFile: '',
      cvDocName: '',
      cvDocSize: '',
      studentIdFile: '',
      studentIdName: '',
      studentIdSize: '',
      studentIdBackFile: '',
      studentIdBackName: '',
      studentIdBackSize: '',
      nationalIdFile: '',
      nationalIdName: '',
      nationalIdSize: '',
      nationalIdBackFile: '',
      nationalIdBackName: '',
      nationalIdBackSize: '',
      languageProficiencyFile: '',
      languageProficiencyName: '',
      languageProficiencySize: '',
      languageProficiencyNote: '',
      additionalCertificates: [],
      fieldOfStudy: '',
      studentAcademicYear: '',
      tutorTeachingPreferences: ['Grade 5-Grade 8', 'Grade 9-Grade 10', 'Exam Preparation'],
      jobSitePreference: ['In Person/On site'],
      expNationalCurriculum: 'Yes',
      yearsOfExperience: '1-3 Years',
      expInternationalCurriculum: 'No',
      internationalCurriculums: ['Cambridge Curriculum'],
      customInternationalCurriculum: '',
      leadershipExperience: 'Yes',
      preferredLocations: ['Bole', 'CMC / Ayat'],
      nationalIdUrl: '',
      nationalIdBackUrl: '',
      universityStudentIdUrl: '',
      universityStudentIdBackUrl: '',
      languageProficiencyCertUrl: '',
      cvResumeUrl: '',
      coverLetterText: '',
      agreedTerms: true,
    });
    setNewAchievementTitle('');
    try {
      rawProfilePhotoRef.current = null;
      uploadedProfilePhotoUrlRef.current = '';
    } catch {}
    try {
      sessionStorage.removeItem(getTabScopedDraftKey('ador_tutor_reg_draft_v1'));
      sessionStorage.removeItem('ador_tutor_reg_draft_v1');
      localStorage.removeItem('ador_tutor_reg_draft_v1');
    } catch {}
  };

  const readNewestTutorDraft = (): { currentStep?: number; formData?: Record<string, any> } | null => {
    const candidates: Array<{ updatedAt: number; data: any }> = [];
    const tabKey = getTabScopedDraftKey('ador_tutor_reg_draft_v1');
    for (const store of [
      () => (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(tabKey) : null),
      () => (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('ador_tutor_reg_draft_v1') : null),
    ]) {
      try {
        const raw = store();
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.formData && typeof parsed.formData === 'object') {
          candidates.push({ updatedAt: Number(parsed.updatedAt || 0), data: parsed });
        }
      } catch {}
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.updatedAt - a.updatedAt);
    return candidates[0].data;
  };

  useEffect(() => {
    if (!isOpen) {
      hasHydratedDraftRef.current = false;
      return;
    }
    if (hasHydratedDraftRef.current) return;
    const parsedDraft = readNewestTutorDraft();
    if (parsedDraft && parsedDraft.formData) {
      const df = parsedDraft.formData;
      setFormData((prev) => ({
        ...prev,
        ...df,
        religion: df.religion || prev.religion || 'Orthodox',
        customReligion: df.customReligion || '',
        languageProficiencyNote: df.languageProficiencyNote || '',
        additionalCertificates: Array.isArray(df.additionalCertificates) ? df.additionalCertificates : [],
      }));
      if (typeof parsedDraft.currentStep === 'number' && parsedDraft.currentStep >= 1 && parsedDraft.currentStep <= 4) {
        setCurrentStep(parsedDraft.currentStep);
      }
    }
    try {
      const storedJobId = localStorage.getItem('ador_pending_apply_job_id') || '';
      const storedJobTitle = localStorage.getItem('ador_pending_apply_job_title') || '';
      setPendingTargetJobId(storedJobId);
      setPendingTargetJobTitle(storedJobTitle);
    } catch {}
    hasHydratedDraftRef.current = true;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || isSuccess || !hasHydratedDraftRef.current) return;
    const buildPayload = (includePhoto: boolean) => {
      const compactDraftData: Record<string, any> = {};
      for (const [k, v] of Object.entries(formData)) {
        const isPhotoField = k === 'profilePictureUrl' || k === 'profilePhotoUrl' || k === 'avatarUrl';
        if (
          typeof v === 'string' &&
          (v.startsWith('data:application/pdf') ||
            v.startsWith('blob:') ||
            (!includePhoto && isPhotoField) ||
            (!isPhotoField && v.length > 4096))
        ) {
          continue;
        }
        compactDraftData[k] = v;
      }
      return JSON.stringify({ currentStep, formData: compactDraftData, updatedAt: Date.now() });
    };
    try {
      const payload = buildPayload(true);
      sessionStorage.setItem(getTabScopedDraftKey('ador_tutor_reg_draft_v1'), payload);
      localStorage.removeItem('ador_tutor_reg_draft_v1');
    } catch {
      try {
        const textOnlyPayload = buildPayload(false);
        sessionStorage.setItem(getTabScopedDraftKey('ador_tutor_reg_draft_v1'), textOnlyPayload);
        localStorage.removeItem('ador_tutor_reg_draft_v1');
      } catch {}
    }
  }, [isOpen, isSuccess, currentStep, formData]);

  useEffect(() => {
    const handleWipe = () => {
      hasHydratedDraftRef.current = true;
      resetTutorWizardState();
    };
    window.addEventListener('ador_wipe_wizard_cache', handleWipe);
    return () => window.removeEventListener('ador_wipe_wizard_cache', handleWipe);
  }, []);

  if (!isOpen) return null;

  const handleCityChange = (newCity: string) => {
    const subcities = newCity === 'Other' ? ['Other'] : getSubcitiesForCity(newCity);
    setFormData(prev => ({
      ...prev,
      city: newCity,
      subcity: subcities[0] || 'Other',
      specificArea: '',
      landmark: '',
      customCity: '',
      customSubcity: '',
    }));
  };

  const handleSubcityChange = (newSubcity: string) => {
    setFormData(prev => ({
      ...prev,
      subcity: newSubcity,
      specificArea: '',
      landmark: '',
      customSubcity: '',
    }));
  };

  const handlePhoneBlur = (field: 'phoneNumber' | 'mobileNumber') => {
    const val = formData[field] || '';
    if (!val.trim()) return;
    const isOptional = field === 'mobileNumber';
    const res = validateEthiopianPhone(val, isOptional);
    if (!res.isValid) {
      setFieldErrors(prev => ({ ...prev, [field]: res.error }));
    } else {
      setFieldErrors(prev => ({ ...prev, [field]: undefined }));
      if (res.formatted) {
        setFormData(prev => ({ ...prev, [field]: res.formatted }));
      }
    }
  };

  const [uploadedFileRecords, setUploadedFileRecords] = useState<Record<string, TutorFileRecord>>({});
  const rawPdfFilesRef = useRef<Record<string, File>>({});
  const rawProfilePhotoRef = useRef<File | null>(null);
  const uploadedProfilePhotoUrlRef = useRef<string>('');
  const inFlightUploadsRef = useRef<Record<string, Promise<any>>>({});

  useEffect(() => {
    if (!isOpen) {
      rawProfilePhotoRef.current = null;
      uploadedProfilePhotoUrlRef.current = '';
    }
  }, [isOpen]);

  const handleDetachUploadedFile = (
    field:
      | 'qualificationDoc'
      | 'tempoDoc'
      | 'transcriptDoc'
      | 'entranceExamDoc'
      | 'cvDoc'
      | 'studentId'
      | 'studentIdBack'
      | 'nationalId'
      | 'nationalIdBack'
      | 'languageProficiency'
  ) => {
    const fieldToTutorPropMap: Record<string, string> = {
      qualificationDoc: 'highestTierDocUrl',
      tempoDoc: 'tempoUrl',
      transcriptDoc: 'transcriptUrl',
      entranceExamDoc: 'entranceExamUrl',
      cvDoc: 'cvResumeUrl',
      nationalId: 'nationalIdUrl',
      nationalIdBack: 'nationalIdBackUrl',
      studentId: 'universityStudentIdUrl',
      studentIdBack: 'universityStudentIdBackUrl',
      languageProficiency: 'languageProficiencyCertUrl',
    };
    const mappedDocField = fieldToTutorPropMap[field] || field;
    delete rawPdfFilesRef.current[mappedDocField];
    delete inFlightUploadsRef.current[mappedDocField];
    setFormData(prev => ({
      ...prev,
      [`${field}File`]: '',
      [`${field}Name`]: '',
      [`${field}Size`]: '',
    }));
    setUploadedFileRecords(prev => {
      const next = { ...prev };
      delete next[mappedDocField];
      return next;
    });
  };

  // Upload handler supporting strict PDF on academic transcripts/degrees and PDF/Image on IDs & supporting certificates
  const handleRealtimeFileUpload = (
    field:
      | 'qualificationDoc'
      | 'tempoDoc'
      | 'transcriptDoc'
      | 'entranceExamDoc'
      | 'cvDoc'
      | 'studentId'
      | 'studentIdBack'
      | 'nationalId'
      | 'nationalIdBack'
      | 'languageProficiency',
    file: File | null,
    inputElement?: HTMLInputElement | null
  ) => {
    if (!file) return;
    setErrorMsg('');

    const resetInput = () => {
      if (inputElement) {
        inputElement.value = '';
      }
    };

    const allowsImageOrPdf =
      field === 'nationalId' ||
      field === 'nationalIdBack' ||
      field === 'studentId' ||
      field === 'studentIdBack' ||
      field === 'languageProficiency';

    if (allowsImageOrPdf) {
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      const isImg = /^image\/(png|jpe?g|webp|gif)$/i.test(file.type) || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
      if (!isPdf && !isImg) {
        resetInput();
        setErrorMsg(credTr.invalidFileTypeError);
        return;
      }
    } else {
      // Requirement 1: Strict PDF-Only Upload Restriction & Client-Side MIME-Type Validation
      const pdfCheck = validateStrictPdfFile(file);
      if (!pdfCheck.isValid) {
        resetInput();
        setErrorMsg(pdfCheck.error || STRICT_PDF_ONLY_ERROR_MSG);
        return;
      }
    }

    // Requirement 15: File size must be less than 2MB
    const MAX_FILE_SIZE = 2 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      resetInput();
      setErrorMsg(credTr.fileTooLargeError);
      return;
    }

    const sizeFormatted = file.size > 1024 * 1024 
      ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
      : (file.size / 1024).toFixed(0) + ' KB';

    // Quick filename + size pre-check within current form
    const docFields: Array<
      | 'qualificationDoc'
      | 'tempoDoc'
      | 'transcriptDoc'
      | 'entranceExamDoc'
      | 'cvDoc'
      | 'studentId'
      | 'studentIdBack'
      | 'nationalId'
      | 'nationalIdBack'
      | 'languageProficiency'
    > = [
      'qualificationDoc',
      'tempoDoc',
      'transcriptDoc',
      'entranceExamDoc',
      'cvDoc',
      'studentId',
      'studentIdBack',
      'nationalId',
      'nationalIdBack',
      'languageProficiency',
    ];
    for (const other of docFields) {
      if (other !== field) {
        const otherName = (formData as any)[`${other}Name`];
        const otherSize = (formData as any)[`${other}Size`];
        if (otherName && otherName.toLowerCase() === file.name.toLowerCase() && otherSize === sizeFormatted) {
          resetInput();
          setErrorMsg(SAME_ACCOUNT_DUPLICATE_ERROR_MSG);
          return;
        }
      }
    }

    const fieldToTutorPropMap: Record<string, string> = {
      qualificationDoc: 'highestTierDocUrl',
      tempoDoc: 'tempoUrl',
      transcriptDoc: 'transcriptUrl',
      entranceExamDoc: 'entranceExamUrl',
      cvDoc: 'cvResumeUrl',
      nationalId: 'nationalIdUrl',
      nationalIdBack: 'nationalIdBackUrl',
      studentId: 'universityStudentIdUrl',
      studentIdBack: 'universityStudentIdBackUrl',
      languageProficiency: 'languageProficiencyCertUrl',
    };
    const mappedDocField = fieldToTutorPropMap[field] || field;
    rawPdfFilesRef.current[mappedDocField] = file;

    // Show immediate UI confirmation while FormData upload runs in background
    const instantPreviewUrl = createSessionPreviewUrl(file);
    setFormData((prev) => ({
      ...prev,
      [`${field}File`]: instantPreviewUrl,
      [`${field}Name`]: file.name,
      [`${field}Size`]: sizeFormatted,
    }));

    const uploadPromise = (async () => {
      const [fileRecord, directUpload] = await Promise.all([
        readFileAsDataUrlRecord(file, {
          tutorEmail: formData.email,
          docField: mappedDocField,
          enforcePdfOnly: !allowsImageOrPdf,
        }),
        uploadBinaryFileToServer(file, file.name, { category: mappedDocField }),
      ]);

      const permanentUrl =
        directUpload?.url && !directUpload.url.startsWith('blob:')
          ? directUpload.url
          : fileRecord.dataUrl && !fileRecord.dataUrl.startsWith('blob:')
          ? fileRecord.dataUrl
          : '';

      const mergedRecord: TutorFileRecord = {
        ...fileRecord,
        name: directUpload?.originalName || directUpload?.name || file.name || fileRecord.name,
        type: directUpload?.mimeType || directUpload?.type || file.type || 'application/pdf',
        size: directUpload?.sizeBytes || directUpload?.size || file.size || fileRecord.size,
        dataUrl: permanentUrl || fileRecord.dataUrl,
      };

      // Requirement 2: Cryptographic SHA-256 Duplicate File Prevention (Single-Account & Active Cross-Account)
      const dupCheck = checkDocumentDuplicateSecurity({
        sha256Hash: mergedRecord.sha256Hash || '',
        dataUrl: mergedRecord.dataUrl,
        currentTutorEmail: formData.email,
        currentDocField: mappedDocField,
        sessionUploadedRecords: uploadedFileRecords,
        activeTutors: existingUsers.filter(
          (u) =>
            u &&
            u.role === 'tutor' &&
            !u.isDeleted &&
            !u.deletedAt &&
            String(u.status || '').trim().toLowerCase() !== 'deleted'
        ),
      });

      if (dupCheck.isDuplicate) {
        resetInput();
        handleDetachUploadedFile(field);
        setErrorMsg(dupCheck.errorMessage || SAME_ACCOUNT_DUPLICATE_ERROR_MSG);
        return null;
      }

      const cleanTargetUrl = mergedRecord.dataUrl ? stripCacheBusterFromUrl(mergedRecord.dataUrl) : '';
      for (const other of docFields) {
        if (other !== field) {
          const otherFileContent = (formData as any)[`${other}File`];
          const cleanOtherUrl = typeof otherFileContent === 'string' ? stripCacheBusterFromUrl(otherFileContent) : '';
          if (cleanTargetUrl && cleanOtherUrl && cleanOtherUrl === cleanTargetUrl) {
            resetInput();
            handleDetachUploadedFile(field);
            setErrorMsg(SAME_ACCOUNT_DUPLICATE_ERROR_MSG);
            return null;
          }
        }
      }

      setUploadedFileRecords((prev) => ({
        ...prev,
        [mappedDocField]: mergedRecord,
      }));

      if (formData.email && mergedRecord.dataUrl && !mergedRecord.dataUrl.startsWith('blob:')) {
        saveFileRecordToVault(formData.email, mappedDocField, mergedRecord, formData.email);
      }

      setFormData((prev) => ({
        ...prev,
        [`${field}File`]: mergedRecord.dataUrl && !mergedRecord.dataUrl.startsWith('blob:') ? mergedRecord.dataUrl : prev[`${field}File` as keyof typeof prev],
        [`${field}Name`]: mergedRecord.name,
        [`${field}Size`]: sizeFormatted,
      }));

      return mergedRecord;
    })().catch((err) => {
      resetInput();
      handleDetachUploadedFile(field);
      setErrorMsg(err?.message || STRICT_PDF_ONLY_ERROR_MSG);
      return null;
    });

    inFlightUploadsRef.current[mappedDocField] = uploadPromise;
  };

  const handleAddAdditionalCertificates = async (
    files: FileList | null,
    inputElement?: HTMLInputElement | null
  ) => {
    if (!files || files.length === 0) return;
    setErrorMsg('');
    const MAX_FILE_SIZE = 2 * 1024 * 1024;
    const filesArr = Array.from(files);

    for (const file of filesArr) {
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      const isImg = /^image\/(png|jpe?g|webp|gif)$/i.test(file.type) || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
      if (!isPdf && !isImg) {
        setErrorMsg(`${file.name}: ${credTr.invalidFileTypeError}`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setErrorMsg(`${file.name}: ${credTr.fileTooLargeError}`);
        continue;
      }
      const certId = `cert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const title =
        newAchievementTitle.trim() ||
        file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') ||
        credTr.additionalCertsDefaultTitle;
      const instantUrl = createSessionPreviewUrl(file);
      const tempItem = {
        id: certId,
        title,
        url: instantUrl,
        fileName: file.name,
        mimeType: file.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
        size: file.size,
        uploadedAt: new Date().toISOString(),
      };
      setFormData((prev) => ({
        ...prev,
        additionalCertificates: [...(prev.additionalCertificates || []), tempItem],
      }));

      const uploadPromise = (async () => {
        const [fileRec, uploaded] = await Promise.all([
          readFileAsDataUrlRecord(file, {
            tutorEmail: formData.email,
            docField: `additionalCert_${certId}`,
            enforcePdfOnly: false,
          }),
          uploadBinaryFileToServer(file, file.name, { category: 'additionalCertificates' }).catch(() => null),
        ]);
        const permanentUrl =
          uploaded?.url && !uploaded.url.startsWith('blob:')
            ? uploaded.url
            : fileRec.dataUrl && !fileRec.dataUrl.startsWith('blob:')
            ? fileRec.dataUrl
            : '';
        if (permanentUrl) {
          setFormData((prev) => ({
            ...prev,
            additionalCertificates: (prev.additionalCertificates || []).map((c) =>
              c.id === certId ? { ...c, url: permanentUrl } : c
            ),
          }));
        }
      })();
      inFlightUploadsRef.current[`additionalCert_${certId}`] = uploadPromise;
    }

    setNewAchievementTitle('');
    if (inputElement) inputElement.value = '';
  };

  const handleRemoveAdditionalCertificate = (certId: string) => {
    delete inFlightUploadsRef.current[`additionalCert_${certId}`];
    setFormData((prev) => ({
      ...prev,
      additionalCertificates: (prev.additionalCertificates || []).filter((c) => c.id !== certId),
    }));
  };

  const handleRealtimePhotoUpload = (file: File | null) => {
    if (!file) return;
    setErrorMsg('');
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Profile photo must be smaller than 5MB.');
      return;
    }
    rawProfilePhotoRef.current = file;
    uploadedProfilePhotoUrlRef.current = '';
    const scopedEmail = (formData.email || '').trim().toLowerCase();
    const scopedSlug = (scopedEmail || formData.fullName || 'applicant').replace(/[^a-zA-Z0-9_-]/g, '_');
    const photoExt = file.type && file.type.includes('png') ? 'png' : 'jpg';
    const photoFileName = `tutor-reg-${scopedSlug}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${photoExt}`;
    const photoUploadOpts = {
      entityId: scopedEmail || `reg_${scopedSlug}`,
      email: scopedEmail || undefined,
      role: 'tutor',
      category: 'profilePhotoUrl',
    };

    const objectUrl = URL.createObjectURL(file);
    setFormData((prev) => ({
      ...prev,
      profilePictureUrl: objectUrl,
      profilePhotoUrl: objectUrl,
      avatarUrl: objectUrl,
    }));

    const photoPromise = compressFileToDataUrl(file, 1200, 1200, 0.82, photoUploadOpts)
      .then((remoteUrl) => {
        if (remoteUrl && !remoteUrl.startsWith('blob:')) {
          if (!remoteUrl.startsWith('data:')) {
            uploadedProfilePhotoUrlRef.current = remoteUrl;
          }
          setFormData((prev) => ({
            ...prev,
            profilePictureUrl: remoteUrl,
            profilePhotoUrl: remoteUrl,
            avatarUrl: remoteUrl,
          }));
          return remoteUrl;
        }
        return objectUrl;
      })
      .catch(async () => {
        const res = await uploadBinaryFileToServer(file, photoFileName, photoUploadOpts);
        if (res?.url) {
          uploadedProfilePhotoUrlRef.current = res.url;
          setFormData((prev) => ({
            ...prev,
            profilePictureUrl: res.url,
            profilePhotoUrl: res.url,
            avatarUrl: res.url,
          }));
          return res.url;
        }
        return objectUrl;
      });

    inFlightUploadsRef.current['profilePhotoUrl'] = photoPromise;
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const nowTs = Date.now();
    if (nowTs - lastStepTransitionRef.current < STEP_TRANSITION_LOCK_MS) return;
    setErrorMsg('');

    // STEP 1 VALIDATION
    if (currentStep === 1) {
      if (!formData.fullName?.trim() || !formData.phoneNumber?.trim()) {
        setErrorMsg('Please enter your Full Name, Phone Number, and Gmail Address (@gmail.com).');
        return;
      }

      // Mandatory strict @gmail.com validation
      const gmailCheck = validateGmailAddress(formData.email, {
        required: reg.gmailRequiredError,
        invalid: reg.gmailInvalidError,
      });
      if (!gmailCheck.isValid) {
        setFieldErrors(prev => ({ ...prev, email: gmailCheck.error }));
        setErrorMsg(gmailCheck.error || 'Please enter a valid Gmail address ending with @gmail.com.');
        return;
      }
      if ((formData.email || '') !== gmailCheck.normalized) {
        setFormData(prev => ({ ...prev, email: gmailCheck.normalized }));
      }

      if (!formData.profilePictureUrl?.trim() || formData.profilePictureUrl.startsWith('data:image/svg+xml')) {
        setErrorMsg('Please upload your Profile Photo before proceeding to the next step.');
        return;
      }

      if (!formData.telegramUsername?.trim()) {
        const fallbackTg = '@' + (formData.fullName || 'tutor').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
        setFormData(prev => ({ ...prev, telegramUsername: fallbackTg || '@adortutor_applicant' }));
      }

      // Location checks
      if (formData.city === 'Other' && !formData.customCity?.trim()) {
        setErrorMsg('Please enter your specific City name.');
        return;
      }
      if (formData.subcity === 'Other' && !formData.customSubcity?.trim()) {
        setErrorMsg('Please enter your specific Sub-City or District name.');
        return;
      }
      if (!formData.specificArea?.trim()) {
        setFormData(prev => ({ ...prev, specificArea: prev.subcity || 'Bole' }));
      }

      // Full Name Validation
      if (!formData.fullName?.trim()) {
        setFieldErrors(prev => ({ ...prev, fullName: 'Full Name is required.' }));
        setErrorMsg('Please enter your full legal name.');
        return;
      }

      // Mandatory Ethiopian Phone Validation
      const phoneCheck = validateEthiopianPhone(formData.phoneNumber || '');
      if (!phoneCheck.isValid) {
        setFieldErrors(prev => ({ ...prev, phoneNumber: phoneCheck.error }));
        setErrorMsg(phoneCheck.error || 'Please enter a valid Ethiopian standard phone number.');
        return;
      }
      if (formData.mobileNumber?.trim()) {
        const secPhoneCheck = validateEthiopianPhone(formData.mobileNumber, true);
        if (!secPhoneCheck.isValid) {
          setFieldErrors(prev => ({ ...prev, mobileNumber: secPhoneCheck.error }));
          setErrorMsg(secPhoneCheck.error || 'Secondary phone number must follow Ethiopian format.');
          return;
        }
        if (arePhonesIdentical(formData.phoneNumber, formData.mobileNumber)) {
          setFieldErrors(prev => ({ ...prev, mobileNumber: 'Primary and secondary phone numbers cannot be identical.' }));
          setErrorMsg('Primary and secondary phone numbers cannot be identical. Please provide a different secondary phone number or leave it blank.');
          return;
        }
      }
      if (formData.religion === 'Other' && !formData.customReligion?.trim()) {
        setErrorMsg(credTr.religionRequiredError);
        return;
      }

      // Requirement 10: Don't allow parents to register as tutors
      const isParentMatch = existingUsers.some(u => 
        u.role === 'parent' && (
          (u.email && u.email.toLowerCase() === formData.email.toLowerCase().trim()) ||
          (u.phone && arePhonesIdentical(u.phone, formData.phoneNumber)) ||
          (formData.mobileNumber && u.phone && arePhonesIdentical(u.phone, formData.mobileNumber))
        )
      );
      if (isParentMatch) {
        setErrorMsg('This account or phone number is registered as a Parent. Parents are not permitted to register as tutors.');
        return;
      }

      // Mandatory Uniqueness Check
      const uniqueness = checkRegistrationUniqueness(
        {
          email: formData.email,
          telegramUsername: formData.telegramUsername,
          fullName: formData.fullName,
          targetRole: 'tutor',
        },
        existingUsers
      );

      if (!uniqueness.isUnique) {
        setFieldErrors(prev => ({ ...prev, ...uniqueness.fieldErrors }));
        const firstErr = 
          uniqueness.fieldErrors.email || 
          uniqueness.fieldErrors.telegramUsername || 
          uniqueness.fieldErrors.fullName;
        setErrorMsg(firstErr || 'Duplicate account details found.');
        return;
      }

      // Password validation
      if (!formData.password) {
        setErrorMsg(authTr.passwordFieldLabel + ' is required (or tap "Suggest Strong Password").');
        return;
      }
      const passCheck = validatePassword(formData.password);
      if (!passCheck.isValid) {
        setErrorMsg('Password must be 8–24 characters and contain at least one uppercase letter, one lowercase letter, and one special symbol (or tap "Suggest Strong Password").');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setErrorMsg(authTr.passwordMismatchError);
        return;
      }
    } 
    // STEP 2 VALIDATION (Requirement 2 & 15)
    else if (currentStep === 2) {
      if (!formData.fieldOfStudy?.trim()) {
        setErrorMsg('Please enter your Field of Study / Academic Department.');
        return;
      }

      // 1. Highest Tier Document: CGPA for undergraduates, Degree/Diploma for graduates (Strictly PDF)
      if (!formData.qualificationDocFile) {
        setErrorMsg(isUndergraduate 
          ? 'Please upload your Cumulative GPA (CGPA) official PDF document (< 2MB).' 
          : `Please upload your highest tier (${formData.qualificationTier}) degree/diploma official PDF document (< 2MB).`);
        return;
      }

      // 2. Tempo Document: Strictly required for graduates; NO tempo for undergraduates (Requirement 2)
      if (!isUndergraduate && !formData.tempoDocFile) {
        setErrorMsg('Please upload your Temporary Degree Certificate ("Tempo") official PDF document (< 2MB).');
        return;
      }

      // 3. Student Academic Transcript: Mandatory for ALL including university students (Requirement 2)
      if (!formData.transcriptDocFile) {
        setErrorMsg('Please upload your Student Academic Transcript official PDF document (< 2MB). Mandatory for all applicants.');
        return;
      }

      // 4. University Entrance / Pass Certificate: Mandatory for ALL including university students (Requirement 2)
      if (!formData.entranceExamDocFile) {
        setErrorMsg('Please upload your University Entrance / National Exam Pass Certificate official PDF document (< 2MB). Mandatory for all applicants.');
        return;
      }

      // 5. CV / Resume: Optional for tutors (Requirement 7)
      // Optional, not blocking registration

      // 6. University Student ID: Mandatory for undergraduates
      if (isUndergraduate && !formData.studentIdFile) {
        setErrorMsg(credTr.studentIdMissingError);
        return;
      }

      // 7. National ID / Kebele ID: Mandatory for all
      if (!formData.nationalIdFile) {
        setErrorMsg(credTr.nationalIdMissingError);
        return;
      }
    } 
    // STEP 3 VALIDATION (Curriculum Experience & Locations)
    else if (currentStep === 3) {
      if (formData.expNationalCurriculum === 'Yes' && !formData.yearsOfExperience) {
        setErrorMsg('Please select your years of experience in the National Ethiopian Curriculum.');
        return;
      }
      if (formData.expInternationalCurriculum === 'Yes') {
        if (!formData.internationalCurriculums || formData.internationalCurriculums.length === 0) {
          setErrorMsg('Please select your international curriculum experience (Cambridge Curriculum, American Curriculum, Indian Curriculum, or Other).');
          return;
        }
        if (formData.internationalCurriculums.includes('Other') && !formData.customInternationalCurriculum?.trim()) {
          setErrorMsg('Please specify your other international curriculum experience in the text field.');
          return;
        }
      }
      if (!formData.preferredLocations || formData.preferredLocations.length < 2) {
        setErrorMsg('Please select at least 2 preferred tutoring areas.');
        return;
      }
      if (formData.preferredLocations.includes('Other') && !formData.customPreferredArea?.trim()) {
        setErrorMsg('Please type your custom preferred tutoring area in the text field.');
        return;
      }
    } 
    // STEP 4 VALIDATION (Requirement 4)
    else if (currentStep === 4) {
      const words = getWordCount(formData.coverLetterText || '');
      if (words === 0) {
        setErrorMsg('Please enter your cover letter.');
        return;
      }
      if (words > 700) {
        setErrorMsg(`Cover letter exceeds the maximum limit of 700 words (currently ${words} words).`);
        return;
      }
      if (!formData.agreedTerms) {
        setErrorMsg('Please accept the accreditation terms and conditions to proceed.');
        return;
      }
    }

    lastStepTransitionRef.current = Date.now();
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
    requestAnimationFrame(() => {
      if (formScrollRef.current) {
        formScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (modalWrapperRef.current) {
        modalWrapperRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      const isFinePointer =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: fine)').matches;
      if (isFinePointer && formScrollRef.current) {
        const firstInput = formScrollRef.current.querySelector<HTMLElement>(
          'input:not([type="hidden"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
        );
        if (firstInput) {
          firstInput.focus({ preventScroll: true });
        }
      }
    });
  };

  const handleBack = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const nowTs = Date.now();
    if (nowTs - lastStepTransitionRef.current < STEP_TRANSITION_LOCK_MS) return;
    lastStepTransitionRef.current = nowTs;
    setErrorMsg('');
    setCurrentStep(prev => Math.max(prev - 1, 1));
    requestAnimationFrame(() => {
      if (formScrollRef.current) {
        formScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (modalWrapperRef.current) {
        modalWrapperRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setErrorMsg('');

    if (currentStep < totalSteps) {
      handleNext();
      return;
    }

    if (isSubmitting || Date.now() - lastStepTransitionRef.current < STEP_TRANSITION_LOCK_MS) {
      return;
    }

    // Final strict @gmail.com & Description / Cover letter check
    const finalGmailCheck = validateGmailAddress(formData.email, {
      required: reg.gmailRequiredError,
      invalid: reg.gmailInvalidError,
    });
    if (!finalGmailCheck.isValid) {
      setFieldErrors(prev => ({ ...prev, email: finalGmailCheck.error }));
      setErrorMsg(finalGmailCheck.error || 'Please enter a valid Gmail address ending with @gmail.com.');
      lastStepTransitionRef.current = Date.now();
      setCurrentStep(1);
      return;
    }
    const words = getWordCount(formData.coverLetterText || '');
    if (words === 0 || !formData.coverLetterText?.trim()) {
      setErrorMsg('Description / Cover letter is strictly mandatory.');
      return;
    }
    if (words > 700) {
      setErrorMsg(`Description / Cover letter exceeds the maximum limit of 700 words (currently ${words} words).`);
      return;
    }

    // Profile photo check
    if (!formData.profilePictureUrl) {
      setErrorMsg('Profile photo is mandatory.');
      return;
    }

    // Phone & uniqueness
    const phoneCheck = validateEthiopianPhone(formData.phoneNumber || '');
    if (!phoneCheck.isValid) {
      setErrorMsg(phoneCheck.error || 'Invalid Ethiopian phone number.');
      return;
    }

    const uniqueness = checkRegistrationUniqueness(
      {
        email: formData.email,
        telegramUsername: formData.telegramUsername,
        fullName: formData.fullName,
        targetRole: 'tutor',
      },
      existingUsers
    );

    if (!uniqueness.isUnique) {
      const firstErr = 
        uniqueness.fieldErrors.email || 
        uniqueness.fieldErrors.telegramUsername || 
        uniqueness.fieldErrors.fullName;
      setErrorMsg(firstErr || 'Duplicate registration details found.');
      return;
    }

    // Capture tutor's registered full name before any state changes or form resets
    const registeredTutorName = (formData.fullName || '').trim() || 'Tutor Applicant';
    const telegramOptions = {
      role: 'tutor' as const,
      fullName: registeredTutorName,
    };
    const openedTelegramTab = openTelegramTabImmediate(telegramOptions);

    setIsSubmitting(true);

    try {
      // Wait for any in-flight FormData file uploads started during file selection
      const pendingUploads = Object.values(inFlightUploadsRef.current);
      if (pendingUploads.length > 0) {
        await Promise.allSettled(pendingUploads);
      }

      const cityResolved = formData.city === 'Other' ? (formData.customCity || 'Custom City') : formData.city;
      const subcityResolved = formData.subcity === 'Other' ? (formData.customSubcity || 'Custom Subcity') : formData.subcity;

      // Upload each document individually via FormData (receiving permanent hosted file URLs back)
      const rawDocEntryPairs: Array<[string, string | undefined, string | undefined]> = [
        ['highestTierDocUrl', formData.qualificationDocFile || undefined, formData.qualificationDocName],
        ['tempoUrl', isUndergraduate ? undefined : (formData.tempoDocFile || undefined), formData.tempoDocName],
        ['transcriptUrl', formData.transcriptDocFile || undefined, formData.transcriptDocName],
        ['entranceExamUrl', formData.entranceExamDocFile || undefined, formData.entranceExamDocName],
        ['cvResumeUrl', formData.cvDocFile || undefined, formData.cvDocName],
        ['nationalIdUrl', formData.nationalIdFile || undefined, formData.nationalIdName],
        ['nationalIdBackUrl', formData.nationalIdBackFile || undefined, formData.nationalIdBackName],
        ['universityStudentIdUrl', formData.studentIdFile || undefined, formData.studentIdName],
        ['universityStudentIdBackUrl', formData.studentIdBackFile || undefined, formData.studentIdBackName],
        ['languageProficiencyCertUrl', formData.languageProficiencyFile || undefined, formData.languageProficiencyName],
      ];

      const resolvedDocUrls: Record<string, string> = {};
      const documentMeta: Record<string, { name: string; url?: string; size?: number; type?: string; category?: string; uploadedAt?: string; sha256Hash?: string }> = {};
      const resolvedEntryPairs: Array<[string, string | undefined, string | undefined]> = [];

      for (const [docFieldKey, currentUrlVal, fileNameVal] of rawDocEntryPairs) {
        let finalDocUrl = (currentUrlVal || '').trim();
        const existingRecord = uploadedFileRecords[docFieldKey];
        if (
          existingRecord?.dataUrl &&
          !existingRecord.dataUrl.startsWith('blob:') &&
          !existingRecord.dataUrl.startsWith('data:')
        ) {
          finalDocUrl = existingRecord.dataUrl;
        }

        const rawFile = rawPdfFilesRef.current[docFieldKey];
        const exactFileName =
          rawFile?.name ||
          fileNameVal ||
          existingRecord?.name ||
          `${registeredTutorName.replace(/\s+/g, '_')}_${docFieldKey}.pdf`;

        if (rawFile && (!finalDocUrl || finalDocUrl.startsWith('blob:') || finalDocUrl.startsWith('data:'))) {
          const docUploadOpts = {
            entityId: (formData.email || '').trim().toLowerCase() || registeredTutorName.replace(/\s+/g, '_'),
            email: (formData.email || '').trim().toLowerCase() || undefined,
            role: 'tutor',
            category: docFieldKey,
          };
          const uploaded = await uploadBinaryFileToServer(
            rawFile,
            exactFileName,
            docUploadOpts
          );
          if (uploaded.url && !uploaded.url.startsWith('blob:')) {
            finalDocUrl = uploaded.url;
          } else {
            const pdfDataUrl = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
              reader.onerror = () => resolve('');
              reader.readAsDataURL(rawFile);
            });
            if (pdfDataUrl.startsWith('data:')) {
              const remotePdfUrl = await uploadDataUrlToServer(
                pdfDataUrl,
                exactFileName,
                docUploadOpts
              );
              finalDocUrl = remotePdfUrl && !remotePdfUrl.startsWith('blob:') ? remotePdfUrl : pdfDataUrl;
            }
          }
        } else if (finalDocUrl.startsWith('data:application/pdf') || (finalDocUrl.startsWith('data:') && finalDocUrl.length > 512)) {
          finalDocUrl = await uploadDataUrlToServer(
            finalDocUrl,
            exactFileName,
            {
              entityId: (formData.email || '').trim().toLowerCase() || registeredTutorName.replace(/\s+/g, '_'),
              email: (formData.email || '').trim().toLowerCase() || undefined,
              role: 'tutor',
              category: docFieldKey,
            }
          );
        }

        if (finalDocUrl.startsWith('blob:')) {
          finalDocUrl = '';
        }

        resolvedDocUrls[docFieldKey] = finalDocUrl;
        resolvedEntryPairs.push([docFieldKey, finalDocUrl || undefined, exactFileName]);

        if (finalDocUrl) {
          documentMeta[docFieldKey] = {
            name: exactFileName,
            url: finalDocUrl,
            size: rawFile?.size || existingRecord?.size || undefined,
            type: rawFile?.type || existingRecord?.type || 'application/pdf',
            category: docFieldKey,
            uploadedAt: existingRecord?.uploadedAt || new Date().toISOString(),
            sha256Hash: existingRecord?.sha256Hash,
          };
        }
      }

      const applicantEmail = (formData.email || '').trim().toLowerCase();
      const applicantSlug = (applicantEmail || registeredTutorName).replace(/[^a-zA-Z0-9_-]/g, '_');
      const scopedPhotoName = `tutor-reg-${applicantSlug}-${Date.now()}.jpg`;
      const photoUploadScope = {
        entityId: applicantEmail || `reg_${applicantSlug}`,
        email: applicantEmail || undefined,
        role: 'tutor',
        category: 'profilePhotoUrl',
      };
      let compactProfilePicUrl = (
        uploadedProfilePhotoUrlRef.current ||
        (formData as any).profilePhotoUrl ||
        formData.profilePictureUrl ||
        (formData as any).avatarUrl ||
        ''
      ).trim();
      if (
        rawProfilePhotoRef.current &&
        (!compactProfilePicUrl ||
          compactProfilePicUrl.startsWith('blob:') ||
          compactProfilePicUrl.startsWith('data:'))
      ) {
        const uploadedPhoto = await uploadBinaryFileToServer(
          rawProfilePhotoRef.current,
          scopedPhotoName,
          photoUploadScope
        );
        if (uploadedPhoto.url && !uploadedPhoto.url.startsWith('blob:')) {
          compactProfilePicUrl = uploadedPhoto.url;
        }
      }
      if (
        compactProfilePicUrl.startsWith('data:image/') &&
        !compactProfilePicUrl.startsWith('data:image/svg+xml')
      ) {
        const uploadedFromDataUrl = await uploadDataUrlToServer(
          compactProfilePicUrl,
          scopedPhotoName,
          photoUploadScope
        );
        if (uploadedFromDataUrl && !uploadedFromDataUrl.startsWith('blob:')) {
          compactProfilePicUrl = uploadedFromDataUrl;
        }
      }

      if (compactProfilePicUrl.startsWith('blob:')) {
        compactProfilePicUrl = '';
      }

      if (compactProfilePicUrl) {
        documentMeta.profilePhotoUrl = {
          name: rawProfilePhotoRef.current?.name || `${registeredTutorName.replace(/\s+/g, '_')}_avatar.jpg`,
          url: compactProfilePicUrl,
          size: rawProfilePhotoRef.current?.size || 45000,
          type: rawProfilePhotoRef.current?.type || 'image/jpeg',
          category: 'profilePhotoUrl',
          uploadedAt: new Date().toISOString(),
        };
      }

      const nowTs = Date.now();
      const nowIso = new Date(nowTs).toISOString();

      const normalizedDocumentsArray = normalizeAndUpsertTutorDocumentsArray({
        highestTierDocUrl: resolvedDocUrls.highestTierDocUrl || '',
        tempoUrl: isUndergraduate ? '' : (resolvedDocUrls.tempoUrl || ''),
        transcriptUrl: resolvedDocUrls.transcriptUrl || '',
        entranceExamUrl: resolvedDocUrls.entranceExamUrl || '',
        cvResumeUrl: resolvedDocUrls.cvResumeUrl || '',
        nationalIdUrl: resolvedDocUrls.nationalIdUrl || '',
        nationalIdBackUrl: resolvedDocUrls.nationalIdBackUrl || '',
        universityStudentIdUrl: resolvedDocUrls.universityStudentIdUrl || '',
        universityStudentIdBackUrl: resolvedDocUrls.universityStudentIdBackUrl || '',
        languageProficiencyCertUrl: resolvedDocUrls.languageProficiencyCertUrl || '',
        profilePhotoUrl: compactProfilePicUrl,
        documentMeta,
      });

      const resolvedAdditionalCertificates = (formData.additionalCertificates || []).filter(
        (c) => c && c.url && !c.url.startsWith('blob:')
      );
      const resolvedReligion =
        formData.religion === 'Other' && formData.customReligion?.trim()
          ? `Other (${formData.customReligion.trim()})`
          : formData.religion || 'Orthodox';

      const submissionPayload: TutorRegistration21 = {
        id: formData.email?.trim() ? buildEmailBoundTutorId(formData.email) : getNextTutorId(),
        submittedAt: nowIso,
        createdAt: nowTs,
        updatedAt: nowTs,
        profilePictureUrl: compactProfilePicUrl,
        profilePhotoUrl: compactProfilePicUrl,
        avatarUrl: compactProfilePicUrl,
        fullName: registeredTutorName,
        gender: formData.gender || 'Male',
        phoneNumber: formData.phoneNumber || '',
        mobileNumber: formData.mobileNumber || '',
        city: `${cityResolved} - ${subcityResolved} (${formData.specificArea}${formData.landmark ? ', Landmark: ' + formData.landmark : ''})`,
        specificArea: formData.specificArea || '',
        email: formData.email || '',
        password: formData.password,
        telegramUsername: formData.telegramUsername || '',
        religion: resolvedReligion,
        customReligion: formData.customReligion?.trim() || '',
        qualificationTier: formData.qualificationTier || 'BSc/BA/LLB',
        fieldOfStudy: formData.fieldOfStudy || '',
        studentAcademicYear: formData.studentAcademicYear || '',
        tutorTeachingPreferences: formData.tutorTeachingPreferences || ['Grade 5-Grade 8'],
        jobSitePreference: formData.jobSitePreference || ['In Person/On site'],
        expNationalCurriculum: formData.expNationalCurriculum || 'Yes',
        yearsOfExperience: formData.expNationalCurriculum === 'Yes' ? (formData.yearsOfExperience || '1-3 Years') : 'N/A',
        expInternationalCurriculum: formData.expInternationalCurriculum || 'No',
        internationalCurriculums: formData.expInternationalCurriculum === 'Yes'
          ? (formData.internationalCurriculums || []).map(curr => 
              curr === 'Other' && formData.customInternationalCurriculum?.trim()
                ? `Other (${formData.customInternationalCurriculum.trim()})`
                : curr
            )
          : [],
        leadershipExperience: formData.leadershipExperience || 'Yes',
        preferredLocations: (formData.preferredLocations || []).map(loc => 
          loc === 'Other' && formData.customPreferredArea ? `Other (${formData.customPreferredArea})` : loc
        ),
        nationalIdUrl: resolvedDocUrls.nationalIdUrl || '',
        nationalIdBackUrl: resolvedDocUrls.nationalIdBackUrl || '',
        universityStudentIdUrl: resolvedDocUrls.universityStudentIdUrl || '',
        universityStudentIdBackUrl: resolvedDocUrls.universityStudentIdBackUrl || '',
        languageProficiencyCertUrl: resolvedDocUrls.languageProficiencyCertUrl || '',
        languageProficiencyNote: formData.languageProficiencyNote?.trim() || '',
        additionalCertificates: resolvedAdditionalCertificates,
        cvResumeUrl: resolvedDocUrls.cvResumeUrl || '',
        highestTierDocUrl: resolvedDocUrls.highestTierDocUrl || '',
        tempoUrl: isUndergraduate ? undefined : (resolvedDocUrls.tempoUrl || ''),
        transcriptUrl: resolvedDocUrls.transcriptUrl || '',
        entranceExamUrl: resolvedDocUrls.entranceExamUrl || '',
        documents: normalizedDocumentsArray as any,
        coverLetterText: formData.coverLetterText || '',
        documentMeta,
        agreedTerms: true,
        status: 'pending_review',
        profileStatus: 'PENDING_VERIFICATION',
        membership500Status: 'UNPAID',
        accreditationStatus: 'pending',
        membershipStatus: 'unpaid',
        ...(pendingTargetJobId ? { targetJobId: pendingTargetJobId, targetJobTitle: pendingTargetJobTitle } : {}),
      } as TutorRegistration21;

      // Persist all uploaded document records and profile photo into IndexedDB Vault keyed by tutor ID and email before submitting
      const vaultSavePromises: Promise<void>[] = [];
      if (compactProfilePicUrl) {
        const photoRecord: TutorFileRecord = {
          name: rawProfilePhotoRef.current?.name || `${submissionPayload.fullName || 'Tutor'}_Profile_Photo.jpg`,
          type: rawProfilePhotoRef.current?.type || 'image/jpeg',
          size: rawProfilePhotoRef.current?.size || 45000,
          dataUrl: compactProfilePicUrl,
          uploadedAt: submissionPayload.submittedAt,
          tutorId: submissionPayload.id,
          tutorEmail: submissionPayload.email,
          docField: 'profilePhotoUrl',
        };
        vaultSavePromises.push(
          saveFileRecordToVault(submissionPayload.id, 'profilePhotoUrl', photoRecord, submissionPayload.email),
          saveFileRecordToVault(submissionPayload.id, 'profilePictureUrl', { ...photoRecord, docField: 'profilePictureUrl' }, submissionPayload.email),
          saveFileRecordToVault(submissionPayload.id, 'avatarUrl', { ...photoRecord, docField: 'avatarUrl' }, submissionPayload.email)
        );
      }
      for (const [docFieldKey, dataUrlVal, fileNameVal] of resolvedEntryPairs) {
        if (dataUrlVal) {
          const existingRecord = uploadedFileRecords[docFieldKey];
          const recordToSave: TutorFileRecord = existingRecord
            ? {
                ...existingRecord,
                name: existingRecord.name || fileNameVal || `${submissionPayload.fullName || 'Tutor'}_${docFieldKey}.pdf`,
                dataUrl: dataUrlVal,
                tutorId: submissionPayload.id,
                tutorEmail: submissionPayload.email,
                docField: docFieldKey,
              }
            : {
                name: fileNameVal || `${submissionPayload.fullName || 'Tutor'}_${docFieldKey}.pdf`,
                type: 'application/pdf',
                size: 120000,
                dataUrl: dataUrlVal,
                uploadedAt: submissionPayload.submittedAt,
                tutorId: submissionPayload.id,
                tutorEmail: submissionPayload.email,
                docField: docFieldKey,
              };
          vaultSavePromises.push(saveFileRecordToVault(submissionPayload.id, docFieldKey, recordToSave, submissionPayload.email));
        }
      }
      void Promise.all(vaultSavePromises).catch(() => {});

      // Persist registration to backend database
      await Promise.resolve(onSubmit(submissionPayload));

      if (formData.password && submissionPayload.email) {
        try {
          localStorage.setItem(`ador_password_${submissionPayload.email.toLowerCase()}`, formData.password);
          localStorage.setItem(`ador_user_role_${submissionPayload.email.toLowerCase()}`, 'tutor');
          void syncCredentialsToServer({
            email: submissionPayload.email.toLowerCase(),
            password: formData.password,
            role: 'tutor',
            name: submissionPayload.fullName,
          }).catch(() => {});
        } catch (e) {
          console.warn('Could not save tutor password to localStorage', e);
        }
      }

      // Clear draft only after server confirms persistence
      try {
        sessionStorage.removeItem(getTabScopedDraftKey('ador_tutor_reg_draft_v1'));
        sessionStorage.removeItem('ador_tutor_reg_draft_v1');
        localStorage.removeItem('ador_tutor_reg_draft_v1');
      } catch {}

      if (!openedTelegramTab) {
        redirectToAdorTutorsTelegram(telegramOptions);
      }

      setIsSubmitting(false);
      setIsSuccess(true);
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(
        err?.message ||
          'Database save failed due to a network error, CORS rejection, or expired WordPress session. Please refresh and try again.'
      );
      if (formScrollRef.current) {
        formScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const toggleArrayItem = (key: keyof TutorRegistration21, item: string) => {
    const list = ((formData[key] as string[]) || []) as string[];
    if (list.includes(item)) {
      setFormData({ ...formData, [key]: list.filter(i => i !== item) });
    } else {
      setFormData({ ...formData, [key]: [...list, item] });
    }
  };

  const i18nTutor = {
    portalBadge: language === 'am'
      ? 'የአዳር ኦፊሴላዊ የአስተማሪዎች ምዝገባ ፖርታል'
      : language === 'om'
      ? 'Poortaala Galmee Barsiisotaa Ador'
      : 'Official Tutor Accreditation Portal',
    step1Header: language === 'am'
      ? '1. የግል መረጃ፣ የግዴታ ፎቶ እና አድራሻ'
      : language === 'om'
      ? '1. Eenyummaa, Suuraa Dirqamaa & Teessoo'
      : '1. Personal Identity, Mandatory Photo & Location',
    step2Header: language === 'am'
      ? '2. የትምህርት ደረጃ እና የግዴታ ሰነዶች'
      : language === 'om'
      ? '2. Sadarkaa Barnootaa & Sanadoota Dirqamaa'
      : '2. Academic Status & Mandatory Credentials',
    step3Header: language === 'am'
      ? '3. የማስተማር ምርጫዎች፣ ሥርዓተ ትምህርት እና አካባቢዎች'
      : language === 'om'
      ? '3. Filannoo Barsiisuu, Sirna Barnootaa & Naannoo'
      : '3. Teaching Preferences & Preferred Locations',
    step4Header: language === 'am'
      ? '4. የማመልከቻ ደብዳቤ (700 ቃላት) እና የምዝገባ ማረጋገጫ'
      : language === 'om'
      ? '4. Xalayaa Iyyannoo (Jechoota 700) & Waliigaltee'
      : '4. Cover Letter & Professional Commitment',
    fullNameLabel: language === 'am'
      ? 'ሙሉ ስም (Full Name)'
      : language === 'om'
      ? 'Maqaa Guutuu (Full Name)'
      : 'Full Name (የሙሉ ስም)',
    profilePhotoLabel: language === 'am'
      ? 'የፕሮፋይል ፎቶ'
      : language === 'om'
      ? 'Suuraa Piroofaayilii'
      : 'Profile Photo',
    locationBoxTitle: language === 'am'
      ? 'የመኖሪያ አድራሻ እና ልዩ ምልክት'
      : language === 'om'
      ? 'Teessoo Jireenyaa & Mallattoo Addaa'
      : 'Residential Location & Notable Reference',
    specificAreaLabel: language === 'am'
      ? 'ልዩ አካባቢ / ሰፈር'
      : language === 'om'
      ? 'Naannoo Addaa / Gandaa'
      : 'Specific Area / Neighborhood',
    landmarkLabel: language === 'am'
      ? 'ታዋቂ ምልክት (Landmark)'
      : language === 'om'
      ? 'Mallattoo Beekamaa (Landmark)'
      : 'Notable Landmark (or Other)',
    nationalCurrTitle: language === 'am'
      ? 'በኢትዮጵያ ብሔራዊ ሥርዓተ ትምህርት ልምድ አለዎት?'
      : language === 'om'
      ? 'Sirna Barnootaa Biyyoolessaa Itoophiyaa Irratti Muuxannoo Qabduu?'
      : 'Experience with Ethiopian National Curriculum?',
    intlCurrTitle: language === 'am'
      ? 'በዓለም አቀፍ ሥርዓተ ትምህርት (International Curricula) ልምድ አለዎት?'
      : language === 'om'
      ? 'Sirna Barnootaa Idil-Addunyaa Irratti Muuxannoo Qabduu?'
      : 'Experience with International Curricula?',
    postSubmissionTitle: language === 'am'
      ? 'ከምዝገባ በኋላ የሚከተል ሂደት (Post-Submission Protocol)'
      : language === 'om'
      ? 'Adeemsa Galmee Boodaa (Post-Submission Protocol)'
      : 'Post-Submission Protocol',
    adminApprovalRequired: language === 'am'
      ? 'ለዳሽቦርድ መግቢያ የአስተዳደር ማረጋገጫ ያስፈልጋል'
      : language === 'om'
      ? 'Seensa Daashboordiif Mirkaneessa Bulchiinsaaetu Barbaachisa'
      : 'Administrative Approval Required for Dashboard Access',
    postSubmissionBody: language === 'am'
      ? 'ይህን ቅጽ በማስገባትዎ ከአዳር አስተዳደር ድጋፍ (@adortutors) ጋር በቴሌግራም በመገናኘት ማረጋገጫዎን ለማጠናቀቅ ይስማማሉ። ማረጋገጫው እንደተጠናቀቀ ወደ ዳሽቦርድዎ መግባት ይችላሉ።'
      : language === 'om'
      ? 'Unka kana galchuun deeggarsa bulchiinsa Ador (@adortutors) Telegram irratti qunnamuun mirkaneessa keessan xumuruuf waliigaltu.'
      : "By submitting, you agree to connect with Ador Tutorial Center's support on Telegram (@adortutors) to review terms and complete your verification. You will access your dashboard once approved.",
  };

  return (
    /* Modal Wrapper: z-[9999] top-anchored on mobile with single keyboard-safe inner scroll container */
    <div 
      ref={modalWrapperRef}
      className="fixed inset-0 z-[9999] min-h-[100dvh] max-h-[100dvh] overflow-hidden overscroll-contain bg-[#004AAD]/80 backdrop-blur-xs flex items-start sm:items-center justify-center p-1 sm:p-4 animate-fade-in"
    >
      <div className="app-modal-container relative w-full max-w-2xl max-h-[100dvh] sm:max-h-[92dvh] h-fit flex flex-col bg-white rounded-2xl shadow-2xl border-2 border-[#004AAD] text-[#004AAD] overflow-hidden mt-0 sm:my-auto transition-colors z-10">
        
        {/* Header - Compact & focused during active registration */}
        <div className="bg-[#004AAD] text-white px-3.5 sm:px-5 py-2 sm:py-3 relative z-50 shrink-0 shadow-md border-b-2 border-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tutor Registration modal"
            className="monthly-report-exit-btn absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-50 w-8 h-8 rounded-full bg-[#004AAD] hover:bg-[#004AAD] text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4 text-white" />
          </button>

          <div className="flex flex-col items-center justify-center text-center gap-1 sm:gap-1.5 mb-1 sm:mb-1.5">
            <div className={currentStep > 1 ? 'hidden sm:block' : ''}>
              <AdorLogo variant="badge" textColor="text-[#004AAD]" />
            </div>
            <div className="max-w-xl mx-auto px-7 sm:px-0">
              <span className="ador-white-pill inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-white text-[#004AAD] mb-0.5 sm:mb-1">
                {tutorRegMeta.kicker} • {reg.stepLabel} {currentStep} {reg.ofLabel} {totalSteps}
              </span>
              <h2 className="text-sm sm:text-lg font-black leading-tight text-white">
                {tutorRegMeta.title}
              </h2>
              <p className={`${currentStep > 1 ? 'hidden sm:block' : 'block'} text-[11px] sm:text-xs text-white/95 font-medium leading-snug sm:leading-relaxed mt-0.5 sm:mt-1`}>
                {tutorRegMeta.description}
              </p>
              <div className="hidden sm:flex mt-2 justify-center">
                <button
                  type="button"
                  onClick={handleCopyTutorRegInvite}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg bg-white text-[#004AAD] hover:bg-white/90 text-[11px] font-extrabold transition-colors cursor-pointer border border-white shadow-xs"
                >
                  {copiedInvite ? (
                    <Check className="w-3.5 h-3.5 text-[#004AAD] shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#004AAD] shrink-0" />
                  )}
                  <span>{copiedInvite ? gw.copiedLabel : gw.copyRegistrationLinkLabel}</span>
                </button>
              </div>
              {pendingTargetJobId && (
                <div className="mt-1 sm:mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-lg bg-white text-[#004AAD] text-[10px] font-black">
                  <span>Target Placement Attached: #{pendingTargetJobId} {pendingTargetJobTitle ? `— ${pendingTargetJobTitle}` : ''}</span>
                </div>
              )}
            </div>
          </div>

          {/* Compact Progress Bar & Step Label */}
          <div className="w-full bg-white/25 h-1.5 rounded-full mt-1.5 sm:mt-2 overflow-hidden">
            <div 
              className="bg-white h-full transition-all duration-300 rounded-full"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-white mt-1 sm:mt-1.5 font-bold gap-2">
            <span className="shrink-0">{reg.stepLabel} {currentStep} {reg.ofLabel} {totalSteps}</span>
            <span className="truncate text-right">
              {currentStep === 1 ? i18nTutor.step1Header : currentStep === 2 ? i18nTutor.step2Header : currentStep === 3 ? i18nTutor.step3Header : i18nTutor.step4Header}
            </span>
          </div>
        </div>

        {/* Scrollable Form Body with ref for automatic scroll-to-top on step change & keyboard-safe auto-scroll */}
        <div
          ref={formScrollRef}
          onFocusCapture={onFocusCapture}
          onBlurCapture={onBlurCapture}
          className={`app-modal-body p-3.5 sm:p-5 pb-10 sm:pb-6 overflow-y-auto overscroll-contain scroll-pb-[40vh] custom-scrollbar relative z-10 min-h-0 bg-white text-[#004AAD] ${
            isFieldFocused ? 'keyboard-field-focused pb-[40vh]' : ''
          }`}
        >
          {errorMsg && (
            <div className="mb-3 p-3 rounded-xl bg-white border-2 border-[#004AAD] text-[#004AAD] font-bold text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#004AAD]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isSuccess ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#004AAD] text-white flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-black text-[#004AAD]">
                {reg.tutorSuccessTitle || "Accreditation Submission Received!"}
              </h3>
              <p className="text-xs text-[#004AAD] max-w-md mx-auto leading-relaxed font-medium">
                Your application and verified documents have been submitted to Ador Tutorial Center. Connect with our Admin Support on Telegram (<strong>@adortutors</strong>) to complete your approval.
              </p>
              
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <a
                  href={buildTelegramCoordinatorUrl({ role: 'tutor', fullName: formData.fullName || '' })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#004AAD] hover:bg-[#004AAD] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer no-underline"
                >
                  <Send className="w-4 h-4 text-white" />
                  <span>Connect with Admin Support: @adortutors</span>
                  <ExternalLink className="w-3.5 h-3.5 text-white" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white border-2 border-[#004AAD] text-[#004AAD] font-bold text-xs hover:bg-[#004AAD] hover:text-white transition-colors cursor-pointer"
                >
                  {reg.closeBtn}
                </button>
              </div>
            </div>
          ) : (
            <form 
              onSubmit={(e) => e.preventDefault()} 
              toolname="apply_educator"
              tooldescription="Submit educator application to join Ador Tutorial Center certified tutor network."
              data-webmcp="apply_educator"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
                  e.preventDefault();
                }
              }}
              className="space-y-3.5"
            >
              
              {/* STEP 1: Personal & Contact + Mandatory Photo + Location (with 'Other' options) */}
              {currentStep === 1 && (
                <div className="space-y-3">
                  <div className="border-b-2 border-[#004AAD] pb-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#004AAD] flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#004AAD]" />
                      <span>{i18nTutor.step1Header}</span>
                    </h4>
                  </div>

                  {/* Two-Column Top Row: Full Name + Mandatory Profile Photo */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                    <div>
                      <label className="block text-xs font-bold text-[#004AAD] mb-1">
                        {i18nTutor.fullNameLabel} <span className="text-[#004AAD]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName || ''}
                        onChange={e => {
                          setFormData({ ...formData, fullName: e.target.value });
                          if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: undefined }));
                        }}
                        placeholder="e.g. Abebe Kebede Wolde"
                        className="w-full px-3 py-2 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] focus:outline-none focus:ring-2 focus:ring-[#004AAD]"
                      />
                      {fieldErrors.fullName && (
                        <p className="text-[11px] text-[#004AAD] mt-1 font-bold">{fieldErrors.fullName}</p>
                      )}
                    </div>

                    {/* REQUIREMENT 5: PROFILE PICTURE IS MANDATORY — Pure White Card with #004AAD Border */}
                    <div className="p-2.5 rounded-xl border-2 border-[#004AAD] bg-white flex items-center justify-between gap-2.5 text-[#004AAD]">
                      <div className="flex items-center gap-2.5">
                        {formData.profilePictureUrl && formData.profilePictureUrl.trim() !== '' ? (
                          <div className="relative group shrink-0">
                            <img
                              src={formData.profilePictureUrl}
                              alt="Profile Preview"
                              className="w-10 h-10 rounded-xl object-cover border-2 border-[#004AAD] shadow-xs"
                            />
                            <button
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, profilePictureUrl: '' }))}
                              className="absolute -top-1.5 -right-1.5 bg-[#004AAD] text-white rounded-full p-0.5 text-[9px] cursor-pointer"
                              title="Remove photo"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-white border-2 border-dashed border-[#004AAD] flex items-center justify-center text-[#004AAD] shrink-0">
                            <Camera className="w-4 h-4 text-[#004AAD]" />
                          </div>
                        )}
                        <div>
                          <span className="text-[11px] font-bold text-[#004AAD] block">
                            {i18nTutor.profilePhotoLabel} <span className="text-[#004AAD]">*</span>
                          </span>
                          <label className="cursor-pointer mt-0.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white text-[11px] font-bold transition-colors shadow-2xs">
                            <Upload className="w-3 h-3 text-white" />
                            <span>{formData.profilePictureUrl ? 'Change Photo' : 'Upload Photo *'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={e => handleRealtimePhotoUpload(e.target.files ? e.target.files[0] : null)}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>
                      {formData.profilePictureUrl && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2 py-0.5 rounded bg-[#004AAD] text-white text-[9px] font-bold flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5 text-white" /> Attached
                          </span>
                          <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, profilePictureUrl: '' }))}
                            title="Detach profile photo"
                            className="ador-detach-btn px-2 py-0.5 rounded-lg bg-white text-[#004AAD] border-[1.5px] border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold transition-colors cursor-pointer"
                          >
                            Detach
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#004AAD] mb-1">
                        Primary Phone Number <span className="text-[#004AAD]">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phoneNumber || ''}
                        onBlur={() => handlePhoneBlur('phoneNumber')}
                        onChange={e => {
                          setFormData({ ...formData, phoneNumber: e.target.value });
                          if (fieldErrors.phoneNumber) setFieldErrors(prev => ({ ...prev, phoneNumber: undefined }));
                        }}
                        placeholder="0911XXXXXX or +251 91 123 4567"
                        className="w-full px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] focus:ring-2 focus:ring-[#004AAD]"
                      />
                      {fieldErrors.phoneNumber && (
                        <p className="text-[11px] text-[#004AAD] font-bold mt-1">{fieldErrors.phoneNumber}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#004AAD] mb-1">
                        Secondary Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        value={formData.mobileNumber || ''}
                        onBlur={() => handlePhoneBlur('mobileNumber')}
                        onChange={e => {
                          setFormData({ ...formData, mobileNumber: e.target.value });
                          if (fieldErrors.mobileNumber) setFieldErrors(prev => ({ ...prev, mobileNumber: undefined }));
                        }}
                        placeholder="0922XXXXXX"
                        className="w-full px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] focus:ring-2 focus:ring-[#004AAD]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#004AAD] mb-1">
                        {reg.tutorEmailLabel} <span className="text-[#004AAD]">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        autoComplete="email"
                        inputMode="email"
                        value={formData.email || ''}
                        onChange={e => {
                          const val = e.target.value;
                          setFormData({ ...formData, email: val });
                          if (fieldErrors.email) {
                            const chk = validateGmailAddress(val, {
                              required: reg.gmailRequiredError,
                              invalid: reg.gmailInvalidError,
                            });
                            setFieldErrors(prev => ({ ...prev, email: chk.isValid ? undefined : chk.error }));
                          }
                        }}
                        onBlur={e => {
                          const val = e.target.value;
                          const chk = validateGmailAddress(val, {
                            required: reg.gmailRequiredError,
                            invalid: reg.gmailInvalidError,
                          });
                          if (val.trim()) {
                            setFormData(prev => ({ ...prev, email: chk.normalized }));
                          }
                          setFieldErrors(prev => ({ ...prev, email: chk.isValid ? undefined : chk.error }));
                        }}
                        placeholder={reg.tutorEmailPlaceholder || 'example@gmail.com'}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby="tutor-email-helper"
                        className={`w-full px-3 py-1.5 text-xs rounded-xl border-2 bg-white text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] ${
                          fieldErrors.email ? 'border-[#004AAD] ring-2 ring-[#004AAD]/40' : 'border-[#004AAD]'
                        }`}
                      />
                      <p id="tutor-email-helper" className="text-[11px] text-[#004AAD]/80 font-medium mt-1 leading-snug">
                        {reg.tutorEmailHelper || 'Please enter your full Gmail account ending in @gmail.com (e.g., example@gmail.com).'}
                      </p>
                      {fieldErrors.email && (
                        <p role="alert" className="text-[11px] text-[#004AAD] font-extrabold mt-1 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{fieldErrors.email}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#004AAD] mb-1">
                        Telegram Username <span className="text-[#004AAD]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.telegramUsername || ''}
                        onChange={e => {
                          setFormData({ ...formData, telegramUsername: e.target.value });
                          if (fieldErrors.telegramUsername) setFieldErrors(prev => ({ ...prev, telegramUsername: undefined }));
                        }}
                        placeholder="@username"
                        className="w-full px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] focus:ring-2 focus:ring-[#004AAD]"
                      />
                    </div>
                  </div>

                  {/* Gender & Tutor Religion */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#004AAD] mb-1">
                        Gender <span className="text-[#004AAD]">*</span>
                      </label>
                      <select
                        value={formData.gender || 'Male'}
                        onChange={e => setFormData({ ...formData, gender: e.target.value as 'Male' | 'Female' })}
                        className="w-full px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:ring-2 focus:ring-[#004AAD]"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#004AAD] mb-1">
                        {credTr.tutorReligionLabel} <span className="text-[#004AAD]">*</span>
                      </label>
                      <select
                        value={formData.religion || 'Orthodox'}
                        onChange={e => setFormData({ ...formData, religion: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:ring-2 focus:ring-[#004AAD]"
                      >
                        <option value="Orthodox">{credTr.religionOrthodox}</option>
                        <option value="Muslim">{credTr.religionMuslim}</option>
                        <option value="Protestant">{credTr.religionProtestant}</option>
                        <option value="Catholic">{credTr.religionCatholic}</option>
                        <option value="Other">{credTr.religionOther}</option>
                      </select>
                      {formData.religion === 'Other' && (
                        <input
                          type="text"
                          value={formData.customReligion || ''}
                          onChange={e => setFormData({ ...formData, customReligion: e.target.value })}
                          placeholder={credTr.customReligionPlaceholder}
                          className="w-full mt-1.5 px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:ring-2 focus:ring-[#004AAD]"
                        />
                      )}
                    </div>
                  </div>

                  {/* Password & Security Credentials — Pure White Card */}
                  <div className="p-3 rounded-xl bg-white border-2 border-[#004AAD] space-y-2 text-[#004AAD]">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#004AAD]">
                      <Lock className="w-3.5 h-3.5 text-[#004AAD]" />
                      <span>Security Password (For Tutor Portal Sign In) <span className="text-[#004AAD]">*</span></span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <PasswordValidatorField
                          value={formData.password || ''}
                          onChange={val => setFormData(prev => ({ ...prev, password: val }))}
                          onSuggestPassword={strong => {
                            setFormData(prev => ({ ...prev, password: strong, confirmPassword: strong }));
                            setShowConfirmPassword(true);
                          }}
                          label={authTr.passwordFieldLabel + " *"}
                          placeholder={authTr.newPasswordPlaceholder}
                          id="tutor-reg-password"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-[#004AAD]">
                          {authTr.confirmPasswordFieldLabel} <span className="text-[#004AAD]">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={formData.confirmPassword || ''}
                            onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                            placeholder={authTr.confirmPasswordPlaceholder}
                            maxLength={24}
                            className="w-full px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-medium pr-9 focus:ring-2 focus:ring-[#004AAD]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#004AAD]"
                          >
                            {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* REQUIREMENT 14: City, Sub-city, Specific Area & Landmark — Pure White Card & #004AAD Pill Tags */}
                  <div className="p-3.5 rounded-xl bg-white border-2 border-[#004AAD] space-y-3 text-[#004AAD]">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#004AAD]">
                      <MapPin className="w-3.5 h-3.5 text-[#004AAD]" />
                      <span>{i18nTutor.locationBoxTitle}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#004AAD] mb-1">
                          City <span className="text-[#004AAD]">*</span>
                        </label>
                        <select
                          value={formData.city || 'Addis Ababa'}
                          onChange={e => handleCityChange(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:ring-2 focus:ring-[#004AAD]"
                        >
                          {ETHIOPIAN_CITIES.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                          <option value="Other">Other (Specify below)</option>
                        </select>
                        {formData.city === 'Other' && (
                          <input
                            type="text"
                            required
                            value={formData.customCity || ''}
                            onChange={e => setFormData({ ...formData, customCity: e.target.value })}
                            placeholder="Type unmentioned city name *"
                            className="w-full mt-1.5 px-3 py-1.5 text-xs rounded-lg border-2 border-[#004AAD] bg-white text-[#004AAD]"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#004AAD] mb-1">
                          Sub-City / Zone / District <span className="text-[#004AAD]">*</span>
                        </label>
                        <select
                          value={formData.subcity || ''}
                          onChange={e => handleSubcityChange(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:ring-2 focus:ring-[#004AAD]"
                        >
                          {availableSubcities.map(sc => (
                            <option key={sc} value={sc}>{sc}</option>
                          ))}
                        </select>
                        {formData.subcity === 'Other' && (
                          <input
                            type="text"
                            required
                            value={formData.customSubcity || ''}
                            onChange={e => setFormData({ ...formData, customSubcity: e.target.value })}
                            placeholder="Type unmentioned sub-city / district *"
                            className="w-full mt-1.5 px-3 py-1.5 text-xs rounded-lg border-2 border-[#004AAD] bg-white text-[#004AAD] font-semibold"
                          />
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#004AAD] mb-1">
                          {i18nTutor.specificAreaLabel} <span className="text-[#004AAD]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.specificArea || ''}
                          onChange={e => setFormData({ ...formData, specificArea: e.target.value })}
                          placeholder="e.g. CMC, Bole Atlas, Sarbet, Ayat"
                          className="w-full px-3 py-1.5 text-xs rounded-lg border-2 border-[#004AAD] bg-white text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] font-semibold"
                        />
                        {suggestedAreas.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {suggestedAreas.slice(0, 3).map(area => (
                              <button
                                key={area}
                                type="button"
                                onClick={() => setFormData({ ...formData, specificArea: area })}
                                className="px-2 py-0.5 rounded-lg bg-white border border-[#004AAD] text-[#004AAD] text-[10px] font-bold hover:bg-[#004AAD] hover:text-white transition-colors cursor-pointer"
                              >
                                + {area}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#004AAD] mb-1">
                          {i18nTutor.landmarkLabel}
                        </label>
                        <input
                          type="text"
                          value={formData.landmark || ''}
                          onChange={e => setFormData({ ...formData, landmark: e.target.value })}
                          placeholder="e.g. Near St. Michael Church / Total Station"
                          className="w-full px-3 py-1.5 text-xs rounded-lg border-2 border-[#004AAD] bg-white text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] font-semibold"
                        />
                        {suggestedLandmarks.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {suggestedLandmarks.slice(0, 2).map(lm => (
                              <button
                                key={lm}
                                type="button"
                                onClick={() => setFormData({ ...formData, landmark: lm })}
                                className="px-2 py-0.5 rounded-lg bg-white border border-[#004AAD] text-[#004AAD] text-[10px] font-bold hover:bg-[#004AAD] hover:text-white transition-colors cursor-pointer"
                              >
                                + {lm}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Qualification Tier & Mandatory PDF Documents — Pure White Cards with #004AAD Outlines */}
              {currentStep === 2 && (
                <div className="space-y-3.5">
                  <div className="border-b-2 border-[#004AAD] pb-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#004AAD] flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#004AAD]" />
                      <span>{i18nTutor.step2Header}</span>
                    </h4>
                    <p className="text-[11px] text-[#004AAD]">
                      All academic credential files must be strictly in official PDF format (&lt; 2MB). Image files are not accepted.
                    </p>
                  </div>

                  {/* Qualification Tier Selector */}
                  <div>
                    <label className="block text-xs font-bold text-[#004AAD] mb-1.5">
                      Academic Qualification Tier <span className="text-[#004AAD]">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs">
                      {['Student(University)', 'BSc/BA/LLB', 'MSc/MA', 'PhD', 'Certificate'].map(tier => (
                        <label 
                          key={tier} 
                          onClick={() => setFormData({ ...formData, qualificationTier: tier as any })}
                          className={`p-2 rounded-xl border-2 text-center cursor-pointer transition-colors ${
                            formData.qualificationTier === tier
                              ? 'border-white bg-[#004AAD] text-white font-black shadow-2xs'
                              : 'border-[#004AAD] bg-white text-[#004AAD] font-bold hover:bg-[#004AAD] hover:text-white'
                          }`}
                        >
                          <input
                            type="radio"
                            name="tutorQualTier"
                            className="sr-only"
                            checked={formData.qualificationTier === tier}
                            onChange={() => {}}
                          />
                          <span className="text-[11px] block truncate">
                            {tier === 'Student(University)' ? 'Undergrad Student' : tier}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#004AAD] mb-1">
                        Field of Study / Department <span className="text-[#004AAD]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fieldOfStudy || ''}
                        onChange={e => setFormData({ ...formData, fieldOfStudy: e.target.value })}
                        placeholder="e.g. Electrical Engineering, Medicine, Physics"
                        className="w-full px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] focus:ring-2 focus:ring-[#004AAD]"
                      />
                    </div>

                    {isUndergraduate && (
                      <div>
                        <label className="block text-xs font-bold text-[#004AAD] mb-1">
                          Academic Standing / Year <span className="text-[#004AAD]">*</span>
                        </label>
                        <select
                          value={formData.studentAcademicYear || '3rd Year'}
                          onChange={e => setFormData({ ...formData, studentAcademicYear: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] focus:ring-2 focus:ring-[#004AAD]"
                        >
                          {['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year / Intern'].map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* DOCUMENT UPLOAD GRID — Pure White Cards with #004AAD Outlines & Labels */}
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-black uppercase tracking-wider text-[#004AAD]">
                      Mandatory PDF Document Uploads (&lt; 2MB each):
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      
                      {/* CARD 1: Highest Tier Document */}
                      <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between text-[#004AAD]">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-[#004AAD] truncate">
                              {isUndergraduate ? '1. CGPA Grade Report' : `1. Highest Tier (${formData.qualificationTier}) Degree`}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#004AAD] text-white font-bold shrink-0">
                              PDF only &lt; 2MB
                            </span>
                          </div>
                          <p className="text-[10px] text-[#004AAD] mb-2">
                            {isUndergraduate 
                              ? 'Upload official cumulative GPA PDF slip from university portal.' 
                              : 'Upload official PDF degree/diploma of highest academic level.'}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#004AAD]">
                          <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                            <Upload className="w-3 h-3 text-white" />
                            <span>{formData.qualificationDocFile ? 'Change PDF' : 'Choose PDF *'}</span>
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              required={!formData.qualificationDocFile}
                              onChange={e => handleRealtimeFileUpload('qualificationDoc', e.target.files ? e.target.files[0] : null, e.target)}
                              className="sr-only"
                            />
                          </label>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                              {formData.qualificationDocName ? `✓ ${formData.qualificationDocName} (${formData.qualificationDocSize})` : 'Not uploaded'}
                            </span>
                            {formData.qualificationDocFile && (
                              <button
                                type="button"
                                onClick={() => handleDetachUploadedFile('qualificationDoc')}
                                title="Detach uploaded PDF"
                                className="ador-detach-btn px-2 py-0.5 rounded-md bg-white text-[#004AAD] border-[1.5px] border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                              >
                                Detach
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* CARD 2: Temporary Degree Certificate (TEMPO) */}
                      {!isUndergraduate ? (
                        <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between text-[#004AAD]">
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="font-bold text-[#004AAD] truncate">
                                2. Tempo (Temporary Certificate)
                              </span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#004AAD] text-white font-bold shrink-0">
                                PDF only &lt; 2MB
                              </span>
                            </div>
                            <p className="text-[10px] text-[#004AAD] mb-2">
                              Institutional tempo PDF certificate issued upon graduation.
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#004AAD]">
                            <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                              <Upload className="w-3 h-3 text-white" />
                              <span>{formData.tempoDocFile ? 'Change PDF' : 'Choose Tempo PDF *'}</span>
                              <input
                                type="file"
                                accept=".pdf,application/pdf"
                                required={!formData.tempoDocFile}
                                onChange={e => handleRealtimeFileUpload('tempoDoc', e.target.files ? e.target.files[0] : null, e.target)}
                                className="sr-only"
                              />
                            </label>
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                                {formData.tempoDocName ? `✓ ${formData.tempoDocName} (${formData.tempoDocSize})` : 'Not uploaded'}
                              </span>
                              {formData.tempoDocFile && (
                                <button
                                  type="button"
                                  onClick={() => handleDetachUploadedFile('tempoDoc')}
                                  title="Detach uploaded PDF"
                                  className="ador-detach-btn px-2 py-0.5 rounded-md bg-white text-[#004AAD] border-[1.5px] border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                                >
                                  Detach
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl border-2 border-dashed border-[#004AAD] bg-white flex flex-col justify-center text-[#004AAD]">
                          <p className="text-xs font-bold text-[#004AAD]">
                            No Tempo Required for Undergraduates
                          </p>
                          <p className="text-[10px] text-[#004AAD] mt-1">
                            As an active undergraduate student, your CGPA PDF report is used in place of a Tempo certificate.
                          </p>
                        </div>
                      )}

                      {/* CARD 3: Official Academic Transcript */}
                      <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between text-[#004AAD]">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-[#004AAD] truncate">
                              {isUndergraduate ? '2. Student Academic Transcript' : '3. Student Academic Transcript'}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#004AAD] text-white font-bold shrink-0">
                              PDF only &lt; 2MB
                            </span>
                          </div>
                          <p className="text-[10px] text-[#004AAD] mb-2">
                            Official academic transcript PDF / grade record. Mandatory for all.
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#004AAD]">
                          <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                            <Upload className="w-3 h-3 text-white" />
                            <span>{formData.transcriptDocFile ? 'Change PDF' : 'Choose Transcript PDF *'}</span>
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              required={!formData.transcriptDocFile}
                              onChange={e => handleRealtimeFileUpload('transcriptDoc', e.target.files ? e.target.files[0] : null, e.target)}
                              className="sr-only"
                            />
                          </label>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                              {formData.transcriptDocName ? `✓ ${formData.transcriptDocName} (${formData.transcriptDocSize})` : 'Not uploaded'}
                            </span>
                            {formData.transcriptDocFile && (
                              <button
                                type="button"
                                onClick={() => handleDetachUploadedFile('transcriptDoc')}
                                title="Detach uploaded PDF"
                                className="ador-detach-btn px-2 py-0.5 rounded-md bg-white text-[#004AAD] border-[1.5px] border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                              >
                                Detach
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* CARD 4: University Entrance / Pass Certificate */}
                      <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between text-[#004AAD]">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-[#004AAD] truncate">
                              {isUndergraduate ? '3. University Entrance Exam Certificate' : '4. University Entrance Certificate'}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#004AAD] text-white font-bold shrink-0">
                              PDF only &lt; 2MB
                            </span>
                          </div>
                          <p className="text-[10px] text-[#004AAD] mb-2">
                            National university entrance exam score pass certificate PDF.
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#004AAD]">
                          <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                            <Upload className="w-3 h-3 text-white" />
                            <span>{formData.entranceExamDocFile ? 'Change PDF' : 'Choose Pass Cert PDF *'}</span>
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              required={!formData.entranceExamDocFile}
                              onChange={e => handleRealtimeFileUpload('entranceExamDoc', e.target.files ? e.target.files[0] : null, e.target)}
                              className="sr-only"
                            />
                          </label>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                              {formData.entranceExamDocName ? `✓ ${formData.entranceExamDocName} (${formData.entranceExamDocSize})` : 'Not uploaded'}
                            </span>
                            {formData.entranceExamDocFile && (
                              <button
                                type="button"
                                onClick={() => handleDetachUploadedFile('entranceExamDoc')}
                                title="Detach uploaded PDF"
                                className="ador-detach-btn px-2 py-0.5 rounded-md bg-white text-[#004AAD] border-[1.5px] border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                              >
                                Detach
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* CARD 5: CV / Resume */}
                      <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between text-[#004AAD]">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-[#004AAD] truncate">
                              {isUndergraduate ? '4. Curriculum Vitae (CV)' : '5. Curriculum Vitae (CV)'}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-white border border-[#004AAD] text-[#004AAD] font-bold shrink-0">
                              PDF Optional &lt; 2MB
                            </span>
                          </div>
                          <p className="text-[10px] text-[#004AAD] mb-2">
                            Pedagogical background, tutoring experience, and references PDF (optional).
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#004AAD]">
                          <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                            <Upload className="w-3 h-3 text-white" />
                            <span>{formData.cvDocFile ? 'Change PDF' : 'Choose CV PDF (Optional)'}</span>
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              onChange={e => handleRealtimeFileUpload('cvDoc', e.target.files ? e.target.files[0] : null, e.target)}
                              className="sr-only"
                            />
                          </label>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                              {formData.cvDocName ? `✓ ${formData.cvDocName} (${formData.cvDocSize})` : 'Optional'}
                            </span>
                            {formData.cvDocFile && (
                              <button
                                type="button"
                                onClick={() => handleDetachUploadedFile('cvDoc')}
                                title="Detach uploaded PDF"
                                className="ador-detach-btn px-2 py-0.5 rounded-md bg-white text-[#004AAD] border-[1.5px] border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                              >
                                Detach
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* CARD 6: National ID / Kebele ID (Front & Back) */}
                      <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between sm:col-span-2 text-[#004AAD] space-y-2.5">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-[#004AAD]">
                              {isUndergraduate ? credTr.nationalIdCardTitleUndergrad : credTr.nationalIdCardTitleGraduate}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#004AAD] text-white font-bold shrink-0">
                              {credTr.pdfOrImageLimit}
                            </span>
                          </div>
                          <div className="p-2 rounded-lg bg-[#004AAD] text-white text-[11px] font-extrabold mb-1.5 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-white" />
                            <span>{credTr.nationalIdHint}</span>
                          </div>
                          <p className="text-[10px] text-[#004AAD]">
                            {credTr.nationalIdSubHint}
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5 border-t border-[#004AAD]">
                          <div className="p-2 rounded-lg border border-[#004AAD] bg-white space-y-1.5">
                            <span className="text-[10px] font-black uppercase text-[#004AAD] block">
                              {credTr.frontPageRequiredLabel}
                            </span>
                            <div className="flex items-center justify-between gap-2">
                              <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                                <Upload className="w-3 h-3 text-white" />
                                <span>{formData.nationalIdFile ? credTr.changeFrontBtn : credTr.uploadFrontBtn}</span>
                                <input
                                  type="file"
                                  accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                                  required={!formData.nationalIdFile}
                                  onChange={e => handleRealtimeFileUpload('nationalId', e.target.files ? e.target.files[0] : null, e.target)}
                                  className="sr-only"
                                />
                              </label>
                              <div className="flex items-center gap-1.5 min-w-0">
                                {formData.nationalIdFile && /^data:image\/|^blob:|\.(png|jpe?g|webp|gif)(\?|$)/i.test(formData.nationalIdFile) && (
                                  <img
                                    src={formData.nationalIdFile}
                                    alt={credTr.frontPageLabel}
                                    className="w-7 h-7 object-cover rounded border border-[#004AAD] shrink-0"
                                  />
                                )}
                                <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                                  {formData.nationalIdName ? `✓ ${formData.nationalIdName} (${formData.nationalIdSize})` : credTr.notUploadedStatus}
                                </span>
                                {formData.nationalIdFile && (
                                  <button
                                    type="button"
                                    onClick={() => handleDetachUploadedFile('nationalId')}
                                    className="ador-detach-btn px-1.5 py-0.5 rounded-md bg-white text-[#004AAD] border border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                                  >
                                    {credTr.detachBtn}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="p-2 rounded-lg border border-[#004AAD] bg-white space-y-1.5">
                            <span className="text-[10px] font-black uppercase text-[#004AAD] block">
                              {credTr.backPageRecommendedLabel}
                            </span>
                            <div className="flex items-center justify-between gap-2">
                              <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                                <Upload className="w-3 h-3 text-white" />
                                <span>{formData.nationalIdBackFile ? credTr.changeBackBtn : credTr.uploadBackBtn}</span>
                                <input
                                  type="file"
                                  accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                                  onChange={e => handleRealtimeFileUpload('nationalIdBack', e.target.files ? e.target.files[0] : null, e.target)}
                                  className="sr-only"
                                />
                              </label>
                              <div className="flex items-center gap-1.5 min-w-0">
                                {formData.nationalIdBackFile && /^data:image\/|^blob:|\.(png|jpe?g|webp|gif)(\?|$)/i.test(formData.nationalIdBackFile) && (
                                  <img
                                    src={formData.nationalIdBackFile}
                                    alt={credTr.backPageLabel}
                                    className="w-7 h-7 object-cover rounded border border-[#004AAD] shrink-0"
                                  />
                                )}
                                <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                                  {formData.nationalIdBackName ? `✓ ${formData.nationalIdBackName} (${formData.nationalIdBackSize})` : credTr.notUploadedStatus}
                                </span>
                                {formData.nationalIdBackFile && (
                                  <button
                                    type="button"
                                    onClick={() => handleDetachUploadedFile('nationalIdBack')}
                                    className="ador-detach-btn px-1.5 py-0.5 rounded-md bg-white text-[#004AAD] border border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                                  >
                                    {credTr.detachBtn}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* CARD 7: University Student ID (Front & Back) */}
                      {isUndergraduate && (
                        <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between sm:col-span-2 text-[#004AAD] space-y-2.5">
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="font-bold text-[#004AAD]">
                                {credTr.studentIdCardTitle}
                              </span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#004AAD] text-white font-bold shrink-0">
                                {credTr.pdfOrImageLimit}
                              </span>
                            </div>
                            <div className="p-2 rounded-lg bg-[#004AAD] text-white text-[11px] font-extrabold mb-1.5 flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-white" />
                              <span>{credTr.studentIdHint}</span>
                            </div>
                            <p className="text-[10px] text-[#004AAD]">
                              {credTr.studentIdSubHint}
                            </p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5 border-t border-[#004AAD]">
                            <div className="p-2 rounded-lg border border-[#004AAD] bg-white space-y-1.5">
                              <span className="text-[10px] font-black uppercase text-[#004AAD] block">
                                {credTr.frontPageRequiredLabel}
                              </span>
                              <div className="flex items-center justify-between gap-2">
                                <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                                  <Upload className="w-3 h-3 text-white" />
                                  <span>{formData.studentIdFile ? credTr.changeFrontBtn : credTr.uploadFrontBtn}</span>
                                  <input
                                    type="file"
                                    accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                                    required={!formData.studentIdFile}
                                    onChange={e => handleRealtimeFileUpload('studentId', e.target.files ? e.target.files[0] : null, e.target)}
                                    className="sr-only"
                                  />
                                </label>
                                <div className="flex items-center gap-1.5 min-w-0">
                                  {formData.studentIdFile && /^data:image\/|^blob:|\.(png|jpe?g|webp|gif)(\?|$)/i.test(formData.studentIdFile) && (
                                    <img
                                      src={formData.studentIdFile}
                                      alt={credTr.frontPageLabel}
                                      className="w-7 h-7 object-cover rounded border border-[#004AAD] shrink-0"
                                    />
                                  )}
                                  <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                                    {formData.studentIdName ? `✓ ${formData.studentIdName} (${formData.studentIdSize})` : credTr.notUploadedStatus}
                                  </span>
                                  {formData.studentIdFile && (
                                    <button
                                      type="button"
                                      onClick={() => handleDetachUploadedFile('studentId')}
                                      className="ador-detach-btn px-1.5 py-0.5 rounded-md bg-white text-[#004AAD] border border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                                    >
                                      {credTr.detachBtn}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="p-2 rounded-lg border border-[#004AAD] bg-white space-y-1.5">
                              <span className="text-[10px] font-black uppercase text-[#004AAD] block">
                                {credTr.backPageRecommendedLabel}
                              </span>
                              <div className="flex items-center justify-between gap-2">
                                <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                                  <Upload className="w-3 h-3 text-white" />
                                  <span>{formData.studentIdBackFile ? credTr.changeBackBtn : credTr.uploadBackBtn}</span>
                                  <input
                                    type="file"
                                    accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                                    onChange={e => handleRealtimeFileUpload('studentIdBack', e.target.files ? e.target.files[0] : null, e.target)}
                                    className="sr-only"
                                  />
                                </label>
                                <div className="flex items-center gap-1.5 min-w-0">
                                  {formData.studentIdBackFile && /^data:image\/|^blob:|\.(png|jpe?g|webp|gif)(\?|$)/i.test(formData.studentIdBackFile) && (
                                    <img
                                      src={formData.studentIdBackFile}
                                      alt={credTr.backPageLabel}
                                      className="w-7 h-7 object-cover rounded border border-[#004AAD] shrink-0"
                                    />
                                  )}
                                  <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                                    {formData.studentIdBackName ? `✓ ${formData.studentIdBackName} (${formData.studentIdBackSize})` : credTr.notUploadedStatus}
                                  </span>
                                  {formData.studentIdBackFile && (
                                    <button
                                      type="button"
                                      onClick={() => handleDetachUploadedFile('studentIdBack')}
                                      className="ador-detach-btn px-1.5 py-0.5 rounded-md bg-white text-[#004AAD] border border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                                    >
                                      {credTr.detachBtn}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* CARD 8: Language Proficiency Certificate (Optional Supporting Document) */}
                      <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between sm:col-span-2 text-[#004AAD] space-y-2">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-[#004AAD]">
                            {credTr.languageProfCardTitle}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white border border-[#004AAD] text-[#004AAD] font-bold shrink-0">
                            {credTr.pdfOrImageLimit}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#004AAD]">
                          {credTr.languageProfDesc}
                        </p>
                        <input
                          type="text"
                          value={formData.languageProficiencyNote || ''}
                          onChange={(e) => setFormData({ ...formData, languageProficiencyNote: e.target.value })}
                          placeholder={credTr.languageProfNotePlaceholder}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#004AAD]">
                          <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs shrink-0">
                            <Upload className="w-3 h-3 text-white" />
                            <span>{formData.languageProficiencyFile ? credTr.languageProfChangeBtn : credTr.languageProfUploadBtn}</span>
                            <input
                              type="file"
                              accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                              onChange={e => handleRealtimeFileUpload('languageProficiency', e.target.files ? e.target.files[0] : null, e.target)}
                              className="sr-only"
                            />
                          </label>
                          <div className="flex items-center gap-1.5 min-w-0">
                            {formData.languageProficiencyFile && /^data:image\/|^blob:|\.(png|jpe?g|webp|gif)(\?|$)/i.test(formData.languageProficiencyFile) && (
                              <img
                                src={formData.languageProficiencyFile}
                                alt={credTr.languageProfCardTitle}
                                className="w-8 h-8 object-cover rounded border border-[#004AAD] shrink-0"
                              />
                            )}
                            <span className="text-[10px] font-mono font-bold text-[#004AAD] truncate">
                              {formData.languageProficiencyName ? `✓ ${formData.languageProficiencyName} (${formData.languageProficiencySize})` : credTr.optionalStatus}
                            </span>
                            {formData.languageProficiencyFile && (
                              <button
                                type="button"
                                onClick={() => handleDetachUploadedFile('languageProficiency')}
                                className="ador-detach-btn px-2 py-0.5 rounded-md bg-white text-[#004AAD] border border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                              >
                                {credTr.detachBtn}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* CARD 9: Additional Certificates (Achievements, Recognition, etc.) */}
                      <div className="p-3 rounded-xl border-2 border-[#004AAD] bg-white flex flex-col justify-between sm:col-span-2 text-[#004AAD] space-y-2.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-[#004AAD]">
                            {credTr.additionalCertsCardTitle}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white border border-[#004AAD] text-[#004AAD] font-bold shrink-0">
                            {credTr.multipleOptionalBadge}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#004AAD]">
                          {credTr.additionalCertsDesc}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={newAchievementTitle}
                            onChange={(e) => setNewAchievementTitle(e.target.value)}
                            placeholder={credTr.additionalCertsTitlePlaceholder}
                            className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:outline-none focus:ring-2 focus:ring-[#004AAD]"
                          />
                          <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-[11px] flex items-center justify-center gap-1 shadow-2xs shrink-0">
                            <Upload className="w-3 h-3 text-white" />
                            <span>{credTr.additionalCertsAddBtn}</span>
                            <input
                              type="file"
                              multiple
                              accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                              onChange={(e) => handleAddAdditionalCertificates(e.target.files, e.target)}
                              className="sr-only"
                            />
                          </label>
                        </div>
                        {(formData.additionalCertificates || []).length > 0 && (
                          <div className="space-y-1.5 pt-1 border-t border-[#004AAD]">
                            {(formData.additionalCertificates || []).map((cert) => (
                              <div
                                key={cert.id}
                                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#004AAD] text-[#004AAD]"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {cert.mimeType?.startsWith('image/') && cert.url ? (
                                    <img
                                      src={cert.url}
                                      alt={cert.title}
                                      className="w-7 h-7 object-cover rounded border border-[#004AAD] shrink-0"
                                    />
                                  ) : (
                                    <FileText className="w-4 h-4 text-[#004AAD] shrink-0" />
                                  )}
                                  <div className="min-w-0">
                                    <span className="text-[11px] font-black block truncate">{cert.title}</span>
                                    {cert.fileName && (
                                      <span className="text-[10px] font-mono block truncate opacity-80">{cert.fileName}</span>
                                    )}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveAdditionalCertificate(cert.id)}
                                  className="px-2 py-0.5 rounded-md bg-white text-[#004AAD] border border-[#004AAD] hover:bg-[#004AAD] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                                >
                                  {credTr.removeBtn}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Teaching Preferences & Adaptive Preferred Tutoring Areas — Pure White Panels & #004AAD Checkmarks */}
              {currentStep === 3 && (
                <div className="space-y-3.5">
                  <div className="border-b-2 border-[#004AAD] pb-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#004AAD] flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#004AAD]" />
                      <span>{i18nTutor.step3Header}</span>
                    </h4>
                    <p className="text-[11px] text-[#004AAD]">
                      Locations adapt automatically to your selected city and sub-city.
                    </p>
                  </div>

                  {/* Teaching Preferences */}
                  <div>
                    <label className="block text-xs font-bold text-[#004AAD] mb-1.5">
                      Target Grade Levels to Tutor <span className="text-[#004AAD]">*</span>
                    </label>
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {[
                        'Kindergarten (Early Years)',
                        'Grade 1-Grade 4',
                        'Grade 5-Grade 8',
                        'Grade 9-Grade 10',
                        'Grade 11-Grade 12',
                        'Exam Preparation',
                        'University / College'
                      ].map(pref => (
                        <button
                          type="button"
                          key={pref}
                          onClick={() => toggleArrayItem('tutorTeachingPreferences', pref)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                            formData.tutorTeachingPreferences?.includes(pref)
                              ? 'bg-[#004AAD] text-white border-white shadow-2xs'
                              : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white'
                          }`}
                        >
                          {pref}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 1. National Curriculum Experience — Pure White Panel */}
                  <div className="p-4 rounded-xl bg-white border-2 border-[#004AAD] space-y-3 text-[#004AAD]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <label className="block text-xs font-bold text-[#004AAD]">
                          {i18nTutor.nationalCurrTitle} <span className="text-[#004AAD]">*</span>
                        </label>
                        <p className="text-[11px] text-[#004AAD]">
                          Ministry exams, regional curricula, and national high school textbooks.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {['Yes', 'No'].map(choice => (
                          <button
                            type="button"
                            key={choice}
                            onClick={() => setFormData(prev => ({ ...prev, expNationalCurriculum: choice as 'Yes' | 'No' }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all cursor-pointer ${
                              formData.expNationalCurriculum === choice
                                ? 'bg-[#004AAD] text-white border-white shadow-2xs'
                                : 'bg-white border-[#004AAD] text-[#004AAD] hover:bg-[#004AAD] hover:text-white'
                            }`}
                          >
                            {choice}
                          </button>
                        ))}
                      </div>
                    </div>

                    {formData.expNationalCurriculum === 'Yes' && (
                      <div className="pt-2.5 border-t border-[#004AAD]">
                        <label className="block text-xs font-bold text-[#004AAD] mb-1.5">
                          Years of Experience in National Curriculum <span className="text-[#004AAD]">*</span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {['Less than 1 Year', '1-3 Years', '3-5 Years', '5+ Years'].map(exp => (
                            <button
                              type="button"
                              key={exp}
                              onClick={() => setFormData(prev => ({ ...prev, yearsOfExperience: exp }))}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold text-center border-2 transition-all cursor-pointer ${
                                formData.yearsOfExperience === exp
                                  ? 'bg-[#004AAD] text-white border-white shadow-2xs'
                                  : 'bg-white border-[#004AAD] text-[#004AAD] hover:bg-[#004AAD] hover:text-white'
                              }`}
                            >
                              {exp}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. International Curriculum Experience — Pure White Panel with #004AAD Active State */}
                  <div className="p-4 rounded-xl bg-white border-2 border-[#004AAD] space-y-3 text-[#004AAD]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Globe className="w-4 h-4 text-[#004AAD] shrink-0" />
                          <label className="block text-xs font-bold text-[#004AAD]">
                            {i18nTutor.intlCurrTitle} <span className="text-[#004AAD]">*</span>
                          </label>
                        </div>
                        <p className="text-[11px] text-[#004AAD] mt-0.5">
                          Cambridge IGCSE / A-Levels, IB Diploma, or American High School Diploma.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {['Yes', 'No'].map(choice => (
                          <button
                            type="button"
                            key={choice}
                            onClick={() => setFormData(prev => ({ ...prev, expInternationalCurriculum: choice as 'Yes' | 'No' }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all cursor-pointer ${
                              formData.expInternationalCurriculum === choice
                                ? 'bg-[#004AAD] text-white border-white shadow-2xs'
                                : 'bg-white border-[#004AAD] text-[#004AAD] hover:bg-[#004AAD] hover:text-white'
                            }`}
                          >
                            {choice}
                          </button>
                        ))}
                      </div>
                    </div>

                    {formData.expInternationalCurriculum === 'Yes' && (
                      <div className="pt-3 border-t border-[#004AAD] space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-[#004AAD] mb-1">
                            International Curriculum Experience (19 Accredited Global Systems) <span className="text-[#004AAD]">*</span>
                          </label>
                          <p className="text-[11px] text-[#004AAD] mb-2">
                            Select an international curriculum framework below and click its sub-programs to add to your profile:
                          </p>
                          <select
                            value={selectedIntlCategoryId}
                            onChange={e => setSelectedIntlCategoryId(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-bold focus:outline-none focus:ring-2 focus:ring-[#004AAD] mb-2"
                          >
                            {INTERNATIONAL_CURRICULUM_TAXONOMY.map((cat, idx) => (
                              <option key={cat.id} value={cat.id}>
                                {idx + 1}. {cat.category}
                              </option>
                            ))}
                          </select>

                          {(() => {
                            const currentCat = INTERNATIONAL_CURRICULUM_TAXONOMY.find(c => c.id === selectedIntlCategoryId) || INTERNATIONAL_CURRICULUM_TAXONOMY[0];
                            return (
                              <div className="space-y-1.5 mb-2.5">
                                <span className="block text-[10px] font-black text-[#004AAD] uppercase tracking-wider">
                                  Sub-Programs for {currentCat.category}:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {currentCat.programs.map(subProg => {
                                    const fullLabel = `${currentCat.category}: ${subProg}`;
                                    const isSelected = formData.internationalCurriculums?.includes(fullLabel) || formData.internationalCurriculums?.includes(subProg);
                                    return (
                                      <button
                                        key={subProg}
                                        type="button"
                                        onClick={() => toggleArrayItem('internationalCurriculums', fullLabel)}
                                        className={`px-2.5 py-1.5 rounded-lg border-2 text-[11px] font-bold transition-all cursor-pointer text-left active:opacity-75 ${
                                          isSelected
                                            ? 'bg-[#004AAD] text-white border-white shadow-2xs'
                                            : 'bg-white border-[#004AAD] text-[#004AAD] hover:bg-[#004AAD] hover:text-white'
                                        }`}
                                      >
                                        + {subProg}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-2 border-t border-[#004AAD]">
                            {[
                              'Cambridge Curriculum',
                              'International Baccalaureate (IB)',
                              'American Curriculum',
                              'Indian Curriculum',
                              'Other'
                            ].map(curr => {
                              const isSelected = formData.internationalCurriculums?.includes(curr);
                              return (
                                <button
                                  type="button"
                                  key={curr}
                                  onClick={() => toggleArrayItem('internationalCurriculums', curr)}
                                  className={`p-2 rounded-xl border-2 text-left font-bold flex items-center justify-between transition-all cursor-pointer active:opacity-75 ${
                                    isSelected
                                      ? 'bg-[#004AAD] text-white border-white shadow-2xs'
                                      : 'bg-white border-[#004AAD] text-[#004AAD] hover:bg-[#004AAD] hover:text-white'
                                  }`}
                                >
                                  <span>{curr}</span>
                                  {isSelected && <span className="font-black">✓</span>}
                                </button>
                              );
                            })}
                          </div>

                          {formData.internationalCurriculums && formData.internationalCurriculums.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {formData.internationalCurriculums.map(sel => (
                                <span
                                  key={sel}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#004AAD] text-white text-[10px] font-bold"
                                >
                                  <span>{sel}</span>
                                  <button
                                    type="button"
                                    onClick={() => toggleArrayItem('internationalCurriculums', sel)}
                                    className="hover:opacity-75 cursor-pointer font-black"
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}

                          {formData.internationalCurriculums?.includes('Other') && (
                            <div className="mt-3 p-3 rounded-xl bg-white border-2 border-[#004AAD] space-y-1.5 text-[#004AAD]">
                              <label className="block text-xs font-bold text-[#004AAD]">
                                Specify Other Curriculum <span className="text-[#004AAD]">*</span>
                              </label>
                              <input
                                type="text"
                                value={formData.customInternationalCurriculum || ''}
                                onChange={e => setFormData(prev => ({ ...prev, customInternationalCurriculum: e.target.value }))}
                                placeholder="e.g. International Baccalaureate (IB), French Baccalauréat, Canadian Ontario..."
                                className="w-full px-3 py-2 text-xs rounded-lg border-2 border-[#004AAD] bg-white text-[#004AAD] focus:outline-none focus:ring-2 focus:ring-[#004AAD] font-medium"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Delivery Mode */}
                  <div>
                    <label className="block text-xs font-bold text-[#004AAD] mb-1">
                      Delivery Mode <span className="text-[#004AAD]">*</span>
                    </label>
                    <div className="flex items-center gap-2 pt-1">
                      {['In Person/On site', 'Online Only', 'Both'].map(site => (
                        <button
                          type="button"
                          key={site}
                          onClick={() => toggleArrayItem('jobSitePreference', site)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 cursor-pointer transition-colors ${
                            formData.jobSitePreference?.includes(site)
                              ? 'bg-[#004AAD] text-white border-white'
                              : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white'
                          }`}
                        >
                          {site}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ADAPTIVE PREFERRED TUTORING AREAS — Pure White Card */}
                  <div className="p-3.5 rounded-xl bg-white border-2 border-[#004AAD] space-y-2 text-[#004AAD]">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-[#004AAD]">
                        Preferred Tutoring Neighborhoods (Adapted to {effectiveCity} - {effectiveSubcity || 'All Subcities'}) <span className="text-[#004AAD]">*</span>
                      </label>
                      <span className="text-[10px] text-[#004AAD] font-black">
                        Selected: {formData.preferredLocations?.length || 0} (min 2)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
                      {availableTutoringAreas.map(loc => {
                        const isSelected = formData.preferredLocations?.includes(loc);
                        return (
                          <label
                            key={loc}
                            className={`flex items-center gap-1.5 p-2 rounded-lg border-2 cursor-pointer transition-colors ${
                              isSelected
                                ? 'border-white bg-[#004AAD] text-white font-bold'
                                : 'border-[#004AAD] bg-white text-[#004AAD] hover:bg-[#004AAD] hover:text-white'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected || false}
                              onChange={() => toggleArrayItem('preferredLocations', loc)}
                              className="rounded accent-[#004AAD]"
                            />
                            <span className="truncate">{loc}</span>
                          </label>
                        );
                      })}
                    </div>

                    {formData.preferredLocations?.includes('Other') && (
                      <div className="pt-2 border-t border-[#004AAD]">
                        <label className="block text-[11px] font-bold text-[#004AAD] mb-1">
                          Specify Other Tutoring Area(s) <span className="text-[#004AAD]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.customPreferredArea || ''}
                          onChange={e => setFormData({ ...formData, customPreferredArea: e.target.value })}
                          placeholder="e.g. Gerji, Meganagna, Jackros, Lebu"
                          className="w-full px-3 py-1.5 text-xs rounded-lg border-2 border-[#004AAD] bg-white text-[#004AAD]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 4: Cover Letter with 700 Words limit & Telegram Protocol — Pure White Cards */}
              {currentStep === 4 && (
                <div className="space-y-3.5">
                  <div className="border-b-2 border-[#004AAD] pb-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#004AAD] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#004AAD]" />
                      <span>{i18nTutor.step4Header}</span>
                    </h4>
                    <p className="text-[11px] text-[#004AAD]">
                      Submit your professional statement with strict 700 words limit.
                    </p>
                  </div>

                  {/* COVER LETTER FIELD WITH STRICT 700 WORDS LIMIT */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-[#004AAD]">
                        Description / Cover Letter &amp; Statement of Motivation (Max 700 Words) <span className="text-[#004AAD]">*</span>
                      </label>
                      <span className="text-[11px] font-mono font-bold text-[#004AAD]">
                        {getWordCount(formData.coverLetterText || '')} / 700 words
                      </span>
                    </div>
                    <textarea
                      rows={6}
                      name="description"
                      required
                      value={formData.coverLetterText || ''}
                      onChange={e => setFormData({ ...formData, coverLetterText: e.target.value })}
                      placeholder="Describe your pedagogical philosophy, passion for education, communication style with parents, and motivation to join the accredited educator roster at Ador Tutorial Center (up to 700 words)..."
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] focus:outline-none focus:ring-2 focus:ring-[#004AAD] leading-relaxed"
                    />
                    <div className="flex justify-between items-center text-[10px] text-[#004AAD] font-bold mt-1">
                      <span>Remaining words allowed: {Math.max(0, 700 - getWordCount(formData.coverLetterText || ''))}</span>
                      {getWordCount(formData.coverLetterText || '') > 700 && (
                        <span className="text-[#004AAD] font-black underline">Word limit exceeded!</span>
                      )}
                    </div>
                  </div>

                  {/* Summary of verified uploads — Pure White Box */}
                  <div className="p-3.5 rounded-xl bg-white border-2 border-[#004AAD] text-xs space-y-1.5 text-[#004AAD] min-w-0 max-w-full overflow-hidden">
                    <p className="font-black text-[#004AAD]">Verified Upload Documents:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-[#004AAD] font-medium min-w-0 max-w-full overflow-hidden">
                      <p className="flex items-center gap-1 min-w-0 max-w-full overflow-hidden">
                        <span className="shrink-0">✓ Tier Doc:</span>
                        <span className="text-[#004AAD] font-mono font-bold truncate min-w-0 flex-1" title={formData.qualificationDocName || 'Attached'}>{formData.qualificationDocName || 'Attached'}</span>
                      </p>
                      {!isUndergraduate && (
                        <p className="flex items-center gap-1 min-w-0 max-w-full overflow-hidden">
                          <span className="shrink-0">✓ Tempo:</span>
                          <span className="text-[#004AAD] font-mono font-bold truncate min-w-0 flex-1" title={formData.tempoDocName || 'Attached'}>{formData.tempoDocName || 'Attached'}</span>
                        </p>
                      )}
                      <p className="flex items-center gap-1 min-w-0 max-w-full overflow-hidden">
                        <span className="shrink-0">✓ Transcript:</span>
                        <span className="text-[#004AAD] font-mono font-bold truncate min-w-0 flex-1" title={formData.transcriptDocName || 'Attached'}>{formData.transcriptDocName || 'Attached'}</span>
                      </p>
                      <p className="flex items-center gap-1 min-w-0 max-w-full overflow-hidden">
                        <span className="shrink-0">✓ Pass Cert:</span>
                        <span className="text-[#004AAD] font-mono font-bold truncate min-w-0 flex-1" title={formData.entranceExamDocName || 'Attached'}>{formData.entranceExamDocName || 'Attached'}</span>
                      </p>
                      <p className="flex items-center gap-1 min-w-0 max-w-full overflow-hidden">
                        <span className="shrink-0">✓ CV:</span>
                        <span className="text-[#004AAD] font-mono font-bold truncate min-w-0 flex-1" title={formData.cvDocName || 'Attached'}>{formData.cvDocName || 'Attached'}</span>
                      </p>
                      <p className="flex items-center gap-1 min-w-0 max-w-full overflow-hidden">
                        <span className="shrink-0">✓ Govt ID:</span>
                        <span className="text-[#004AAD] font-mono font-bold truncate min-w-0 flex-1" title={formData.nationalIdName || 'Attached'}>{formData.nationalIdName || 'Attached'}</span>
                      </p>
                    </div>
                  </div>

                  {/* Post-Submission Protocol & Administrative Approval Required — Pure White Card with #004AAD Border & Blue Checkmark */}
                  <div className="p-3.5 rounded-xl bg-white border-2 border-[#004AAD] text-xs text-[#004AAD] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#004AAD] pb-1.5">
                      <p className="font-black flex items-center gap-1.5 text-[#004AAD]">
                        <ShieldCheck className="w-4 h-4 text-[#004AAD] shrink-0" />
                        <span>{i18nTutor.postSubmissionTitle}</span>
                      </p>
                      <span className="px-2 py-0.5 rounded bg-[#004AAD] text-white text-[10px] font-bold">
                        {i18nTutor.adminApprovalRequired}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#004AAD] font-medium">
                      {i18nTutor.postSubmissionBody} (<strong>@adortutors</strong>: <a href={buildTelegramCoordinatorUrl({ role: 'tutor', fullName: formData.fullName || '' })} target="_blank" rel="noopener noreferrer" className="underline font-mono text-[#004AAD]">https://t.me/adortutors</a>)
                    </p>
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                      <label className="flex items-center gap-2 cursor-pointer font-bold text-[#004AAD]">
                        <input
                          type="checkbox"
                          required
                          checked={formData.agreedTerms || false}
                          onChange={e => setFormData({ ...formData, agreedTerms: e.target.checked })}
                          className="rounded accent-[#004AAD] w-4 h-4"
                        />
                        <span>I confirm all credentials are genuine and agree to terms &amp; conditions.</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Single Source of Truth Step Navigation Controls at Natural Bottom of Active Step */}
              {errorMsg && (
                <div className="mt-4 p-3 rounded-xl bg-white border-2 border-[#004AAD] text-[#004AAD] font-bold text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#004AAD]" />
                  <span>{errorMsg}</span>
                </div>
              )}
              <div className="mt-4 pt-4 border-t-2 border-[#004AAD] flex items-center justify-between gap-3 text-[#004AAD]">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="min-h-[44px] px-4 py-2.5 text-xs font-bold text-[#004AAD] bg-white border-2 border-[#004AAD] hover:bg-[#004AAD] hover:text-white rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:opacity-75"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                    <span>{reg.backBtn}</span>
                  </button>
                )}

                {currentStep < totalSteps ? (
                  <button
                    key="tutor-btn-next-step"
                    type="button"
                    onClick={(e) => handleNext(e)}
                    className={`${currentStep === 1 ? 'w-full sm:w-auto sm:ml-auto' : 'ml-auto'} min-h-[44px] px-6 py-2.5 rounded-xl bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer active:opacity-75`}
                  >
                    <span>
                      {language === 'en'
                        ? `Continue to Step ${currentStep + 1}`
                        : `${reg.nextStepBtn} (${currentStep + 1}/${totalSteps})`}
                    </span>
                  </button>
                ) : (
                  <button
                    key="tutor-btn-submit-step4"
                    type="button"
                    onClick={(e) => handleSubmit(e)}
                    disabled={isSubmitting}
                    className="ml-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-[#004AAD] hover:bg-[#003380] text-white font-bold text-xs transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer active:opacity-75"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{reg.submittingText}</span>
                      </>
                    ) : (
                      <>
                        <span>{reg.submitRegistrationBtn}</span>
                        <Send className="w-3.5 h-3.5 text-white shrink-0" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          )}
          <div className="sm:hidden mt-3 pt-2 border-t border-[#004AAD]/15 flex justify-center">
            <button
              type="button"
              onClick={handleCopyTutorRegInvite}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#004AAD] hover:bg-[#004AAD]/5 text-[11px] font-bold transition-colors cursor-pointer border border-[#004AAD]/30"
            >
              {copiedInvite ? (
                <Check className="w-3.5 h-3.5 text-[#004AAD] shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#004AAD] shrink-0" />
              )}
              <span>{copiedInvite ? gw.copiedLabel : gw.copyRegistrationLinkLabel}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

