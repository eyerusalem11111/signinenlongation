import { formatReadableTimestamp } from './parentExportNormalizer';
import type { JobApplication, SignedContractRecord, TutorAdditionalCertificate } from '../types';

const NOT_SPECIFIED = 'Not specified';

const sanitizeFileSlug = (raw: string): string => {
  const cleaned = String(raw || '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 48);
  return cleaned || 'Tutor';
};

export const escapeHtml = (val: string): string =>
  String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const hasNonWinAnsi = (text: string): boolean => /[^\x00-\xFF]/.test(text);

const rasterizeUnicodeLineToPng = async (
  text: string,
  fontSizePt: number,
  bold: boolean,
  invertedWhite: boolean
): Promise<{ bytes: Uint8Array; widthPt: number; heightPt: number } | null> => {
  if (typeof document === 'undefined') return null;
  try {
    const scale = 2.5;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const fontFamily = '"Noto Sans Ethiopic", "Segoe UI", Arial, sans-serif';
    ctx.font = `${bold ? '700' : '500'} ${fontSizePt * scale}px ${fontFamily}`;
    const measured = Math.ceil(ctx.measureText(text).width) + 8;
    const heightPx = Math.ceil(fontSizePt * scale * 1.45);
    canvas.width = Math.max(20, measured);
    canvas.height = Math.max(18, heightPx);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${bold ? '700' : '500'} ${fontSizePt * scale}px ${fontFamily}`;
    ctx.fillStyle = invertedWhite ? '#FFFFFF' : '#004AAD';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 2, canvas.height / 2);
    const dataUrl = canvas.toDataURL('image/png');
    const b64 = dataUrl.split(',')[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return {
      bytes,
      widthPt: canvas.width / scale,
      heightPt: canvas.height / scale,
    };
  } catch {
    return null;
  }
};

export interface TutorExportInput {
  tutor: any;
  reg?: any;
  signedContracts?: SignedContractRecord[];
  applications?: JobApplication[];
  addendums?: Array<{ id: string; title: string; url: string; uploadedAt?: string }>;
}

export interface NormalizedTutorExportRecord {
  id: string;
  fullName: string;
  gender: string;
  religion: string;
  email: string;
  phoneNumber: string;
  secondaryPhone: string;
  telegramUsername: string;
  cityAndLocation: string;
  specificArea: string;
  landmark: string;
  registrationTimestamp: string;
  profileStatusLabel: string;
  isProfileApproved: boolean;
  membershipStatusLabel: string;
  isMembershipVerified: boolean;
  membershipReference: string;
  membershipMethod: string;
  qualificationTier: string;
  fieldOfStudy: string;
  academicStanding: string;
  teachingGrades: string;
  subjectsAndSpecialties: string;
  jobSitePreference: string;
  preferredLocations: string;
  nationalCurriculumExp: string;
  internationalCurriculumExp: string;
  leadershipExperience: string;
  paymentModelLabel: string;
  contractStatusLabel: string;
  contractSignedDate: string;
  payoutDetails: string;
  languageProficiencyNote: string;
  coverLetterSummary: string;
  documentSummaryItems: Array<{ label: string; status: string; detail: string }>;
  additionalCertificates: TutorAdditionalCertificate[];
}

const cleanStr = (...vals: any[]): string => {
  for (const v of vals) {
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return '';
};

const joinCleanList = (raw: any): string => {
  if (Array.isArray(raw)) {
    const items = raw.map((x) => String(x || '').trim()).filter(Boolean);
    return items.length > 0 ? items.join(', ') : NOT_SPECIFIED;
  }
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  return NOT_SPECIFIED;
};

const resolveDocPresence = (
  tutor: any,
  reg: any,
  field: string,
  metaKey?: string
): { uploaded: boolean; fileName: string } => {
  const key = metaKey || field;
  const directUrl = cleanStr(tutor?.[field], reg?.[field]);
  const meta = tutor?.documentMeta?.[key] || reg?.documentMeta?.[key];
  const docsArr: any[] = [
    ...(Array.isArray(tutor?.documents) ? tutor.documents : []),
    ...(Array.isArray(reg?.documents) ? reg.documents : []),
  ];
  const docMatch = docsArr.find((d) => {
    const k = String(d?.field || d?.key || d?.category || '').trim().toLowerCase();
    return k === field.toLowerCase() || k === key.toLowerCase();
  });
  const url = directUrl || cleanStr(meta?.url, docMatch?.url, docMatch?.dataUrl);
  const uploaded = Boolean(url && !url.startsWith('blob:') && !url.startsWith('data:image/svg+xml'));
  const fileName = cleanStr(meta?.originalName, meta?.name, docMatch?.name);
  return { uploaded, fileName: uploaded ? fileName || 'Attached file' : 'Not uploaded' };
};

export function normalizeTutorExportRecord(input: TutorExportInput): NormalizedTutorExportRecord {
  const t = input.tutor || {};
  const r = input.reg || {};
  const contracts = Array.isArray(input.signedContracts)
    ? input.signedContracts.filter(
        (c) =>
          c &&
          (c.choiceKey === '60_percent_first_month' || c.choiceKey === '23_percent_monthly') &&
          Boolean(c.signatureDataUrl || c.signedDate || c.signedTimestamp || c.contractPdfUrl)
      )
    : [];
  const apps = Array.isArray(input.applications) ? input.applications : [];
  const validContractApp = apps.find(
    (a) =>
      a?.signedAgreement &&
      (a.signedAgreement.choiceKey === '60_percent_first_month' ||
        a.signedAgreement.choiceKey === '23_percent_monthly') &&
      Boolean(
        a.signedAgreement.signatureDataUrl ||
          a.signedAgreement.signedDate ||
          a.signedAgreement.signedTimestamp ||
          a.signedAgreement.contractPdfUrl
      )
  );
  const latestContract = contracts[0] || validContractApp?.signedAgreement || null;
  const validFeeApp =
    apps.find(
      (a) =>
        a &&
        (a.serviceFeeChoice === '60_percent_first_month' ||
          a.serviceFeeChoice === '23_percent_monthly') &&
        ((a.serviceFeeStatus !== undefined && a.serviceFeeStatus !== 'unpaid') ||
          Boolean(a.serviceFeeReceiptUrl) ||
          Boolean(a.serviceFeeReference) ||
          Boolean(a.signedAgreement))
    ) || null;
  const latestApp = validFeeApp || apps[0] || null;

  const isFeeVerified =
    t.membership500Status === 'VERIFIED' ||
    t.membershipStatus === 'verified' ||
    r.membership500Status === 'VERIFIED' ||
    r.membershipStatus === 'verified';
  const isReceiptSubmitted =
    !isFeeVerified &&
    (t.membership500Status === 'RECEIPT_SUBMITTED' ||
      t.membershipStatus === 'pending_verification' ||
      r.membership500Status === 'RECEIPT_SUBMITTED' ||
      r.membershipStatus === 'pending_verification');
  const isDeclined =
    t.profileStatus === 'DECLINED' ||
    t.accreditationStatus === 'declined' ||
    r.profileStatus === 'DECLINED' ||
    r.status === 'declined' ||
    r.status === 'rejected';
  const isProfileApproved =
    !isDeclined &&
    (isFeeVerified ||
      isReceiptSubmitted ||
      t.profileStatus === 'PROFILE_APPROVED' ||
      t.accreditationStatus === 'approved' ||
      r.profileStatus === 'PROFILE_APPROVED' ||
      r.accreditationStatus === 'approved' ||
      r.status === 'approved');

  const profileStatusLabel = isDeclined
    ? 'DECLINED'
    : isProfileApproved
    ? 'APPROVED'
    : 'PENDING REVIEW';

  const membershipStatusLabel = isFeeVerified
    ? 'VERIFIED (500 ETB)'
    : isReceiptSubmitted
    ? 'RECEIPT UNDER REVIEW'
    : isDeclined
    ? 'DECLINED'
    : 'UNPAID';

  const rawReligion = cleanStr(r.religion, t.religion);
  const customReligion = cleanStr(r.customReligion, t.customReligion);
  const religion =
    rawReligion === 'Other' && customReligion
      ? `Other (${customReligion})`
      : rawReligion || NOT_SPECIFIED;

  const choiceKey =
    latestContract?.choiceKey ||
    validFeeApp?.signedAgreement?.choiceKey ||
    validFeeApp?.serviceFeeChoice ||
    '';
  const paymentModelLabel =
    choiceKey === '60_percent_first_month'
      ? 'Option 1: 60% First-Month Placement Model'
      : choiceKey === '23_percent_monthly'
      ? 'Option 2: 23% Monthly Placement Model'
      : NOT_SPECIFIED;

  const rawContractStatus =
    latestContract?.contractStatus ||
    (validFeeApp?.serviceFeeStatus === 'approved'
      ? 'approved'
      : validFeeApp?.serviceFeeStatus === 'rejected'
      ? 'rejected'
      : latestContract || validFeeApp?.serviceFeeStatus === 'pending_verification'
      ? 'pending_review'
      : '');
  const contractStatusLabel =
    rawContractStatus === 'approved'
      ? 'Approved'
      : rawContractStatus === 'rejected'
      ? 'Rejected'
      : rawContractStatus === 'pending_review'
      ? 'Pending Review'
      : 'Not Yet Signed';

  const payoutParts = [
    latestContract?.cbeAccountNo ? `CBE: ${latestContract.cbeAccountNo}` : '',
    latestContract?.cbeAccountHolderName ? `Holder: ${latestContract.cbeAccountHolderName}` : '',
    cleanStr(latestContract?.telebirrPhone, latestApp?.payoutPhone, r.payoutPhone)
      ? `Telebirr: ${cleanStr(latestContract?.telebirrPhone, latestApp?.payoutPhone, r.payoutPhone)}`
      : '',
    cleanStr(latestContract?.abyssiniaAccount, latestApp?.abyssiniaAccount, r.abyssiniaAccount)
      ? `BOA: ${cleanStr(latestContract?.abyssiniaAccount, latestApp?.abyssiniaAccount, r.abyssiniaAccount)}`
      : '',
  ].filter(Boolean);

  const additionalCerts: TutorAdditionalCertificate[] = Array.isArray(r.additionalCertificates)
    ? r.additionalCertificates
    : Array.isArray(t.additionalCertificates)
    ? t.additionalCertificates
    : [];

  const docChecks: Array<{ label: string; field: string }> = [
    { label: 'Profile Photo', field: 'profilePictureUrl' },
    { label: 'Highest Degree / CGPA Report', field: 'highestTierDocUrl' },
    { label: 'Tempo Certificate', field: 'tempoUrl' },
    { label: 'Official Academic Transcript', field: 'transcriptUrl' },
    { label: 'University Entrance Exam Cert', field: 'entranceExamUrl' },
    { label: 'Curriculum Vitae (CV / Resume)', field: 'cvResumeUrl' },
    { label: 'National / Kebele ID (Front)', field: 'nationalIdUrl' },
    { label: 'National / Kebele ID (Back)', field: 'nationalIdBackUrl' },
    { label: 'University Student ID (Front)', field: 'universityStudentIdUrl' },
    { label: 'University Student ID (Back)', field: 'universityStudentIdBackUrl' },
    { label: 'Language Proficiency Certificate', field: 'languageProficiencyCertUrl' },
  ];

  const documentSummaryItems = docChecks.map((d) => {
    const res = resolveDocPresence(
      t,
      r,
      d.field,
      d.field === 'profilePictureUrl' ? 'profilePhotoUrl' : d.field
    );
    return {
      label: d.label,
      status: res.uploaded ? 'Uploaded' : 'Not Uploaded',
      detail: res.fileName,
    };
  });

  if (additionalCerts.length > 0) {
    documentSummaryItems.push({
      label: `Additional Certificates (${additionalCerts.length})`,
      status: 'Uploaded',
      detail: additionalCerts.map((c) => c.title || c.fileName || 'Certificate').join('; '),
    });
  } else {
    documentSummaryItems.push({
      label: 'Additional Certificates (Achievements / Recognition)',
      status: 'None Attached',
      detail: 'Optional',
    });
  }

  if (contracts.length > 0) {
    documentSummaryItems.push({
      label: `Signed Placement Contract(s) (${contracts.length})`,
      status: contractStatusLabel,
      detail: contracts
        .map((c) => `${c.agreementNo || c.choiceKey} (${c.signedDate || 'Signed'})`)
        .join('; '),
    });
  }

  const rawCover = cleanStr(r.coverLetterText, t.coverLetterText, t.bio);
  const coverLetterSummary =
    rawCover.length > 420 ? `${rawCover.slice(0, 417).trim()}...` : rawCover || NOT_SPECIFIED;

  const expNat =
    r.expNationalCurriculum === 'Yes'
      ? `Yes (${cleanStr(r.yearsOfExperience) || 'Experienced'})`
      : cleanStr(r.expNationalCurriculum) || NOT_SPECIFIED;

  const expIntl =
    r.expInternationalCurriculum === 'Yes'
      ? `Yes (${joinCleanList(r.internationalCurriculums)})`
      : cleanStr(r.expInternationalCurriculum) || NOT_SPECIFIED;

  return {
    id: cleanStr(t.id, r.id) || 'TUT-RECORD',
    fullName: cleanStr(r.fullName, t.name) || 'Registered Tutor',
    gender: cleanStr(r.gender) || NOT_SPECIFIED,
    religion,
    email: cleanStr(t.email, r.email) || NOT_SPECIFIED,
    phoneNumber: cleanStr(t.phone, r.phoneNumber) || NOT_SPECIFIED,
    secondaryPhone: cleanStr(r.mobileNumber) || NOT_SPECIFIED,
    telegramUsername: cleanStr(r.telegramUsername) || NOT_SPECIFIED,
    cityAndLocation: cleanStr(r.city) || NOT_SPECIFIED,
    specificArea: cleanStr(r.specificArea) || NOT_SPECIFIED,
    landmark: cleanStr(r.landmark) || NOT_SPECIFIED,
    registrationTimestamp: formatReadableTimestamp(r.submittedAt || r.registrationDate || r.createdAt || t.updatedAt),
    profileStatusLabel,
    isProfileApproved,
    membershipStatusLabel,
    isMembershipVerified: isFeeVerified,
    membershipReference: cleanStr(t.membershipReference, r.membershipReference) || NOT_SPECIFIED,
    membershipMethod: cleanStr(t.membershipMethod, r.membershipMethod) || NOT_SPECIFIED,
    qualificationTier: cleanStr(r.qualificationTier, t.education) || NOT_SPECIFIED,
    fieldOfStudy: cleanStr(r.fieldOfStudy) || NOT_SPECIFIED,
    academicStanding: cleanStr(r.studentAcademicYear) || (r.qualificationTier === 'Student(University)' ? 'Undergraduate' : 'Graduate / Certified'),
    teachingGrades: joinCleanList(r.tutorTeachingPreferences),
    subjectsAndSpecialties: joinCleanList(t.specialties || t.subjects || r.tutorTeachingPreferences),
    jobSitePreference: joinCleanList(r.jobSitePreference),
    preferredLocations: joinCleanList(r.preferredLocations),
    nationalCurriculumExp: expNat,
    internationalCurriculumExp: expIntl,
    leadershipExperience: cleanStr(r.leadershipExperience) || NOT_SPECIFIED,
    paymentModelLabel,
    contractStatusLabel,
    contractSignedDate: cleanStr(latestContract?.signedDate) || NOT_SPECIFIED,
    payoutDetails: payoutParts.length > 0 ? payoutParts.join(' | ') : NOT_SPECIFIED,
    languageProficiencyNote: cleanStr(r.languageProficiencyNote, t.languageProficiencyNote) || NOT_SPECIFIED,
    coverLetterSummary,
    documentSummaryItems,
    additionalCertificates: additionalCerts,
  };
}

export const downloadTutorDetailsPdf = async (
  rawInputs: TutorExportInput | TutorExportInput[],
  options?: { fileName?: string }
): Promise<boolean> => {
  const inputList = Array.isArray(rawInputs) ? rawInputs : [rawInputs];
  if (inputList.length === 0) return false;

  const records = inputList.map((item) => normalizeTutorExportRecord(item));
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');

  const ROYAL_BLUE = rgb(0 / 255, 74 / 255, 173 / 255); // #004AAD
  const WHITE = rgb(1, 1, 1); // #FFFFFF

  const PAGE_W = 595.28; // A4
  const PAGE_H = 841.89;
  const MARGIN = 32;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const FOOTER_Y = 24;

  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const exportNowFormatted = formatReadableTimestamp(Date.now());
  const dateTag = new Date().toISOString().split('T')[0];

  pdfDoc.setTitle(
    records.length === 1
      ? `Ador Tutor Profile - ${records[0].fullName}`
      : `Ador Tutor Profiles Roster (${records.length} Tutors)`
  );
  pdfDoc.setAuthor('Ador Tutorial Center');
  pdfDoc.setSubject('Complete Tutor Registration Profile & Verification Dossier');

  const measureTextWidthSafe = (text: string, font: any, size: number): number => {
    if (!hasNonWinAnsi(text)) return font.widthOfTextAtSize(text, size);
    return text.length * size * 0.56;
  };

  const wrapTextLines = (text: string, font: any, size: number, maxWidth: number): string[] => {
    const clean = (text || NOT_SPECIFIED).trim() || NOT_SPECIFIED;
    const paragraphs = clean.split(/\r?\n/);
    const lines: string[] = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      if (words.length === 0) continue;
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (measureTextWidthSafe(candidate, font, size) <= maxWidth) {
          current = candidate;
        } else {
          if (current) lines.push(current);
          if (measureTextWidthSafe(word, font, size) > maxWidth) {
            let chunk = '';
            for (const ch of word) {
              if (measureTextWidthSafe(chunk + ch, font, size) <= maxWidth) {
                chunk += ch;
              } else {
                if (chunk) lines.push(chunk);
                chunk = ch;
              }
            }
            current = chunk;
          } else {
            current = word;
          }
        }
      }
      if (current) lines.push(current);
    }
    return lines.length > 0 ? lines : [NOT_SPECIFIED];
  };

  const drawSafeText = async (
    page: any,
    text: string,
    x: number,
    y: number,
    size: number,
    bold: boolean,
    invertedWhite = false,
    maxWidth?: number
  ) => {
    const safeStr = String(text ?? NOT_SPECIFIED);
    if (!hasNonWinAnsi(safeStr)) {
      page.drawText(safeStr, {
        x,
        y,
        size,
        font: bold ? fontBold : fontRegular,
        color: invertedWhite ? WHITE : ROYAL_BLUE,
      });
      return;
    }
    const raster = await rasterizeUnicodeLineToPng(safeStr, size, bold, invertedWhite);
    if (raster) {
      const pngImg = await pdfDoc.embedPng(raster.bytes);
      const scaleFactor = maxWidth && raster.widthPt > maxWidth ? maxWidth / raster.widthPt : 1;
      page.drawImage(pngImg, {
        x,
        y: y - 2,
        width: raster.widthPt * scaleFactor,
        height: raster.heightPt * scaleFactor,
      });
    } else {
      const asciiFallback = safeStr.replace(/[^\x20-\x7E]/g, '').trim() || NOT_SPECIFIED;
      page.drawText(asciiFallback, {
        x,
        y,
        size,
        font: bold ? fontBold : fontRegular,
        color: invertedWhite ? WHITE : ROYAL_BLUE,
      });
    }
  };

  const drawBrandedHeader = async (page: any, subtitleText: string): Promise<number> => {
    const headerH = 60;
    const headerTop = PAGE_H - MARGIN;
    const headerBottom = headerTop - headerH;

    page.drawRectangle({
      x: MARGIN,
      y: headerBottom,
      width: CONTENT_W,
      height: headerH,
      color: ROYAL_BLUE,
      borderColor: ROYAL_BLUE,
      borderWidth: 1,
    });

    await drawSafeText(page, 'ADOR TUTORIAL CENTER', MARGIN + 12, headerTop - 21, 14, true, true);
    await drawSafeText(page, subtitleText, MARGIN + 12, headerTop - 37, 9, true, true);
    await drawSafeText(
      page,
      'Official Complete Tutor Profile & Verification Dossier',
      MARGIN + 12,
      headerTop - 50,
      8,
      false,
      true
    );

    const c1 = '+251912629431 | Info@adortutorial.com';
    const c2 = 'www.adortutorial.com';
    const exp = `Exported: ${exportNowFormatted}`;
    await drawSafeText(page, c1, PAGE_W - MARGIN - 12 - measureTextWidthSafe(c1, fontBold, 8), headerTop - 20, 8, true, true);
    await drawSafeText(page, c2, PAGE_W - MARGIN - 12 - measureTextWidthSafe(c2, fontRegular, 8), headerTop - 33, 8, false, true);
    await drawSafeText(page, exp, PAGE_W - MARGIN - 12 - measureTextWidthSafe(exp, fontRegular, 7.5), headerTop - 47, 7.5, false, true);

    return headerBottom - 10;
  };

  const drawSectionBar = async (page: any, topY: number, title: string): Promise<number> => {
    const barH = 19;
    page.drawRectangle({
      x: MARGIN,
      y: topY - barH,
      width: CONTENT_W,
      height: barH,
      color: ROYAL_BLUE,
    });
    await drawSafeText(page, title.toUpperCase(), MARGIN + 9, topY - 13, 8.5, true, true);
    return topY - barH;
  };

  interface KeyValueItem {
    label: string;
    value: string;
    fullWidth?: boolean;
  }

  const measureKeyValueSectionHeight = (items: KeyValueItem[]): number => {
    const padX = 9;
    const halfW = CONTENT_W / 2 - padX * 2;
    const fullW = CONTENT_W - padX * 2;
    let totalH = 6;
    let idx = 0;

    const calcSingleHeight = (item: KeyValueItem, availW: number): number => {
      const valLines = wrapTextLines(item.value, fontBold, 8.3, availW);
      return 11 + valLines.length * 10.5 + 4;
    };

    while (idx < items.length) {
      const current = items[idx];
      if (current.fullWidth) {
        totalH += calcSingleHeight(current, fullW) + 3;
        idx += 1;
      } else {
        const next = idx + 1 < items.length && !items[idx + 1].fullWidth ? items[idx + 1] : null;
        totalH += Math.max(calcSingleHeight(current, halfW), next ? calcSingleHeight(next, halfW) : 0) + 3;
        idx += next ? 2 : 1;
      }
    }
    return totalH;
  };

  const drawKeyValueSection = async (
    page: any,
    startTopY: number,
    title: string,
    items: KeyValueItem[]
  ): Promise<number> => {
    const bodyTopY = await drawSectionBar(page, startTopY, title);
    const bodyH = measureKeyValueSectionHeight(items);
    const bodyBottomY = bodyTopY - bodyH;

    page.drawRectangle({
      x: MARGIN,
      y: bodyBottomY,
      width: CONTENT_W,
      height: bodyH,
      color: WHITE,
      borderColor: ROYAL_BLUE,
      borderWidth: 1,
    });

    const padX = 9;
    const halfW = CONTENT_W / 2 - padX * 2;
    const fullW = CONTENT_W - padX * 2;
    const midX = MARGIN + CONTENT_W / 2;
    let cursorY = bodyTopY - 5;
    let idx = 0;

    const drawCell = async (item: KeyValueItem, cellX: number, cellTopY: number, availW: number): Promise<number> => {
      await drawSafeText(page, item.label.toUpperCase(), cellX, cellTopY - 8, 7, false, false, availW);
      const valLines = wrapTextLines(item.value, fontBold, 8.3, availW);
      let lineY = cellTopY - 18.5;
      for (const line of valLines) {
        await drawSafeText(page, line, cellX, lineY, 8.3, true, false, availW);
        lineY -= 10.5;
      }
      return 11 + valLines.length * 10.5 + 4;
    };

    while (idx < items.length) {
      const current = items[idx];
      if (current.fullWidth) {
        const usedH = await drawCell(current, MARGIN + padX, cursorY, fullW);
        cursorY -= usedH;
        idx += 1;
        if (idx < items.length) {
          page.drawLine({
            start: { x: MARGIN + 8, y: cursorY + 1 },
            end: { x: PAGE_W - MARGIN - 8, y: cursorY + 1 },
            thickness: 0.45,
            color: ROYAL_BLUE,
          });
          cursorY -= 3;
        }
      } else {
        const next = idx + 1 < items.length && !items[idx + 1].fullWidth ? items[idx + 1] : null;
        const rowTopY = cursorY;
        const h1 = await drawCell(current, MARGIN + padX, rowTopY, halfW);
        const h2 = next ? await drawCell(next, midX + padX, rowTopY, halfW) : 0;
        const rowH = Math.max(h1, h2);
        if (next) {
          page.drawLine({
            start: { x: midX, y: rowTopY },
            end: { x: midX, y: rowTopY - rowH + 3 },
            thickness: 0.45,
            color: ROYAL_BLUE,
          });
        }
        cursorY -= rowH;
        idx += next ? 2 : 1;
        if (idx < items.length) {
          page.drawLine({
            start: { x: MARGIN + 8, y: cursorY + 1 },
            end: { x: PAGE_W - MARGIN - 8, y: cursorY + 1 },
            thickness: 0.45,
            color: ROYAL_BLUE,
          });
          cursorY -= 3;
        }
      }
    }

    return bodyBottomY - 8;
  };

  const renderSingleTutorPages = async (rec: NormalizedTutorExportRecord) => {
    let page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    let cursorY = await drawBrandedHeader(page, `Tutor Profile: ${rec.fullName} (${rec.id})`);

    // Identity Strip
    const stripH = 40;
    page.drawRectangle({
      x: MARGIN,
      y: cursorY - stripH,
      width: CONTENT_W,
      height: stripH,
      color: WHITE,
      borderColor: ROYAL_BLUE,
      borderWidth: 1.5,
    });

    await drawSafeText(page, rec.fullName, MARGIN + 10, cursorY - 16, 11.5, true, false, 310);
    await drawSafeText(
      page,
      `ID: ${rec.id}  |  Qualification: ${rec.qualificationTier}  |  Registered: ${rec.registrationTimestamp}`,
      MARGIN + 10,
      cursorY - 31,
      7.5,
      false,
      false,
      340
    );

    const profBadgeText = `PROFILE: ${rec.profileStatusLabel}`;
    const profW = Math.min(160, Math.max(96, measureTextWidthSafe(profBadgeText, fontBold, 7.2) + 14));
    page.drawRectangle({
      x: PAGE_W - MARGIN - 8 - profW,
      y: cursorY - 18,
      width: profW,
      height: 13.5,
      color: rec.isProfileApproved ? ROYAL_BLUE : WHITE,
      borderColor: ROYAL_BLUE,
      borderWidth: 0.9,
    });
    await drawSafeText(
      page,
      profBadgeText,
      PAGE_W - MARGIN - 8 - profW + 7,
      cursorY - 14,
      7.2,
      true,
      rec.isProfileApproved,
      profW - 10
    );

    const memBadgeText = `500 ETB: ${rec.membershipStatusLabel}`;
    const memW = Math.min(160, Math.max(96, measureTextWidthSafe(memBadgeText, fontBold, 7) + 14));
    page.drawRectangle({
      x: PAGE_W - MARGIN - 8 - memW,
      y: cursorY - 35,
      width: memW,
      height: 13,
      color: rec.isMembershipVerified ? ROYAL_BLUE : WHITE,
      borderColor: ROYAL_BLUE,
      borderWidth: 0.9,
    });
    await drawSafeText(
      page,
      memBadgeText,
      PAGE_W - MARGIN - 8 - memW + 7,
      cursorY - 31,
      7,
      true,
      rec.isMembershipVerified,
      memW - 10
    );

    cursorY -= stripH + 8;

    const sections: Array<{ title: string; items: KeyValueItem[] }> = [
      {
        title: '1. Personal, Religion & Contact Information',
        items: [
          { label: 'Tutor Full Name', value: rec.fullName },
          { label: 'Tutor ID', value: rec.id },
          { label: 'Gender', value: rec.gender },
          { label: 'Religion', value: rec.religion },
          { label: 'Primary Phone', value: rec.phoneNumber },
          { label: 'Secondary Phone', value: rec.secondaryPhone },
          { label: 'Email Address', value: rec.email },
          { label: 'Telegram Username', value: rec.telegramUsername },
          { label: 'City & Residential Area', value: rec.cityAndLocation, fullWidth: true },
        ],
      },
      {
        title: '2. Academic Background, Subjects & Teaching Preferences',
        items: [
          { label: 'Qualification Tier', value: rec.qualificationTier },
          { label: 'Field of Study / Department', value: rec.fieldOfStudy },
          { label: 'Academic Standing / Year', value: rec.academicStanding },
          { label: 'Leadership Experience', value: rec.leadershipExperience },
          { label: 'National Curriculum Experience', value: rec.nationalCurriculumExp },
          { label: 'International Curriculum Experience', value: rec.internationalCurriculumExp },
          { label: 'Target Grade Levels', value: rec.teachingGrades, fullWidth: true },
          { label: 'Subjects & Specialties', value: rec.subjectsAndSpecialties, fullWidth: true },
          { label: 'Tutoring Mode Preference', value: rec.jobSitePreference },
          { label: 'Preferred Tutoring Locations', value: rec.preferredLocations },
          ...(rec.languageProficiencyNote !== NOT_SPECIFIED
            ? [{ label: 'Language Proficiency Details', value: rec.languageProficiencyNote, fullWidth: true }]
            : []),
        ],
      },
      {
        title: '3. Verification, Payment Model & Contract Status',
        items: [
          { label: 'Profile Verification Status', value: rec.profileStatusLabel },
          { label: '500 ETB Membership Status', value: `${rec.membershipStatusLabel}${rec.membershipReference !== NOT_SPECIFIED ? ` (Ref: ${rec.membershipReference})` : ''}` },
          { label: 'Selected Payment Model', value: rec.paymentModelLabel },
          { label: 'Placement Contract Status', value: `${rec.contractStatusLabel}${rec.contractSignedDate !== NOT_SPECIFIED ? ` (Signed: ${rec.contractSignedDate})` : ''}` },
          { label: 'Recorded Payout Details', value: rec.payoutDetails, fullWidth: true },
          { label: 'Cover Letter / Educator Summary', value: rec.coverLetterSummary, fullWidth: true },
        ],
      },
    ];

    for (const sec of sections) {
      const neededH = 19 + measureKeyValueSectionHeight(sec.items) + 10;
      if (cursorY - neededH < FOOTER_Y + 18) {
        page = pdfDoc.addPage([PAGE_W, PAGE_H]);
        cursorY = await drawBrandedHeader(page, `Tutor Profile (Page 2): ${rec.fullName} (${rec.id})`);
      }
      cursorY = await drawKeyValueSection(page, cursorY, sec.title, sec.items);
    }

    // Section 4: Compact Uploaded Document & ID Checklist Table (fits cleanly on Page 2)
    const docTableH = 19 + 18 + rec.documentSummaryItems.length * 16 + 8;
    if (cursorY - docTableH < FOOTER_Y + 18) {
      page = pdfDoc.addPage([PAGE_W, PAGE_H]);
      cursorY = await drawBrandedHeader(page, `Tutor Documents & Verification Summary: ${rec.fullName} (${rec.id})`);
    }

    cursorY = await drawSectionBar(page, cursorY, '4. Uploaded Documents, IDs & Certificates Summary');
    const col1W = 190;
    const col2W = 90;
    const col3W = CONTENT_W - col1W - col2W;

    // Header row
    page.drawRectangle({
      x: MARGIN,
      y: cursorY - 17,
      width: CONTENT_W,
      height: 17,
      color: WHITE,
      borderColor: ROYAL_BLUE,
      borderWidth: 1,
    });
    await drawSafeText(page, 'DOCUMENT / CREDENTIAL', MARGIN + 7, cursorY - 12, 7.5, true, false, col1W - 10);
    await drawSafeText(page, 'STATUS', MARGIN + col1W + 7, cursorY - 12, 7.5, true, false, col2W - 10);
    await drawSafeText(page, 'FILE / DETAILS', MARGIN + col1W + col2W + 7, cursorY - 12, 7.5, true, false, col3W - 10);
    cursorY -= 17;

    for (const item of rec.documentSummaryItems) {
      const detailLines = wrapTextLines(item.detail, fontRegular, 7.5, col3W - 12).slice(0, 2);
      const rowH = Math.max(16, detailLines.length * 10 + 6);
      if (cursorY - rowH < FOOTER_Y + 16) {
        page = pdfDoc.addPage([PAGE_W, PAGE_H]);
        cursorY = await drawBrandedHeader(page, `Tutor Documents (Cont.): ${rec.fullName} (${rec.id})`);
      }
      page.drawRectangle({
        x: MARGIN,
        y: cursorY - rowH,
        width: CONTENT_W,
        height: rowH,
        color: WHITE,
        borderColor: ROYAL_BLUE,
        borderWidth: 0.65,
      });
      page.drawLine({ start: { x: MARGIN + col1W, y: cursorY }, end: { x: MARGIN + col1W, y: cursorY - rowH }, thickness: 0.5, color: ROYAL_BLUE });
      page.drawLine({ start: { x: MARGIN + col1W + col2W, y: cursorY }, end: { x: MARGIN + col1W + col2W, y: cursorY - rowH }, thickness: 0.5, color: ROYAL_BLUE });

      await drawSafeText(page, item.label, MARGIN + 7, cursorY - 11.5, 7.5, true, false, col1W - 10);
      await drawSafeText(page, item.status, MARGIN + col1W + 7, cursorY - 11.5, 7.5, true, false, col2W - 10);
      let dy = cursorY - 11.5;
      for (const dl of detailLines) {
        await drawSafeText(page, dl, MARGIN + col1W + col2W + 7, dy, 7.3, false, false, col3W - 12);
        dy -= 9.5;
      }
      cursorY -= rowH;
    }
  };

  for (const rec of records) {
    await renderSingleTutorPages(rec);
  }

  // Branded footer on every page
  const allPages = pdfDoc.getPages();
  const totalPages = allPages.length;
  for (let i = 0; i < totalPages; i++) {
    const p = allPages[i];
    p.drawLine({
      start: { x: MARGIN, y: FOOTER_Y + 11 },
      end: { x: PAGE_W - MARGIN, y: FOOTER_Y + 11 },
      thickness: 0.8,
      color: ROYAL_BLUE,
    });
    const footerLeft =
      'Ador Tutorial & Educational Support Portal  •  Addis Ababa | Adama | Bishoftu | Hawassa | Bahir Dar | Gonder';
    const footerRight = `Page ${i + 1} of ${totalPages}`;
    p.drawText(footerLeft, {
      x: MARGIN,
      y: FOOTER_Y,
      size: 7.3,
      font: fontRegular,
      color: ROYAL_BLUE,
    });
    const frW = fontBold.widthOfTextAtSize(footerRight, 7.8);
    p.drawText(footerRight, {
      x: PAGE_W - MARGIN - frW,
      y: FOOTER_Y,
      size: 7.8,
      font: fontBold,
      color: ROYAL_BLUE,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const defaultFileName =
    records.length === 1
      ? `Ador-Tutor-Profile-${sanitizeFileSlug(records[0].fullName)}.pdf`
      : `Ador-Tutor-Profiles-Roster-${dateTag}.pdf`;
  const finalName = (options?.fileName || defaultFileName).replace(/[^a-zA-Z0-9._-]/g, '-');

  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = finalName.toLowerCase().endsWith('.pdf') ? finalName : `${finalName}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  return true;
};

export const buildTutorDetailsPrintableHtml = (rawInputs: TutorExportInput | TutorExportInput[]): string => {
  const inputList = Array.isArray(rawInputs) ? rawInputs : [rawInputs];
  const records = inputList.map((item) => normalizeTutorExportRecord(item));
  const exportNow = formatReadableTimestamp(Date.now());

  const cardsHtml = records
    .map((rec) => {
      const rowPair = (l1: string, v1: string, l2: string, v2: string) => `
        <div class="kv-grid">
          <div class="kv-cell"><div class="kv-label">${escapeHtml(l1)}</div><div class="kv-val">${escapeHtml(v1)}</div></div>
          <div class="kv-cell"><div class="kv-label">${escapeHtml(l2)}</div><div class="kv-val">${escapeHtml(v2)}</div></div>
        </div>`;
      const rowFull = (label: string, val: string) => `
        <div class="kv-full"><div class="kv-label">${escapeHtml(label)}</div><div class="kv-val">${escapeHtml(val)}</div></div>`;

      const docsRows = rec.documentSummaryItems
        .map(
          (d) => `
          <tr>
            <td><strong>${escapeHtml(d.label)}</strong></td>
            <td><span class="badge ${d.status === 'Uploaded' || d.status === 'Approved' ? 'badge-filled' : 'badge-outline'}">${escapeHtml(d.status)}</span></td>
            <td>${escapeHtml(d.detail)}</td>
          </tr>`
        )
        .join('');

      return `
      <section class="tutor-record-card">
        <header class="doc-header">
          <div>
            <div class="brand-name">ADOR TUTORIAL CENTER</div>
            <div class="report-title">Complete Tutor Profile &amp; Verification Dossier</div>
          </div>
          <div class="header-meta">
            <div><strong>+251912629431</strong> &bull; Info@adortutorial.com</div>
            <div>www.adortutorial.com</div>
            <div>Exported: ${escapeHtml(exportNow)}</div>
          </div>
        </header>

        <div class="identity-strip">
          <div>
            <div class="identity-name">${escapeHtml(rec.fullName)} <span class="badge badge-filled">${escapeHtml(rec.id)}</span></div>
            <div class="identity-sub">Qualification: <strong>${escapeHtml(rec.qualificationTier)}</strong> &bull; Registered: ${escapeHtml(rec.registrationTimestamp)}</div>
          </div>
          <div class="identity-badges">
            <span class="badge ${rec.isProfileApproved ? 'badge-filled' : 'badge-outline'}">Profile: ${escapeHtml(rec.profileStatusLabel)}</span>
            <span class="badge ${rec.isMembershipVerified ? 'badge-filled' : 'badge-outline'}">500 ETB: ${escapeHtml(rec.membershipStatusLabel)}</span>
          </div>
        </div>

        <div class="sec-bar">1. Personal, Religion &amp; Contact Information</div>
        <div class="sec-box">
          ${rowPair('Tutor Full Name', rec.fullName, 'Tutor ID', rec.id)}
          ${rowPair('Gender', rec.gender, 'Religion', rec.religion)}
          ${rowPair('Primary Phone', rec.phoneNumber, 'Secondary Phone', rec.secondaryPhone)}
          ${rowPair('Email Address', rec.email, 'Telegram Username', rec.telegramUsername)}
          ${rowFull('City & Residential Area', rec.cityAndLocation)}
        </div>

        <div class="sec-bar">2. Academic Background, Subjects &amp; Teaching Preferences</div>
        <div class="sec-box">
          ${rowPair('Qualification Tier', rec.qualificationTier, 'Field of Study', rec.fieldOfStudy)}
          ${rowPair('Academic Standing', rec.academicStanding, 'Leadership Experience', rec.leadershipExperience)}
          ${rowPair('National Curriculum Experience', rec.nationalCurriculumExp, 'International Curriculum Experience', rec.internationalCurriculumExp)}
          ${rowFull('Target Grade Levels', rec.teachingGrades)}
          ${rowFull('Subjects & Specialties', rec.subjectsAndSpecialties)}
          ${rowPair('Tutoring Mode Preference', rec.jobSitePreference, 'Preferred Locations', rec.preferredLocations)}
          ${rec.languageProficiencyNote !== NOT_SPECIFIED ? rowFull('Language Proficiency Details', rec.languageProficiencyNote) : ''}
        </div>

        <div class="sec-bar">3. Verification, Payment Model &amp; Contract Status</div>
        <div class="sec-box">
          ${rowPair('Profile Accreditation Status', rec.profileStatusLabel, '500 ETB Membership Status', rec.membershipStatusLabel)}
          ${rowPair('Selected Payment Model', rec.paymentModelLabel, 'Placement Contract Status', rec.contractStatusLabel)}
          ${rowPair('Contract Signed Date', rec.contractSignedDate, 'Payout Details', rec.payoutDetails)}
          ${rowFull('Cover Letter / Educator Summary', rec.coverLetterSummary)}
        </div>

        <div class="sec-bar">4. Uploaded Documents, IDs &amp; Certificates Summary</div>
        <table class="doc-table">
          <thead>
            <tr><th>Document / Credential</th><th>Status</th><th>File / Details</th></tr>
          </thead>
          <tbody>${docsRows}</tbody>
        </table>

        <footer class="doc-footer">
          Ador Tutorial &amp; Educational Support Portal &bull; Addis Ababa | Adama | Bishoftu | Hawassa | Bahir Dar | Gonder
        </footer>
      </section>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Ador Tutorial Center — Complete Tutor Profile</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 10px; background: #FFFFFF; color: #004AAD; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .tutor-record-card { max-width: 780px; margin: 0 auto 20px auto; border: 2px solid #004AAD; background: #FFFFFF; padding: 14px; }
  .doc-header { background: #004AAD; color: #FFFFFF; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 8px; }
  .brand-name { font-size: 15px; font-weight: 900; letter-spacing: 0.4px; }
  .report-title { font-size: 10.5px; font-weight: 700; margin-top: 2px; }
  .header-meta { text-align: right; font-size: 9.5px; line-height: 1.4; }
  .identity-strip { border: 1.5px solid #004AAD; padding: 8px 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; }
  .identity-name { font-size: 13px; font-weight: 900; }
  .identity-sub { font-size: 10px; margin-top: 2px; }
  .identity-badges { display: flex; flex-wrap: wrap; gap: 5px; justify-content: flex-end; }
  .badge { display: inline-block; padding: 2px 7px; font-size: 9px; font-weight: 800; border: 1px solid #004AAD; border-radius: 4px; }
  .badge-filled { background: #004AAD; color: #FFFFFF; }
  .badge-outline { background: #FFFFFF; color: #004AAD; }
  .sec-bar { background: #004AAD; color: #FFFFFF; padding: 5px 9px; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; margin-top: 8px; }
  .sec-box { border: 1px solid #004AAD; border-top: none; }
  .kv-grid { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #004AAD; }
  .kv-grid:last-child, .kv-full:last-child { border-bottom: none; }
  .kv-cell { padding: 6px 9px; }
  .kv-cell:first-child { border-right: 1px solid #004AAD; }
  .kv-full { padding: 6px 9px; border-bottom: 1px solid #004AAD; }
  .kv-label { font-size: 8.5px; font-weight: 700; text-transform: uppercase; }
  .kv-val { font-size: 10.5px; font-weight: 800; margin-top: 2px; word-break: break-word; }
  .doc-table { width: 100%; border-collapse: collapse; font-size: 10px; border: 1px solid #004AAD; }
  .doc-table th, .doc-table td { border: 1px solid #004AAD; padding: 5px 8px; text-align: left; }
  .doc-table th { background: #FFFFFF; font-size: 8.5px; text-transform: uppercase; font-weight: 900; }
  .doc-footer { margin-top: 10px; padding-top: 6px; border-top: 1px solid #004AAD; font-size: 9px; font-weight: 700; text-align: center; }
</style>
</head>
<body>${cardsHtml}</body>
</html>`;
};

export const printTutorDetailsReport = (rawInputs: TutorExportInput | TutorExportInput[]): boolean => {
  if (typeof document === 'undefined') return false;
  const list = Array.isArray(rawInputs) ? rawInputs : [rawInputs];
  if (list.length === 0) return false;
  const html = buildTutorDetailsPrintableHtml(list);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1500);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {}
    cleanup();
  };
  iframe.srcdoc = html;
  return true;
};
