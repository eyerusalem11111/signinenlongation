import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PenTool,
  X,
  Download,
  Printer,
  Info,
  Globe,
  Undo2,
  Redo2,
  XCircle,
  Eraser,
} from 'lucide-react';
import { SupportedLanguage, SignedContractSnapshot } from '../types';
import { getLocalizedAgreementModalTexts, AgreementModalTexts } from '../data/agreementCardLocalization';
import { AGREEMENT_SECTIONS, getLocalizedClauseText } from '../data/agreementDocumentClauses';
import { uploadBinaryFileToServer } from '../utils/documentVaultDb';

export interface SignedAgreementPayload {
  id?: string;
  tutorId: string;
  jobId: string;
  applicationId?: string;
  jobTitle?: string;
  agreementNo: 'Agreement 1 (23% Monthly)' | 'Agreement 2 (60% Advance)' | string;
  choiceKey: '23_percent_monthly' | '60_percent_first_month';
  fullName: string;
  email: string;
  phone: string;
  cbeAccountNo?: string;
  cbeAccountHolderName?: string;
  telebirrPhone?: string;
  abyssiniaAccount?: string;
  signedDate: string;
  signatureDataUrl: string;
  signedTimestamp: number;
  monthlySalary?: number;
  viewFormat?: 'clean' | 'bilingual';
  signatureMode?: 'draw' | 'type';
  typedSignature?: string;
  signedContractSnapshot?: SignedContractSnapshot;
  signedContractHtml?: string;
  contractPdfUrl?: string;
  contractPdfFileName?: string;
  contractStatus?: 'pending_review' | 'approved' | 'rejected';
  reviewedAt?: number | string;
  reviewedBy?: string;
  updatedAt?: number | string;
  language?: SupportedLanguage;
}

export const ADOR_CONTRACT_BANK_ACCOUNTS: Array<{ label: string; value: string }> = [
  {
    label: 'Commercial Bank of Ethiopia (CBE)',
    value: '1000164108035 (Ador Tutorial Center / Frehiwot Sisay)',
  },
  {
    label: 'Telebirr Mobile Transfer',
    value: '+251 961 173 718 (Frehiwot Sisay)',
  },
  {
    label: 'Bank of Abyssinia (BOA)',
    value: '247891072 (Frehiwot Sisay)',
  },
];

const escapeContractHtml = (raw: string): string =>
  String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const isSafeContractAssetUrl = (raw: string): boolean => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/') && !trimmed.startsWith('data:image/svg+xml')) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed, 'https://adortutorial.com');
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const sanitizePdfLatin = (text: string): string =>
  String(text || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const normalizeWinAnsiText = (text: string): string =>
  String(text || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '•');

const hasNonWinAnsiChar = (text: string): boolean => /[^\x20-\x7E\xA0-\xFF]/.test(normalizeWinAnsiText(text));

const upgradeHttpUrlIfSecure = (rawUrl: string): string => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (typeof window !== 'undefined' && window.location.protocol === 'https:' && trimmed.startsWith('http://')) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname === window.location.hostname) {
        parsed.protocol = 'https:';
        return parsed.toString();
      }
    } catch {
      // Ignore invalid URL parse
    }
  }
  return trimmed;
};

const getWpUploadRestFallback = (rawUrl: string): string => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return '';
  const match = trimmed.match(/\/ador-portal-uploads\/([^/?#]+)/i);
  if (!match || !match[1]) return '';
  const fileName = encodeURIComponent(match[1]);
  if (typeof window !== 'undefined') {
    const wpCfg = (window as any).adorPortalConfig || (window as any).ADOR_WP_CONFIG || {};
    const restBase = typeof wpCfg.restUrl === 'string' && wpCfg.restUrl.trim() ? wpCfg.restUrl.trim() : '';
    if (restBase) {
      const base = restBase.endsWith('/') ? restBase : `${restBase}/`;
      return `${base}uploads/${fileName}`;
    }
  }
  return `/wp-json/ador/v1/uploads/${fileName}`;
};

export const resolveContractAssetDisplayUrl = (rawUrl?: string): string => {
  const upgraded = upgradeHttpUrlIfSecure(String(rawUrl || ''));
  return upgraded;
};

export const getContractAssetFallbackUrl = (rawUrl?: string): string => {
  return getWpUploadRestFallback(String(rawUrl || ''));
};

const buildContractAssetUrlCandidates = (rawUrl: string, forDownload = false): string[] => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return [];
  const candidates: string[] = [];
  const upgraded = upgradeHttpUrlIfSecure(trimmed);
  if (upgraded) candidates.push(upgraded);
  if (trimmed !== upgraded) candidates.push(trimmed);

  const restFallback = getWpUploadRestFallback(trimmed);
  if (restFallback) {
    const restWithQuery = forDownload
      ? `${restFallback}${restFallback.includes('?') ? '&' : '?'}download=1`
      : restFallback;
    if (!candidates.includes(restWithQuery)) candidates.push(restWithQuery);
    if (!candidates.includes(restFallback)) candidates.push(restFallback);
  }
  return candidates;
};

const detectImageFormatFromBytes = (bytes: Uint8Array): 'png' | 'jpg' | null => {
  if (!bytes || bytes.length < 4) return null;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'png';
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpg';
  }
  return null;
};

const rasterizeImageUrlToPngBytes = async (
  url: string,
  transparentBg = false
): Promise<Uint8Array | null> => {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return null;
  const loadViaImg = (useAnonymousCors: boolean): Promise<Uint8Array | null> =>
    new Promise((resolve) => {
      const img = new Image();
      if (useAnonymousCors && !url.startsWith('data:') && !url.startsWith('blob:')) {
        img.crossOrigin = 'anonymous';
      }
      const timeout = setTimeout(() => resolve(null), 6000);
      img.onload = () => {
        clearTimeout(timeout);
        try {
          const w = Math.max(1, img.naturalWidth || img.width || 400);
          const h = Math.max(1, img.naturalHeight || img.height || 140);
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          if (!transparentBg) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0, w, h);
          const pngDataUrl = canvas.toDataURL('image/png');
          const commaIdx = pngDataUrl.indexOf(',');
          if (commaIdx === -1) {
            resolve(null);
            return;
          }
          const binStr = atob(pngDataUrl.slice(commaIdx + 1));
          const out = new Uint8Array(binStr.length);
          for (let i = 0; i < binStr.length; i++) {
            out[i] = binStr.charCodeAt(i);
          }
          resolve(out);
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => {
        clearTimeout(timeout);
        resolve(null);
      };
      img.src = url;
    });

  const directAttempt = await loadViaImg(false);
  if (directAttempt) return directAttempt;
  return loadViaImg(true);
};

async function resolveImageUrlToEmbeddedBytes(
  rawUrl: string
): Promise<{ bytes: Uint8Array; format: 'png' | 'jpg' } | null> {
  const raw = String(rawUrl || '').trim();
  if (!raw) return null;

  if (raw.startsWith('data:image/')) {
    try {
      const res = await fetch(raw);
      const buf = new Uint8Array(await res.arrayBuffer());
      const detected = detectImageFormatFromBytes(buf);
      if (detected) return { bytes: buf, format: detected };
    } catch {
      // Fall through to canvas rasterization
    }
    const pngBytes = await rasterizeImageUrlToPngBytes(raw);
    if (pngBytes) return { bytes: pngBytes, format: 'png' };
    return null;
  }

  const candidates = buildContractAssetUrlCandidates(raw, false);
  for (const candidate of candidates) {
    for (const credMode of ['same-origin', 'include'] as const) {
      try {
        const res = await fetch(candidate, { credentials: credMode });
        if (res.ok) {
          const buf = new Uint8Array(await res.arrayBuffer());
          const detected = detectImageFormatFromBytes(buf);
          if (detected) return { bytes: buf, format: detected };
          const blobUrl = URL.createObjectURL(new Blob([buf]));
          try {
            const pngBytes = await rasterizeImageUrlToPngBytes(blobUrl);
            if (pngBytes) return { bytes: pngBytes, format: 'png' };
          } finally {
            URL.revokeObjectURL(blobUrl);
          }
        }
      } catch {
        // Try next credential mode or fallback
      }
    }
    const imgFallbackBytes = await rasterizeImageUrlToPngBytes(candidate);
    if (imgFallbackBytes) return { bytes: imgFallbackBytes, format: 'png' };
  }

  return null;
}

const rasterizeUnicodeLineToPng = async (
  text: string,
  fontSizePt: number,
  options: {
    bold?: boolean;
    italic?: boolean;
    serif?: boolean;
    invertedWhite?: boolean;
  } = {}
): Promise<{ bytes: Uint8Array; widthPt: number; heightPt: number } | null> => {
  if (typeof document === 'undefined') return null;
  try {
    const scale = 2.5;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const { bold = false, italic = false, serif = false, invertedWhite = false } = options;
    const family = serif
      ? '"Noto Serif Ethiopic", "Noto Sans Ethiopic", Georgia, "Times New Roman", serif'
      : '"Noto Sans Ethiopic", "Segoe UI", Arial, sans-serif';
    const fontDecl = `${italic ? 'italic ' : ''}${bold ? '700' : '500'} ${fontSizePt * scale}px ${family}`;
    ctx.font = fontDecl;
    const measured = Math.ceil(ctx.measureText(text).width) + 10;
    const heightPx = Math.ceil(fontSizePt * scale * 1.48);
    canvas.width = Math.max(24, measured);
    canvas.height = Math.max(20, heightPx);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = fontDecl;
    ctx.fillStyle = invertedWhite ? '#FFFFFF' : '#004AAD';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 2, canvas.height / 2);
    const dataUrl = canvas.toDataURL('image/png');
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const bin = atob(dataUrl.slice(commaIdx + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return {
      bytes,
      widthPt: canvas.width / scale,
      heightPt: canvas.height / scale,
    };
  } catch {
    return null;
  }
};

const pickSnapshotTexts = (modalTexts: AgreementModalTexts): Record<string, string> => ({
  legalAgreementBadge: modalTexts.legalAgreementBadge,
  selectedLabel: modalTexts.selectedLabel,
  agreement1Label: modalTexts.agreement1Label,
  agreement2Label: modalTexts.agreement2Label,
  docHeaderTitle: modalTexts.docHeaderTitle,
  modalHeaderTitle: modalTexts.modalHeaderTitle,
  modalHeaderSubtitle: modalTexts.modalHeaderSubtitle,
  docAcademyBrand: modalTexts.docAcademyBrand,
  docAcademyBrandSub: modalTexts.docAcademyBrandSub,
  docWarningNotice: modalTexts.docWarningNotice,
  plan1Header: modalTexts.plan1Header,
  plan1ExampleLabel: modalTexts.plan1ExampleLabel,
  plan1ExampleText: modalTexts.plan1ExampleText,
  plan2Header: modalTexts.plan2Header,
  plan2ExampleLabel: modalTexts.plan2ExampleLabel,
  plan2ExampleText: modalTexts.plan2ExampleText,
  paymentNoticeBanner: modalTexts.paymentNoticeBanner,
  sec2Title: modalTexts.sec2Title,
  sec3Title: modalTexts.sec3Title,
  sec4Title: modalTexts.sec4Title,
  sec5Title: modalTexts.sec5Title,
  sec6Title: modalTexts.sec6Title,
  signatureSectionTitle: modalTexts.signatureSectionTitle,
  eachInfoRecent: modalTexts.eachInfoRecent,
  signatureLabel: modalTexts.signatureLabel,
  fieldFullName: modalTexts.fieldFullName,
  fieldPaymentAgreementNo: modalTexts.fieldPaymentAgreementNo,
  fieldEmail: modalTexts.fieldEmail,
  fieldPhone: modalTexts.fieldPhone,
  fieldCbeAccountNo: modalTexts.fieldCbeAccountNo,
  fieldCbeHolderName: modalTexts.fieldCbeHolderName,
  fieldDateOfSigning: modalTexts.fieldDateOfSigning,
  fieldTelebirrOptional: modalTexts.fieldTelebirrOptional,
  fieldAbyssiniaOptional: modalTexts.fieldAbyssiniaOptional,
  optionalTag: modalTexts.optionalTag,
  consentCheckbox: modalTexts.consentCheckbox,
  shareBannerText: modalTexts.shareBannerText,
});

export function buildFrozenContractSnapshot(params: {
  language: SupportedLanguage;
  viewFormat: 'clean' | 'bilingual';
  choiceKey: '23_percent_monthly' | '60_percent_first_month';
  agreementNo: string;
  monthlySalary?: number;
  signatureMode: 'draw' | 'type';
  typedSignature?: string;
  agreedCheck: boolean;
  signedTimestamp: number;
  fullName: string;
  email: string;
  phone: string;
  cbeAccountNo: string;
  cbeAccountHolderName: string;
  telebirrPhone: string;
  abyssiniaAccount: string;
  signedDate: string;
}): SignedContractSnapshot {
  const modalTexts = getLocalizedAgreementModalTexts(params.language);
  const salaryNum = Number(params.monthlySalary || 0);
  const mapSection = (clauses: typeof AGREEMENT_SECTIONS.section2.clauses) =>
    clauses.map((c) => {
      const loc = getLocalizedClauseText(c, params.language);
      return {
        id: c.id,
        number: c.number,
        primary: loc.primary,
        ...(params.viewFormat === 'bilingual' && loc.secondary ? { secondary: loc.secondary } : {}),
      };
    });

  return {
    snapshotVersion: 2,
    language: params.language,
    viewFormat: params.viewFormat,
    choiceKey: params.choiceKey,
    agreementNo: params.agreementNo,
    ...(salaryNum > 0
      ? {
          monthlySalary: salaryNum,
          downpayment60Amount: Math.round(salaryNum * 0.6),
          monthly23Amount: Math.round(salaryNum * 0.23),
        }
      : {}),
    signatureMode: params.signatureMode,
    ...(params.typedSignature ? { typedSignature: params.typedSignature } : {}),
    agreedCheck: params.agreedCheck,
    signedTimestamp: params.signedTimestamp,
    fields: {
      fullName: params.fullName,
      agreementNo: params.agreementNo,
      email: params.email,
      phone: params.phone,
      cbeAccountNo: params.cbeAccountNo,
      cbeAccountHolderName: params.cbeAccountHolderName,
      telebirrPhone: params.telebirrPhone,
      abyssiniaAccount: params.abyssiniaAccount,
      signedDate: params.signedDate,
    },
    adorBankAccounts: ADOR_CONTRACT_BANK_ACCOUNTS,
    texts: pickSnapshotTexts(modalTexts),
    sections: {
      section1: mapSection(AGREEMENT_SECTIONS.section1.clauses),
      section2: mapSection(AGREEMENT_SECTIONS.section2.clauses),
      section3: mapSection(AGREEMENT_SECTIONS.section3.clauses),
      section4: mapSection(AGREEMENT_SECTIONS.section4.clauses),
      section5: mapSection(AGREEMENT_SECTIONS.section5.clauses),
      section6: mapSection(AGREEMENT_SECTIONS.section6.clauses),
    },
  };
}

function resolveEffectiveSnapshot(
  payload: SignedAgreementPayload,
  overrides?: {
    language?: SupportedLanguage;
    viewFormat?: 'clean' | 'bilingual';
  }
): SignedContractSnapshot {
  const existing = payload.signedContractSnapshot;
  if (
    existing &&
    existing.sections &&
    existing.texts &&
    existing.fields &&
    Array.isArray(existing.sections.section2) &&
    existing.sections.section2.length >= 17
  ) {
    return {
      ...existing,
      fields: {
        ...existing.fields,
        fullName: existing.fields.fullName || payload.fullName || '',
        agreementNo: existing.fields.agreementNo || existing.agreementNo || payload.agreementNo || '',
        email: existing.fields.email || payload.email || '',
        phone: existing.fields.phone || payload.phone || '',
        cbeAccountNo: existing.fields.cbeAccountNo || payload.cbeAccountNo || '',
        cbeAccountHolderName: existing.fields.cbeAccountHolderName || payload.cbeAccountHolderName || '',
        telebirrPhone: existing.fields.telebirrPhone || payload.telebirrPhone || '',
        abyssiniaAccount: existing.fields.abyssiniaAccount || payload.abyssiniaAccount || '',
        signedDate: existing.fields.signedDate || payload.signedDate || '',
      },
      adorBankAccounts:
        Array.isArray(existing.adorBankAccounts) && existing.adorBankAccounts.length > 0
          ? existing.adorBankAccounts
          : ADOR_CONTRACT_BANK_ACCOUNTS,
    };
  }

  const lang = overrides?.language || payload.language || 'en';
  const modalTexts = getLocalizedAgreementModalTexts(lang);
  const agreementNo =
    payload.agreementNo ||
    (payload.choiceKey === '60_percent_first_month' ? modalTexts.agreement2Label : modalTexts.agreement1Label);

  return buildFrozenContractSnapshot({
    language: lang,
    viewFormat: overrides?.viewFormat || payload.viewFormat || 'bilingual',
    choiceKey: payload.choiceKey === '60_percent_first_month' ? '60_percent_first_month' : '23_percent_monthly',
    agreementNo,
    monthlySalary: payload.monthlySalary,
    signatureMode: payload.signatureMode || 'draw',
    typedSignature: payload.typedSignature,
    agreedCheck: true,
    signedTimestamp: payload.signedTimestamp || 0,
    fullName: payload.fullName || '',
    email: payload.email || '',
    phone: payload.phone || '',
    cbeAccountNo: payload.cbeAccountNo || '',
    cbeAccountHolderName: payload.cbeAccountHolderName || '',
    telebirrPhone: payload.telebirrPhone || '',
    abyssiniaAccount: payload.abyssiniaAccount || '',
    signedDate: payload.signedDate || '',
  });
}

export function buildPrintableContractHtmlFromPayload(
  payload: SignedAgreementPayload,
  overrides?: {
    language?: SupportedLanguage;
    viewFormat?: 'clean' | 'bilingual';
    signatureDataUrlOverride?: string;
    contractStatusOverride?: 'pending_review' | 'approved' | 'rejected';
  }
): string {
  const snap = resolveEffectiveSnapshot(payload, overrides);
  const texts = snap.texts || {};
  const isBilingual = snap.viewFormat === 'bilingual';
  const rawSig = overrides?.signatureDataUrlOverride ?? payload.signatureDataUrl ?? '';
  const safeSigSrc = isSafeContractAssetUrl(resolveContractAssetDisplayUrl(rawSig))
    ? resolveContractAssetDisplayUrl(rawSig)
    : '';
  const hasRecordedSigOrFile = Boolean(String(rawSig || '').trim() || String(payload.contractPdfUrl || '').trim());
  const effectiveStatus = overrides?.contractStatusOverride || payload.contractStatus || 'pending_review';
  const statusLabel = !hasRecordedSigOrFile
    ? 'Not Yet Signed'
    : effectiveStatus === 'approved'
      ? 'Approved by Ador Admin'
      : effectiveStatus === 'rejected'
        ? 'Rejected (Re-Sign Required)'
        : 'Pending Admin Review';

  const signedDateVal = hasRecordedSigOrFile
    ? snap.fields.signedDate ||
      (snap.signedTimestamp ? new Date(snap.signedTimestamp).toISOString().split('T')[0] : 'Recorded')
    : 'Not Yet Signed';
  const signedTsVal = !hasRecordedSigOrFile
    ? 'Not Yet Signed'
    : snap.signedTimestamp
      ? new Date(snap.signedTimestamp).toLocaleString()
      : snap.fields.signedDate || 'Recorded';

  const modalTexts = getLocalizedAgreementModalTexts(snap.language);
  const renderSectionClausesHtml = (clauses: SignedContractSnapshot['sections']['section2']) =>
    clauses
      .map((c) => {
        const sec =
          isBilingual && c.secondary
            ? `<p class="sec">${escapeContractHtml(c.secondary)}</p>`
            : '';
        return `<div class="clause"><p class="prim">${c.number ? `<strong>${escapeContractHtml(c.number)}</strong> ` : ''}${escapeContractHtml(c.primary)}</p>${sec}</div>`;
      })
      .join('');

  const c11 = snap.sections.section1[0];
  const c41 = snap.sections.section4[0];
  const c42 = snap.sections.section4[1];
  const c43 = snap.sections.section4[2];
  const c61 = snap.sections.section6[0];
  const c62 = snap.sections.section6[1];
  const is23 = snap.choiceKey === '23_percent_monthly';
  const is60 = snap.choiceKey === '60_percent_first_month';
  const salaryNum = Number(snap.monthlySalary || payload.monthlySalary || 0);
  const fee60 = snap.downpayment60Amount || (salaryNum > 0 ? Math.round(salaryNum * 0.6) : 0);
  const fee23 = snap.monthly23Amount || (salaryNum > 0 ? Math.round(salaryNum * 0.23) : 0);

  const pageHeader = `
    <div class="doc-hdr">
      <div class="logo-pill">
        <img src="/ador-logo.svg" alt="Ador Logo" onerror="this.onerror=null;this.src='/ador-logo.png';" />
        <span>Ador Tutorial Center</span>
      </div>
      <div class="brand">${escapeContractHtml(texts.docAcademyBrand || modalTexts.docAcademyBrand)}</div>
      <div class="sub">${escapeContractHtml(texts.docAcademyBrandSub || modalTexts.docAcademyBrandSub)}</div>
      <div class="meta">www.adortutorial.com &bull; Info@adortutorial.com &bull; +251912629431 &bull; @ADORTUTORS / t.me/ADORTUTOR</div>
    </div>
  `;
  const pageFooter = (pg: number) => `
    <div class="doc-ftr">
      <span>Ador Tutorial Center | Addis Ababa | Adama | Bishoftu | Hawassa | Bahir Dar | Gonder</span>
      <span>${escapeContractHtml(modalTexts.pageIndicator(pg, 6))}</span>
    </div>
  `;

  return `<!DOCTYPE html>
<html lang="${escapeContractHtml(snap.language)}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeContractHtml(texts.docHeaderTitle || modalTexts.docHeaderTitle)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Georgia, serif; color: #004AAD; background: #FFFFFF; margin: 0; padding: 18px; }
    .page { max-width: 820px; margin: 0 auto 22px auto; border: 2px solid #004AAD; border-radius: 14px; padding: 24px; background: #FFFFFF; page-break-after: always; }
    .page:last-child { page-break-after: auto; }
    .doc-hdr { text-align: center; border-bottom: 2px solid #004AAD; padding-bottom: 12px; margin-bottom: 14px; }
    .logo-pill { display: inline-flex; align-items: center; gap: 8px; border: 2px solid #004AAD; border-radius: 8px; padding: 4px 12px; background: #FFFFFF; margin-bottom: 8px; font-family: system-ui, -apple-system, sans-serif; font-weight: 800; font-size: 12px; color: #004AAD; }
    .logo-pill img { width: 22px; height: 22px; object-fit: contain; }
    .brand { font-weight: 900; font-size: 16px; line-height: 1.3; }
    .sub { font-weight: 800; font-size: 12px; margin-top: 2px; }
    .meta { font-size: 10px; font-weight: 700; margin-top: 8px; padding-top: 6px; border-top: 1px solid #004AAD; }
    .summary-card { border: 2px solid #004AAD; border-radius: 12px; background: #004AAD; color: #FFFFFF; padding: 14px; margin-bottom: 14px; font-family: system-ui, -apple-system, sans-serif; }
    .summary-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
    .summary-status { background: #FFFFFF; color: #004AAD; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 900; text-transform: uppercase; }
    .summary-inner { background: #FFFFFF; color: #004AAD; border-radius: 10px; padding: 12px; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; font-size: 11px; }
    .sec-badge { display: inline-block; background: #004AAD; color: #FFFFFF; padding: 6px 12px; border-radius: 6px; font-weight: 800; font-size: 12px; margin: 10px 0; font-family: system-ui, -apple-system, sans-serif; }
    .blue-card { background: #004AAD; color: #FFFFFF; border-radius: 12px; padding: 14px; margin: 10px 0; border: 1.5px solid #004AAD; }
    .blue-card .prim { color: #FFFFFF; margin: 0; font-size: 12px; font-weight: 700; line-height: 1.5; }
    .blue-card .sec { color: #FFFFFF; margin: 4px 0 0 0; font-size: 11px; font-style: italic; line-height: 1.4; }
    .clause { border-top: 1px solid #004AAD; padding-top: 8px; margin-top: 8px; }
    .clause:first-child { border-top: 0; margin-top: 0; padding-top: 0; }
    .prim { margin: 0; font-size: 12px; font-weight: 700; line-height: 1.5; color: #004AAD; }
    .sec { margin: 4px 0 0 0; font-size: 11px; font-style: italic; line-height: 1.4; color: #004AAD; }
    .plans-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 12px 0; }
    .plan-card { border: 2px solid #004AAD; border-radius: 12px; padding: 14px; background: #FFFFFF; color: #004AAD; }
    .plan-card.selected { background: #004AAD; color: #FFFFFF; }
    .plan-card.selected .prim, .plan-card.selected .sec { color: #FFFFFF; }
    .plan-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 8px; font-family: system-ui, -apple-system, sans-serif; font-weight: 900; font-size: 13px; }
    .sel-pill { background: #FFFFFF; color: #004AAD; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 900; text-transform: uppercase; }
    .example-box { background: #FFFFFF; color: #004AAD; border: 1.5px solid #004AAD; border-radius: 8px; padding: 8px 10px; margin-top: 10px; font-size: 11px; font-weight: 700; }
    .sig-panel { background: #004AAD; color: #FFFFFF; border-radius: 14px; padding: 16px; margin-top: 12px; font-family: system-ui, -apple-system, sans-serif; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 12px; margin-top: 10px; }
    .box { background: #FFFFFF; color: #004AAD; border: 1.5px solid #004AAD; border-radius: 8px; padding: 8px 10px; }
    .lbl { font-size: 10px; font-weight: 800; text-transform: uppercase; opacity: 0.85; }
    .val { font-size: 12px; font-weight: 800; margin-top: 2px; word-break: break-word; }
    .consent-row { margin-top: 10px; padding: 10px; border: 1.5px solid #FFFFFF; border-radius: 8px; font-size: 11px; font-weight: 700; color: #FFFFFF; }
    .share-box { margin-top: 14px; padding: 12px; border: 2px solid #004AAD; border-radius: 10px; text-align: center; font-family: system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 700; }
    .doc-ftr { border-top: 2px solid #004AAD; margin-top: 18px; padding-top: 8px; display: flex; justify-content: space-between; font-size: 10px; font-weight: 700; font-family: system-ui, -apple-system, sans-serif; }
    @media print { body { padding: 0; } .page { border: 2px solid #004AAD; margin: 0 auto 10px auto; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <section class="page">
    ${pageHeader}
    <div class="summary-card">
      <div class="summary-top">
        <div>
          <div style="font-size:10px;font-weight:900;text-transform:uppercase;opacity:0.85;">Selected Payment Option</div>
          <div style="font-size:14px;font-weight:900;">${escapeContractHtml(
            is60
              ? 'Option 2 — 60% First-Month Advance Placement Agreement'
              : 'Option 1 — 23% Monthly Placement Service Agreement'
          )}</div>
        </div>
        <span class="summary-status">${escapeContractHtml(statusLabel)}</span>
      </div>
      <div class="summary-inner">
        <div class="summary-grid">
          <div><div class="lbl">Tutor Name</div><div class="val">${escapeContractHtml(snap.fields.fullName || 'N/A')}</div></div>
          <div><div class="lbl">Contact</div><div class="val">${escapeContractHtml(snap.fields.phone || '—')}</div></div>
          <div><div class="lbl">Signed Date</div><div class="val">${escapeContractHtml(signedDateVal)}</div></div>
          <div><div class="lbl">Timestamp</div><div class="val">${escapeContractHtml(signedTsVal)}</div></div>
        </div>
      </div>
    </div>
    <div style="text-align:center;margin:10px 0;">
      <div class="sec-badge">${escapeContractHtml(texts.legalAgreementBadge || modalTexts.legalAgreementBadge)}</div>
      <div style="font-size:12px;font-weight:800;">${escapeContractHtml(texts.docWarningNotice || modalTexts.docWarningNotice)}</div>
    </div>
    ${
      c11
        ? `<div class="blue-card">
            <p class="prim">${escapeContractHtml(c11.primary)}</p>
            ${isBilingual && c11.secondary ? `<p class="sec">${escapeContractHtml(c11.secondary)}</p>` : ''}
            <p style="margin:8px 0 0 0;padding-top:6px;border-top:1px solid #FFFFFF;font-size:11px;font-weight:800;color:#FFFFFF;">
              ${escapeContractHtml(texts.selectedLabel || modalTexts.selectedLabel)}: <span style="text-decoration:underline;">${escapeContractHtml(snap.agreementNo)}</span>
            </p>
          </div>`
        : ''
    }
    <div class="sec-badge">${escapeContractHtml(texts.sec2Title || modalTexts.sec2Title)}</div>
    ${renderSectionClausesHtml(snap.sections.section2.slice(0, 8))}
    ${pageFooter(1)}
  </section>

  <section class="page">
    ${pageHeader}
    <div class="sec-badge">${escapeContractHtml(texts.sec2Title || modalTexts.sec2Title)} (2.9 – 2.16)</div>
    ${renderSectionClausesHtml(snap.sections.section2.slice(8, 16))}
    ${pageFooter(2)}
  </section>

  <section class="page">
    ${pageHeader}
    <div style="border:2px solid #004AAD;border-radius:10px;padding:12px;">
      ${renderSectionClausesHtml(snap.sections.section2.slice(16, 17))}
    </div>
    <div class="sec-badge">${escapeContractHtml(texts.sec3Title || modalTexts.sec3Title)}</div>
    ${renderSectionClausesHtml(snap.sections.section3)}
    ${pageFooter(3)}
  </section>

  <section class="page">
    ${pageHeader}
    <div class="sec-badge">${escapeContractHtml(texts.sec4Title || modalTexts.sec4Title)}</div>
    ${
      c41
        ? `<div class="blue-card">
            <p class="prim">${c41.number ? `${escapeContractHtml(c41.number)} ` : ''}${escapeContractHtml(c41.primary)}</p>
            ${isBilingual && c41.secondary ? `<p class="sec">${escapeContractHtml(c41.secondary)}</p>` : ''}
          </div>`
        : ''
    }
    <div class="plans-grid">
      <div class="plan-card ${is23 ? 'selected' : ''}">
        <div class="plan-head">
          <span>${escapeContractHtml(texts.plan1Header || modalTexts.plan1Header)}</span>
          ${is23 ? `<span class="sel-pill">${escapeContractHtml(texts.selectedLabel || modalTexts.selectedLabel)}</span>` : ''}
        </div>
        ${
          c42
            ? `<p class="prim">${escapeContractHtml(c42.primary)}</p>${
                isBilingual && c42.secondary ? `<p class="sec">${escapeContractHtml(c42.secondary)}</p>` : ''
              }`
            : ''
        }
        <div class="example-box">
          <div>${escapeContractHtml(texts.plan1ExampleLabel || modalTexts.plan1ExampleLabel)}</div>
          <div style="margin-top:3px;font-weight:600;">${escapeContractHtml(texts.plan1ExampleText || modalTexts.plan1ExampleText)}</div>
          ${
            salaryNum > 0
              ? `<div style="margin-top:4px;border-top:1px solid #004AAD;padding-top:4px;">Placement Fee: ${salaryNum.toLocaleString()} ETB/mo &rarr; 23% Tier: ${fee23.toLocaleString()} ETB/mo</div>`
              : ''
          }
        </div>
      </div>
      <div class="plan-card ${is60 ? 'selected' : ''}">
        <div class="plan-head">
          <span>${escapeContractHtml(texts.plan2Header || modalTexts.plan2Header)}</span>
          ${is60 ? `<span class="sel-pill">${escapeContractHtml(texts.selectedLabel || modalTexts.selectedLabel)}</span>` : ''}
        </div>
        ${
          c43
            ? `<p class="prim">${escapeContractHtml(c43.primary)}</p>${
                isBilingual && c43.secondary ? `<p class="sec">${escapeContractHtml(c43.secondary)}</p>` : ''
              }`
            : ''
        }
        <div class="example-box">
          <div>${escapeContractHtml(texts.plan2ExampleLabel || modalTexts.plan2ExampleLabel)}</div>
          <div style="margin-top:3px;font-weight:600;">${escapeContractHtml(texts.plan2ExampleText || modalTexts.plan2ExampleText)}</div>
          ${
            salaryNum > 0
              ? `<div style="margin-top:4px;border-top:1px solid #004AAD;padding-top:4px;">Placement Fee: ${salaryNum.toLocaleString()} ETB/mo &rarr; 60% Tier: ${fee60.toLocaleString()} ETB</div>`
              : ''
          }
        </div>
      </div>
    </div>
    ${renderSectionClausesHtml(snap.sections.section4.slice(3))}
    <div class="blue-card" style="font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:800;">
      &check; ${escapeContractHtml(texts.paymentNoticeBanner || modalTexts.paymentNoticeBanner)}
    </div>
    ${pageFooter(4)}
  </section>

  <section class="page">
    ${pageHeader}
    <div class="sec-badge">${escapeContractHtml(texts.sec5Title || modalTexts.sec5Title)}</div>
    ${renderSectionClausesHtml(snap.sections.section5)}
    ${pageFooter(5)}
  </section>

  <section class="page">
    ${pageHeader}
    <div class="sec-badge">${escapeContractHtml(texts.sec6Title || modalTexts.sec6Title)}</div>
    ${
      c61
        ? `<div class="blue-card">
            <p class="prim">${c61.number ? `${escapeContractHtml(c61.number)} ` : ''}${escapeContractHtml(c61.primary)}</p>
            ${isBilingual && c61.secondary ? `<p class="sec">${escapeContractHtml(c61.secondary)}</p>` : ''}
          </div>`
        : ''
    }
    ${
      c62
        ? `<div style="margin:10px 0;"><p class="prim">${c62.number ? `${escapeContractHtml(c62.number)} ` : ''}${escapeContractHtml(c62.primary)}</p>${
            isBilingual && c62.secondary ? `<p class="sec">${escapeContractHtml(c62.secondary)}</p>` : ''
          }</div>`
        : ''
    }
    <div class="sig-panel">
      <div style="border-bottom:1px solid #FFFFFF;padding-bottom:6px;">
        <div style="font-size:13px;font-weight:900;">${escapeContractHtml(texts.signatureSectionTitle || modalTexts.signatureSectionTitle)} <span style="font-weight:400;font-size:11px;">${escapeContractHtml(texts.eachInfoRecent || modalTexts.eachInfoRecent)}</span></div>
      </div>
      <div class="grid">
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldFullName || modalTexts.fieldFullName)}</div><div class="val">${escapeContractHtml(snap.fields.fullName || 'N/A')}</div></div>
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldPaymentAgreementNo || modalTexts.fieldPaymentAgreementNo)}</div><div class="val">${escapeContractHtml(snap.fields.agreementNo || snap.agreementNo)}</div></div>
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldEmail || modalTexts.fieldEmail)}</div><div class="val">${escapeContractHtml(snap.fields.email || 'N/A')}</div></div>
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldPhone || modalTexts.fieldPhone)}</div><div class="val">${escapeContractHtml(snap.fields.phone || 'N/A')}</div></div>
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldCbeAccountNo || modalTexts.fieldCbeAccountNo)}</div><div class="val">${escapeContractHtml(snap.fields.cbeAccountNo || 'Not provided')}</div></div>
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldCbeHolderName || modalTexts.fieldCbeHolderName)}</div><div class="val">${escapeContractHtml(snap.fields.cbeAccountHolderName || 'Not provided')}</div></div>
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldTelebirrOptional || modalTexts.fieldTelebirrOptional)}</div><div class="val">${escapeContractHtml(snap.fields.telebirrPhone || 'Not provided (Optional)')}</div></div>
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldAbyssiniaOptional || modalTexts.fieldAbyssiniaOptional)}</div><div class="val">${escapeContractHtml(snap.fields.abyssiniaAccount || 'Not provided (Optional)')}</div></div>
        <div class="box"><div class="lbl">${escapeContractHtml(texts.fieldDateOfSigning || modalTexts.fieldDateOfSigning)}</div><div class="val">${escapeContractHtml(signedDateVal)}</div></div>
        <div class="box"><div class="lbl">Contract Status &amp; Timestamp</div><div class="val">${escapeContractHtml(statusLabel)}${hasRecordedSigOrFile ? ` • ${escapeContractHtml(signedTsVal)}` : ''}</div></div>
        <div class="box" style="grid-column:span 2;">
          <div class="lbl">Official Ador Tutorial Center Bank Transfer Accounts${salaryNum > 0 ? ` (Placement Fee: ${salaryNum.toLocaleString()} ETB/mo • ${is60 ? `60%: ${fee60.toLocaleString()} ETB` : `23%: ${fee23.toLocaleString()} ETB/mo`})` : ''}</div>
          <div class="val" style="font-size:11px;line-height:1.5;">
            ${snap.adorBankAccounts.map((b) => `<div><strong>${escapeContractHtml(b.label)}:</strong> ${escapeContractHtml(b.value)}</div>`).join('')}
          </div>
        </div>
        <div class="box" style="grid-column:span 2;">
          <div class="lbl">${escapeContractHtml(texts.signatureLabel || modalTexts.signatureLabel)} (${snap.signatureMode === 'type' ? 'Typed Digital Signature' : 'Handwritten Signature'})</div>
          <div class="val" style="padding-top:6px;">
            ${
              safeSigSrc
                ? `<img src="${escapeContractHtml(safeSigSrc)}" alt="Signature" style="max-height:68px;max-width:100%;object-fit:contain;" />`
                : 'NOT YET SIGNED — NO SIGNATURE RECORDED'
            }
          </div>
        </div>
      </div>
      <div class="consent-row">
        ${hasRecordedSigOrFile ? '&#9745;' : '&#9744;'} ${escapeContractHtml(texts.consentCheckbox || modalTexts.consentCheckbox)}
      </div>
    </div>
    <div class="share-box">
      <div>Ador Tutorial Center — አዶር ቲዩቶሪያል ሴንተር | www.adortutorial.com | Info@adortutorial.com | +251912629431</div>
      <div style="margin-top:3px;">${escapeContractHtml(texts.shareBannerText || modalTexts.shareBannerText)}</div>
      <div style="margin-top:3px;font-family:monospace;">Telegram: @ADORTUTORS | https://t.me/ADORTUTOR | www.adortutorial.com</div>
    </div>
    ${pageFooter(6)}
  </section>
</body>
</html>`;
}

interface GeneratedContractPdfResult {
  blob: Blob;
  signatureEmbedded: boolean;
  isSigned: boolean;
}

async function buildSignedContractPdfDocument(
  payload: SignedAgreementPayload
): Promise<GeneratedContractPdfResult | null> {
  try {
    const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
    const pdfDoc = await PDFDocument.create();
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const times = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const timesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const timesItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

    const royalBlue = rgb(0, 74 / 255, 173 / 255);
    const white = rgb(1, 1, 1);

    const PAGE_W = 595.28;
    const PAGE_H = 841.89;
    const MARGIN = 26;
    const FRAME_PAD = 14;
    const INNER_X = MARGIN + FRAME_PAD;
    const INNER_W = PAGE_W - INNER_X * 2;
    const BOTTOM_LIMIT = 56;

    const snap = resolveEffectiveSnapshot(payload);
    const texts = snap.texts || {};
    const modalTexts = getLocalizedAgreementModalTexts(snap.language);
    const isBilingual = snap.viewFormat === 'bilingual';
    const is23 = snap.choiceKey === '23_percent_monthly';
    const is60 = snap.choiceKey === '60_percent_first_month';
    const salaryNum = Number(snap.monthlySalary || payload.monthlySalary || 0);
    const fee60 = snap.downpayment60Amount || (salaryNum > 0 ? Math.round(salaryNum * 0.6) : 0);
    const fee23 = snap.monthly23Amount || (salaryNum > 0 ? Math.round(salaryNum * 0.23) : 0);

    const rawSigUrl = String(payload.signatureDataUrl || '').trim();
    const rawStoredPdf = String(payload.contractPdfUrl || '').trim();
    const hasRecordedSignatureOrFile = Boolean(rawSigUrl || rawStoredPdf);
    const resolvedSig = rawSigUrl ? await resolveImageUrlToEmbeddedBytes(rawSigUrl) : null;
    let embeddedSigImg: any = null;
    let signatureEmbedded = false;
    if (resolvedSig) {
      try {
        embeddedSigImg =
          resolvedSig.format === 'jpg'
            ? await pdfDoc.embedJpg(resolvedSig.bytes)
            : await pdfDoc.embedPng(resolvedSig.bytes);
      } catch {
        embeddedSigImg = null;
      }
    }

    let embeddedLogoImg: any = null;
    for (const logoPath of ['/ador-logo.png', '/ador-logo.svg']) {
      const logoRes = await resolveImageUrlToEmbeddedBytes(logoPath).catch(() => null);
      if (logoRes) {
        try {
          embeddedLogoImg =
            logoRes.format === 'jpg'
              ? await pdfDoc.embedJpg(logoRes.bytes)
              : await pdfDoc.embedPng(logoRes.bytes);
          break;
        } catch {
          embeddedLogoImg = null;
        }
      }
    }

    const effectiveStatus = payload.contractStatus || 'pending_review';
    const statusLabel = !hasRecordedSignatureOrFile
      ? 'NOT YET SIGNED'
      : effectiveStatus === 'approved'
        ? 'APPROVED BY ADOR ADMIN'
        : effectiveStatus === 'rejected'
          ? 'REJECTED (RE-SIGN REQUIRED)'
          : 'PENDING ADMIN REVIEW';

    const signedDateText = !hasRecordedSignatureOrFile
      ? 'Not Yet Signed'
      : snap.fields.signedDate ||
        (snap.signedTimestamp ? new Date(snap.signedTimestamp).toISOString().split('T')[0] : 'Recorded');

    const signedTimestampText = !hasRecordedSignatureOrFile
      ? 'Not Yet Signed'
      : snap.signedTimestamp
        ? new Date(snap.signedTimestamp).toLocaleString()
        : snap.fields.signedDate || 'Recorded';

    const getFont = (opts: { bold?: boolean; italic?: boolean; serif?: boolean }) => {
      if (opts.serif) {
        if (opts.bold) return timesBold;
        if (opts.italic) return timesItalic;
        return times;
      }
      return opts.bold ? helveticaBold : helvetica;
    };

    const measureWidthSafe = (text: string, font: any, size: number): number => {
      const norm = normalizeWinAnsiText(text);
      if (!hasNonWinAnsiChar(norm)) {
        try {
          return font.widthOfTextAtSize(norm, size);
        } catch {
          // Fall through
        }
      }
      return norm.length * size * 0.58;
    };

    const wrapLinesSafe = (
      text: string,
      maxWidth: number,
      size: number,
      opts: { bold?: boolean; italic?: boolean; serif?: boolean } = {}
    ): string[] => {
      const clean = normalizeWinAnsiText(text).replace(/\s+/g, ' ').trim();
      if (!clean) return [];
      const font = getFont(opts);
      const words = clean.split(' ');
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        const cand = current ? `${current} ${word}` : word;
        if (measureWidthSafe(cand, font, size) <= maxWidth) {
          current = cand;
        } else {
          if (current) lines.push(current);
          if (measureWidthSafe(word, font, size) > maxWidth) {
            let part = '';
            for (const ch of word) {
              if (measureWidthSafe(part + ch, font, size) <= maxWidth) {
                part += ch;
              } else {
                if (part) lines.push(part);
                part = ch;
              }
            }
            current = part;
          } else {
            current = word;
          }
        }
      }
      if (current) lines.push(current);
      return lines;
    };

    const drawTextLine = async (
      page: any,
      text: string,
      x: number,
      y: number,
      size: number,
      opts: {
        bold?: boolean;
        italic?: boolean;
        serif?: boolean;
        invertedWhite?: boolean;
        maxWidth?: number;
        align?: 'left' | 'center';
      } = {}
    ) => {
      const norm = normalizeWinAnsiText(text);
      if (!norm) return;
      const font = getFont(opts);
      const color = opts.invertedWhite ? white : royalBlue;

      if (!hasNonWinAnsiChar(norm)) {
        try {
          let drawX = x;
          const tw = font.widthOfTextAtSize(norm, size);
          if (opts.align === 'center' && opts.maxWidth) {
            drawX = x + Math.max(0, (opts.maxWidth - tw) / 2);
          }
          page.drawText(norm, { x: drawX, y, size, font, color });
          return;
        } catch {
          // Fall through to rasterization
        }
      }

      const raster = await rasterizeUnicodeLineToPng(norm, size, {
        bold: opts.bold,
        italic: opts.italic,
        serif: opts.serif,
        invertedWhite: opts.invertedWhite,
      });
      if (raster) {
        const pngImg = await pdfDoc.embedPng(raster.bytes);
        const fitScale = opts.maxWidth && raster.widthPt > opts.maxWidth ? opts.maxWidth / raster.widthPt : 1;
        const finalW = raster.widthPt * fitScale;
        const finalH = raster.heightPt * fitScale;
        const drawX =
          opts.align === 'center' && opts.maxWidth ? x + Math.max(0, (opts.maxWidth - finalW) / 2) : x;
        page.drawImage(pngImg, {
          x: drawX,
          y: y - 2.5,
          width: finalW,
          height: finalH,
        });
      } else {
        const fallback = sanitizePdfLatin(norm) || ' ';
        page.drawText(fallback, { x, y, size, font, color });
      }
    };

    const createdPages: any[] = [];
    let currentPage: any = null;
    let cursorY = 0;

    const startNewPage = async (): Promise<void> => {
      const pg = pdfDoc.addPage([PAGE_W, PAGE_H]);
      createdPages.push(pg);
      currentPage = pg;

      // Outer white canvas + Royal Blue 2pt frame
      pg.drawRectangle({
        x: MARGIN,
        y: MARGIN,
        width: PAGE_W - MARGIN * 2,
        height: PAGE_H - MARGIN * 2,
        color: white,
        borderColor: royalBlue,
        borderWidth: 1.8,
      });

      // Header Pill Box ("Ador Tutorial Center" + Logo)
      let y = PAGE_H - MARGIN - 12;
      const pillW = 152;
      const pillH = 20;
      const pillX = (PAGE_W - pillW) / 2;
      pg.drawRectangle({
        x: pillX,
        y: y - pillH,
        width: pillW,
        height: pillH,
        color: white,
        borderColor: royalBlue,
        borderWidth: 1.3,
      });
      if (embeddedLogoImg) {
        pg.drawImage(embeddedLogoImg, { x: pillX + 8, y: y - pillH + 3, width: 14, height: 14 });
      }
      await drawTextLine(pg, 'Ador Tutorial Center', pillX + (embeddedLogoImg ? 26 : 12), y - 13.5, 9, {
        bold: true,
      });
      y -= pillH + 10;

      // Academy Brand Title & Sub
      const brandLines = wrapLinesSafe(
        texts.docAcademyBrand || modalTexts.docAcademyBrand,
        INNER_W,
        10.5,
        { bold: true, serif: true }
      );
      for (const bl of brandLines) {
        await drawTextLine(pg, bl, INNER_X, y, 10.5, {
          bold: true,
          serif: true,
          maxWidth: INNER_W,
          align: 'center',
        });
        y -= 13;
      }

      const subLines = wrapLinesSafe(
        texts.docAcademyBrandSub || modalTexts.docAcademyBrandSub,
        INNER_W,
        8.2,
        { bold: true }
      );
      for (const sl of subLines) {
        await drawTextLine(pg, sl, INNER_X, y, 8.2, {
          bold: true,
          maxWidth: INNER_W,
          align: 'center',
        });
        y -= 10.5;
      }

      y -= 2;
      pg.drawLine({
        start: { x: INNER_X + 20, y: y + 4 },
        end: { x: PAGE_W - INNER_X - 20, y: y + 4 },
        thickness: 0.7,
        color: royalBlue,
      });
      y -= 6;
      await drawTextLine(
        pg,
        'www.adortutorial.com  •  Info@adortutorial.com  •  +251912629431  •  @ADORTUTORS / t.me/ADORTUTOR',
        INNER_X,
        y,
        7.5,
        { bold: true, maxWidth: INNER_W, align: 'center' }
      );
      y -= 8;
      pg.drawLine({
        start: { x: INNER_X, y },
        end: { x: PAGE_W - INNER_X, y },
        thickness: 1.5,
        color: royalBlue,
      });
      cursorY = y - 12;
    };

    const ensureSpace = async (neededH: number): Promise<void> => {
      if (!currentPage || cursorY - neededH < BOTTOM_LIMIT) {
        await startNewPage();
      }
    };

    const drawSectionBadge = async (title: string): Promise<void> => {
      const lines = wrapLinesSafe(title, INNER_W - 20, 9.2, { bold: true });
      const badgeH = lines.length * 12 + 10;
      await ensureSpace(badgeH + 6);
      const badgeW = Math.min(
        INNER_W,
        Math.max(150, ...lines.map((l) => measureWidthSafe(l, helveticaBold, 9.2) + 22))
      );
      currentPage.drawRectangle({
        x: INNER_X,
        y: cursorY - badgeH,
        width: badgeW,
        height: badgeH,
        color: royalBlue,
      });
      let ty = cursorY - 12.5;
      for (const line of lines) {
        await drawTextLine(currentPage, line, INNER_X + 10, ty, 9.2, { bold: true, invertedWhite: true });
        ty -= 12;
      }
      cursorY -= badgeH + 8;
    };

    const drawHighlightBlueCard = async (
      primaryText: string,
      secondaryText?: string,
      footerText?: string
    ): Promise<void> => {
      const primLines = wrapLinesSafe(primaryText, INNER_W - 20, 8.8, { bold: true, serif: true });
      const secLines =
        isBilingual && secondaryText
          ? wrapLinesSafe(secondaryText, INNER_W - 20, 8, { italic: true, serif: true })
          : [];
      const ftrLines = footerText ? wrapLinesSafe(footerText, INNER_W - 20, 8.2, { bold: true }) : [];
      const boxH =
        12 +
        primLines.length * 11.5 +
        (secLines.length > 0 ? 4 + secLines.length * 10.5 : 0) +
        (ftrLines.length > 0 ? 8 + ftrLines.length * 11 : 0) +
        6;
      await ensureSpace(boxH + 6);
      currentPage.drawRectangle({
        x: INNER_X,
        y: cursorY - boxH,
        width: INNER_W,
        height: boxH,
        color: royalBlue,
        borderColor: royalBlue,
        borderWidth: 1,
      });
      let ty = cursorY - 14;
      for (const pl of primLines) {
        await drawTextLine(currentPage, pl, INNER_X + 10, ty, 8.8, {
          bold: true,
          serif: true,
          invertedWhite: true,
        });
        ty -= 11.5;
      }
      if (secLines.length > 0) {
        ty -= 3;
        for (const sl of secLines) {
          await drawTextLine(currentPage, sl, INNER_X + 10, ty, 8, {
            italic: true,
            serif: true,
            invertedWhite: true,
          });
          ty -= 10.5;
        }
      }
      if (ftrLines.length > 0) {
        ty -= 2;
        currentPage.drawLine({
          start: { x: INNER_X + 10, y: ty + 5 },
          end: { x: PAGE_W - INNER_X - 10, y: ty + 5 },
          thickness: 0.7,
          color: white,
        });
        ty -= 6;
        for (const fl of ftrLines) {
          await drawTextLine(currentPage, fl, INNER_X + 10, ty, 8.2, {
            bold: true,
            invertedWhite: true,
          });
          ty -= 11;
        }
      }
      cursorY -= boxH + 8;
    };

    const drawClauseRow = async (
      clause: { number?: string; primary: string; secondary?: string },
      withTopDivider = true
    ): Promise<void> => {
      const fullPrimary = clause.number ? `${clause.number} ${clause.primary}` : clause.primary;
      const primLines = wrapLinesSafe(fullPrimary, INNER_W, 8.7, { bold: true, serif: true });
      const secLines =
        isBilingual && clause.secondary
          ? wrapLinesSafe(clause.secondary, INNER_W, 7.9, { italic: true, serif: true })
          : [];
      const rowH = primLines.length * 11.2 + (secLines.length > 0 ? 3 + secLines.length * 10.2 : 0) + 8;
      await ensureSpace(rowH);

      if (withTopDivider) {
        currentPage.drawLine({
          start: { x: INNER_X, y: cursorY + 3 },
          end: { x: PAGE_W - INNER_X, y: cursorY + 3 },
          thickness: 0.55,
          color: royalBlue,
        });
      }
      let ty = cursorY - 7;
      for (const pl of primLines) {
        await drawTextLine(currentPage, pl, INNER_X, ty, 8.7, { bold: true, serif: true });
        ty -= 11.2;
      }
      if (secLines.length > 0) {
        ty -= 2;
        for (const sl of secLines) {
          await drawTextLine(currentPage, sl, INNER_X, ty, 7.9, { italic: true, serif: true });
          ty -= 10.2;
        }
      }
      cursorY = ty - 3;
    };

    // ================= PAGE 1 =================
    await startNewPage();

    // Top Summary & Signature Verification Card (Matches Modal Top Card)
    const sigBoxH = 44;
    const summaryInnerH = 82 + sigBoxH;
    const summaryBannerH = 34;
    const summaryTotalH = summaryBannerH + summaryInnerH + 10;
    await ensureSpace(summaryTotalH + 8);

    currentPage.drawRectangle({
      x: INNER_X,
      y: cursorY - summaryTotalH,
      width: INNER_W,
      height: summaryTotalH,
      color: royalBlue,
      borderColor: royalBlue,
      borderWidth: 1.5,
    });
    await drawTextLine(currentPage, 'SELECTED PAYMENT OPTION', INNER_X + 10, cursorY - 12, 7.2, {
      bold: true,
      invertedWhite: true,
    });
    const planTitle = is60
      ? 'Option 2 — 60% First-Month Advance Placement Agreement'
      : 'Option 1 — 23% Monthly Placement Service Agreement';
    await drawTextLine(currentPage, planTitle, INNER_X + 10, cursorY - 24, 9.5, {
      bold: true,
      invertedWhite: true,
      maxWidth: INNER_W - 140,
    });

    const badgeW = Math.min(130, measureWidthSafe(statusLabel, helveticaBold, 7.2) + 14);
    currentPage.drawRectangle({
      x: PAGE_W - INNER_X - 10 - badgeW,
      y: cursorY - 26,
      width: badgeW,
      height: 16,
      color: white,
    });
    await drawTextLine(
      currentPage,
      statusLabel,
      PAGE_W - INNER_X - 10 - badgeW,
      cursorY - 20.5,
      7.2,
      { bold: true, maxWidth: badgeW, align: 'center' }
    );

    const innerBoxY = cursorY - summaryBannerH - summaryInnerH - 4;
    currentPage.drawRectangle({
      x: INNER_X + 6,
      y: innerBoxY,
      width: INNER_W - 12,
      height: summaryInnerH,
      color: white,
      borderColor: white,
      borderWidth: 1,
    });

    const sColW = (INNER_W - 28) / 4;
    const summaryCols: Array<[string, string]> = [
      ['TUTOR NAME', snap.fields.fullName || 'N/A'],
      ['CONTACT', snap.fields.phone || '—'],
      ['SIGNED DATE', signedDateText],
      ['TIMESTAMP', signedTimestampText],
    ];
    for (let i = 0; i < summaryCols.length; i++) {
      const cx = INNER_X + 12 + i * sColW;
      await drawTextLine(currentPage, summaryCols[i][0], cx, innerBoxY + summaryInnerH - 12, 6.6, {
        bold: true,
      });
      const valLine = wrapLinesSafe(summaryCols[i][1], sColW - 6, 7.8, { bold: true })[0] || '—';
      await drawTextLine(currentPage, valLine, cx, innerBoxY + summaryInnerH - 23, 7.8, {
        bold: true,
      });
    }

    // Payout/Bank Summary Line inside Top Card
    const bankQuickSummary = `CBE: ${snap.fields.cbeAccountNo || 'Not provided'}  |  Telebirr: ${snap.fields.telebirrPhone || 'Not provided'}  |  BOA: ${snap.fields.abyssiniaAccount || 'Not provided'}`;
    await drawTextLine(currentPage, 'TUTOR BANK / PAYOUT DETAILS', INNER_X + 12, innerBoxY + summaryInnerH - 39, 6.6, {
      bold: true,
    });
    await drawTextLine(
      currentPage,
      wrapLinesSafe(bankQuickSummary, INNER_W - 24, 7.5, { bold: true })[0] || bankQuickSummary,
      INNER_X + 12,
      innerBoxY + summaryInnerH - 50,
      7.5,
      { bold: true }
    );

    await drawTextLine(
      currentPage,
      'TUTOR HANDWRITTEN / DIGITAL SIGNATURE',
      INNER_X + 12,
      innerBoxY + sigBoxH + 14,
      6.6,
      { bold: true }
    );
    currentPage.drawRectangle({
      x: INNER_X + 12,
      y: innerBoxY + 6,
      width: INNER_W - 24,
      height: sigBoxH,
      color: white,
      borderColor: royalBlue,
      borderWidth: 1.2,
    });
    if (embeddedSigImg) {
      const maxH = sigBoxH - 8;
      const maxW = 180;
      const ratio = embeddedSigImg.width / Math.max(1, embeddedSigImg.height);
      const sigW = Math.min(maxW, maxH * ratio);
      const sigH = sigW / ratio;
      currentPage.drawImage(embeddedSigImg, {
        x: INNER_X + 12 + (INNER_W - 24 - sigW) / 2,
        y: innerBoxY + 6 + (sigBoxH - sigH) / 2,
        width: sigW,
        height: sigH,
      });
      signatureEmbedded = true;
    } else {
      await drawTextLine(
        currentPage,
        hasRecordedSignatureOrFile
          ? `Digitally Signed by ${snap.fields.fullName || 'Tutor'}`
          : 'NOT YET SIGNED - NO TUTOR SIGNATURE RECORDED',
        INNER_X + 12,
        innerBoxY + 24,
        8,
        { bold: true, maxWidth: INNER_W - 24, align: 'center' }
      );
    }

    cursorY -= summaryTotalH + 10;

    // Legal Agreement Title Badge & Warning
    const legalBadgeText = texts.legalAgreementBadge || modalTexts.legalAgreementBadge;
    const lbW = Math.min(INNER_W, Math.max(220, measureWidthSafe(legalBadgeText, helveticaBold, 9.5) + 28));
    await ensureSpace(40);
    currentPage.drawRectangle({
      x: (PAGE_W - lbW) / 2,
      y: cursorY - 22,
      width: lbW,
      height: 22,
      color: royalBlue,
    });
    await drawTextLine(currentPage, legalBadgeText, (PAGE_W - lbW) / 2, cursorY - 14.5, 9.5, {
      bold: true,
      invertedWhite: true,
      maxWidth: lbW,
      align: 'center',
    });
    cursorY -= 32;

    const warnLines = wrapLinesSafe(
      texts.docWarningNotice || modalTexts.docWarningNotice,
      INNER_W,
      8.5,
      { bold: true }
    );
    for (const wl of warnLines) {
      await drawTextLine(currentPage, wl, INNER_X, cursorY, 8.5, {
        bold: true,
        maxWidth: INNER_W,
        align: 'center',
      });
      cursorY -= 11;
    }
    cursorY -= 4;

    // Clause 1.1 Solid Blue Card
    if (snap.sections.section1[0]) {
      const c11 = snap.sections.section1[0];
      await drawHighlightBlueCard(
        c11.primary,
        c11.secondary,
        `${texts.selectedLabel || modalTexts.selectedLabel}: ${snap.agreementNo}`
      );
    }

    await drawSectionBadge(texts.sec2Title || modalTexts.sec2Title);
    const s2Part1 = snap.sections.section2.slice(0, 8);
    for (let i = 0; i < s2Part1.length; i++) {
      await drawClauseRow(s2Part1[i], i > 0);
    }

    // ================= PAGE 2 =================
    await startNewPage();
    await drawSectionBadge(`${texts.sec2Title || modalTexts.sec2Title} (2.9 – 2.16)`);
    const s2Part2 = snap.sections.section2.slice(8, 16);
    for (let i = 0; i < s2Part2.length; i++) {
      await drawClauseRow(s2Part2[i], i > 0);
    }

    // ================= PAGE 3 =================
    await startNewPage();
    const c217 = snap.sections.section2[16];
    if (c217) {
      const c217Prim = wrapLinesSafe(`${c217.number} ${c217.primary}`, INNER_W - 20, 8.7, {
        bold: true,
        serif: true,
      });
      const c217Sec =
        isBilingual && c217.secondary
          ? wrapLinesSafe(c217.secondary, INNER_W - 20, 7.9, { italic: true, serif: true })
          : [];
      const boxH = 14 + c217Prim.length * 11.2 + (c217Sec.length > 0 ? 4 + c217Sec.length * 10.2 : 0) + 6;
      await ensureSpace(boxH + 8);
      currentPage.drawRectangle({
        x: INNER_X,
        y: cursorY - boxH,
        width: INNER_W,
        height: boxH,
        color: white,
        borderColor: royalBlue,
        borderWidth: 1.5,
      });
      let ty = cursorY - 14;
      for (const pl of c217Prim) {
        await drawTextLine(currentPage, pl, INNER_X + 10, ty, 8.7, { bold: true, serif: true });
        ty -= 11.2;
      }
      if (c217Sec.length > 0) {
        ty -= 2;
        for (const sl of c217Sec) {
          await drawTextLine(currentPage, sl, INNER_X + 10, ty, 7.9, { italic: true, serif: true });
          ty -= 10.2;
        }
      }
      cursorY -= boxH + 10;
    }

    await drawSectionBadge(texts.sec3Title || modalTexts.sec3Title);
    for (let i = 0; i < snap.sections.section3.length; i++) {
      await drawClauseRow(snap.sections.section3[i], i > 0);
    }

    // ================= PAGE 4 (PAYMENT POLICY & 2-COLUMN CARDS) =================
    await startNewPage();
    await drawSectionBadge(texts.sec4Title || modalTexts.sec4Title);
    const c41 = snap.sections.section4[0];
    if (c41) {
      await drawHighlightBlueCard(`${c41.number} ${c41.primary}`, c41.secondary);
    }

    // 2-Column Plan Cards (23% vs 60%)
    const colGap = 10;
    const colW = (INNER_W - colGap) / 2;
    const colPad = 10;
    const textColW = colW - colPad * 2;
    const c42 = snap.sections.section4[1];
    const c43 = snap.sections.section4[2];

    const calcPlanCardMetrics = (
      headerText: string,
      clause: { primary: string; secondary?: string } | undefined,
      exLabel: string,
      exText: string,
      extraFeeLine: string
    ) => {
      const hdrLines = wrapLinesSafe(headerText, textColW - 48, 8.8, { bold: true });
      const primLines = clause ? wrapLinesSafe(clause.primary, textColW, 7.8, { bold: true, serif: true }) : [];
      const secLines =
        isBilingual && clause?.secondary
          ? wrapLinesSafe(clause.secondary, textColW, 7.2, { italic: true, serif: true })
          : [];
      const exLblLines = wrapLinesSafe(exLabel, textColW - 12, 7.5, { bold: true });
      const exTxtLines = wrapLinesSafe(exText, textColW - 12, 7.3, { bold: true });
      const exFeeLines = extraFeeLine ? wrapLinesSafe(extraFeeLine, textColW - 12, 7.3, { bold: true }) : [];
      const exBoxH =
        10 +
        exLblLines.length * 9.5 +
        exTxtLines.length * 9.5 +
        (exFeeLines.length > 0 ? 4 + exFeeLines.length * 9.5 : 0);
      const totalH =
        14 +
        hdrLines.length * 11 +
        6 +
        primLines.length * 10 +
        (secLines.length > 0 ? 4 + secLines.length * 9.2 : 0) +
        8 +
        exBoxH +
        10;
      return { hdrLines, primLines, secLines, exLblLines, exTxtLines, exFeeLines, exBoxH, totalH };
    };

    const leftExtra = salaryNum > 0 ? `Fee: ${salaryNum.toLocaleString()} ETB/mo -> 23%: ${fee23.toLocaleString()} ETB/mo` : '';
    const rightExtra = salaryNum > 0 ? `Fee: ${salaryNum.toLocaleString()} ETB/mo -> 60%: ${fee60.toLocaleString()} ETB` : '';
    const leftM = calcPlanCardMetrics(
      texts.plan1Header || modalTexts.plan1Header,
      c42,
      texts.plan1ExampleLabel || modalTexts.plan1ExampleLabel,
      texts.plan1ExampleText || modalTexts.plan1ExampleText,
      leftExtra
    );
    const rightM = calcPlanCardMetrics(
      texts.plan2Header || modalTexts.plan2Header,
      c43,
      texts.plan2ExampleLabel || modalTexts.plan2ExampleLabel,
      texts.plan2ExampleText || modalTexts.plan2ExampleText,
      rightExtra
    );
    const cardsH = Math.max(leftM.totalH, rightM.totalH);
    await ensureSpace(cardsH + 10);

    const drawPlanCard = async (
      cardX: number,
      cardTopY: number,
      isSelected: boolean,
      m: typeof leftM
    ) => {
      currentPage.drawRectangle({
        x: cardX,
        y: cardTopY - cardsH,
        width: colW,
        height: cardsH,
        color: isSelected ? royalBlue : white,
        borderColor: royalBlue,
        borderWidth: 1.6,
      });
      let ty = cardTopY - 14;
      for (const hl of m.hdrLines) {
        await drawTextLine(currentPage, hl, cardX + colPad, ty, 8.8, {
          bold: true,
          invertedWhite: isSelected,
        });
        ty -= 11;
      }
      if (isSelected) {
        const selText = (texts.selectedLabel || modalTexts.selectedLabel || 'SELECTED').toUpperCase();
        const sw = Math.max(48, measureWidthSafe(selText, helveticaBold, 6.5) + 10);
        currentPage.drawRectangle({
          x: cardX + colW - colPad - sw,
          y: cardTopY - 18,
          width: sw,
          height: 12,
          color: white,
        });
        await drawTextLine(currentPage, selText, cardX + colW - colPad - sw, cardTopY - 14, 6.5, {
          bold: true,
          maxWidth: sw,
          align: 'center',
        });
      }
      ty -= 4;
      for (const pl of m.primLines) {
        await drawTextLine(currentPage, pl, cardX + colPad, ty, 7.8, {
          bold: true,
          serif: true,
          invertedWhite: isSelected,
        });
        ty -= 10;
      }
      if (m.secLines.length > 0) {
        ty -= 3;
        for (const sl of m.secLines) {
          await drawTextLine(currentPage, sl, cardX + colPad, ty, 7.2, {
            italic: true,
            serif: true,
            invertedWhite: isSelected,
          });
          ty -= 9.2;
        }
      }
      const exTopY = cardTopY - cardsH + m.exBoxH + 10;
      currentPage.drawRectangle({
        x: cardX + colPad,
        y: cardTopY - cardsH + 10,
        width: textColW,
        height: m.exBoxH,
        color: white,
        borderColor: royalBlue,
        borderWidth: 1,
      });
      let ey = exTopY - 10;
      for (const el of m.exLblLines) {
        await drawTextLine(currentPage, el, cardX + colPad + 6, ey, 7.5, { bold: true });
        ey -= 9.5;
      }
      for (const et of m.exTxtLines) {
        await drawTextLine(currentPage, et, cardX + colPad + 6, ey, 7.3, { bold: true });
        ey -= 9.5;
      }
      if (m.exFeeLines.length > 0) {
        ey -= 1;
        for (const ef of m.exFeeLines) {
          await drawTextLine(currentPage, ef, cardX + colPad + 6, ey, 7.3, { bold: true });
          ey -= 9.5;
        }
      }
    };

    const rowCardTopY = cursorY;
    await drawPlanCard(INNER_X, rowCardTopY, is23, leftM);
    await drawPlanCard(INNER_X + colW + colGap, rowCardTopY, is60, rightM);
    cursorY = rowCardTopY - cardsH - 10;

    const restS4 = snap.sections.section4.slice(3);
    for (let i = 0; i < restS4.length; i++) {
      await drawClauseRow(restS4[i], true);
    }

    await drawHighlightBlueCard(`✓ ${texts.paymentNoticeBanner || modalTexts.paymentNoticeBanner}`);

    // ================= PAGE 5 (SECTION 5 NOTICE) =================
    await startNewPage();
    await drawSectionBadge(texts.sec5Title || modalTexts.sec5Title);
    for (let i = 0; i < snap.sections.section5.length; i++) {
      await drawClauseRow(snap.sections.section5[i], i > 0);
    }

    // ================= PAGE 6 (SECTION 6 & ARTICLE 6.3 SIGNATURES) =================
    await startNewPage();
    await drawSectionBadge(texts.sec6Title || modalTexts.sec6Title);
    const c61 = snap.sections.section6[0];
    if (c61) {
      await drawHighlightBlueCard(`${c61.number} ${c61.primary}`, c61.secondary);
    }
    const c62 = snap.sections.section6[1];
    if (c62) {
      await drawClauseRow(c62, false);
    }

    // Article 6.3 Royal-Blue Signatures & Bank Details Card
    const formFields: Array<[string, string]> = [
      [texts.fieldFullName || modalTexts.fieldFullName, snap.fields.fullName || 'N/A'],
      [texts.fieldPaymentAgreementNo || modalTexts.fieldPaymentAgreementNo, snap.fields.agreementNo || snap.agreementNo],
      [texts.fieldEmail || modalTexts.fieldEmail, snap.fields.email || 'N/A'],
      [texts.fieldPhone || modalTexts.fieldPhone, snap.fields.phone || 'N/A'],
      [texts.fieldCbeAccountNo || modalTexts.fieldCbeAccountNo, snap.fields.cbeAccountNo || 'Not provided'],
      [texts.fieldCbeHolderName || modalTexts.fieldCbeHolderName, snap.fields.cbeAccountHolderName || 'Not provided'],
      [texts.fieldTelebirrOptional || modalTexts.fieldTelebirrOptional, snap.fields.telebirrPhone || 'Not provided (Optional)'],
      [texts.fieldAbyssiniaOptional || modalTexts.fieldAbyssiniaOptional, snap.fields.abyssiniaAccount || 'Not provided (Optional)'],
      [texts.fieldDateOfSigning || modalTexts.fieldDateOfSigning, signedDateText],
      ['Contract Status & Timestamp', `${statusLabel}${hasRecordedSignatureOrFile ? ` (${signedTimestampText})` : ''}`],
    ];

    const fGap = 8;
    const fBoxW = (INNER_W - 24 - fGap) / 2;
    const fieldRowsMeta: Array<{
      left: { lbl: string; valLines: string[] };
      right?: { lbl: string; valLines: string[] };
      h: number;
    }> = [];
    for (let i = 0; i < formFields.length; i += 2) {
      const lLines = wrapLinesSafe(formFields[i][1], fBoxW - 14, 8, { bold: true });
      const rField = formFields[i + 1];
      const rLines = rField ? wrapLinesSafe(rField[1], fBoxW - 14, 8, { bold: true }) : [];
      const rowH = Math.max(28, 16 + Math.max(lLines.length, rLines.length) * 10 + 4);
      fieldRowsMeta.push({
        left: { lbl: formFields[i][0], valLines: lLines },
        ...(rField ? { right: { lbl: rField[0], valLines: rLines } } : {}),
        h: rowH,
      });
    }

    const adorBankLines = [
      ...(salaryNum > 0
        ? [`Monthly Placement Fee: ${salaryNum.toLocaleString()} ETB/mo  |  Selected (${is60 ? '60% Advance' : '23% Monthly'}): ${(is60 ? fee60 : fee23).toLocaleString()} ETB`]
        : []),
      ...snap.adorBankAccounts.map((b) => `${b.label}: ${b.value}`),
    ];
    const adorBankBoxH = 18 + adorBankLines.length * 10.5 + 4;
    const fullSigBoxH = 66;
    const consentText = `${hasRecordedSignatureOrFile ? '[✓]' : '[ ]'} ${texts.consentCheckbox || modalTexts.consentCheckbox}`;
    const consentLines = wrapLinesSafe(consentText, INNER_W - 24, 7.6, { bold: true });
    const consentBoxH = 12 + consentLines.length * 10;

    const sigPanelTitleH = 28;
    const totalFieldsH = fieldRowsMeta.reduce((acc, r) => acc + r.h + 6, 0);
    const sigPanelH =
      sigPanelTitleH + totalFieldsH + adorBankBoxH + 8 + fullSigBoxH + 8 + consentBoxH + 14;

    await ensureSpace(sigPanelH + 10);

    const panelTopY = cursorY;
    const panelBottomY = panelTopY - sigPanelH;
    currentPage.drawRectangle({
      x: INNER_X,
      y: panelBottomY,
      width: INNER_W,
      height: sigPanelH,
      color: royalBlue,
      borderColor: royalBlue,
      borderWidth: 1.5,
    });

    const sigHdrTitle = `${texts.signatureSectionTitle || modalTexts.signatureSectionTitle} ${texts.eachInfoRecent || modalTexts.eachInfoRecent}`;
    await drawTextLine(currentPage, sigHdrTitle, INNER_X + 12, panelTopY - 15, 9.2, {
      bold: true,
      invertedWhite: true,
    });
    currentPage.drawLine({
      start: { x: INNER_X + 12, y: panelTopY - 22 },
      end: { x: PAGE_W - INNER_X - 12, y: panelTopY - 22 },
      thickness: 0.7,
      color: white,
    });

    let fy = panelTopY - sigPanelTitleH;
    for (const row of fieldRowsMeta) {
      const drawWhiteFieldBox = async (bx: number, f: { lbl: string; valLines: string[] }) => {
        currentPage.drawRectangle({
          x: bx,
          y: fy - row.h,
          width: fBoxW,
          height: row.h,
          color: white,
        });
        await drawTextLine(currentPage, f.lbl.toUpperCase(), bx + 7, fy - 10, 6.5, { bold: true });
        let vy = fy - 20;
        for (const vl of f.valLines) {
          await drawTextLine(currentPage, vl, bx + 7, vy, 8, { bold: true });
          vy -= 10;
        }
      };
      await drawWhiteFieldBox(INNER_X + 12, row.left);
      if (row.right) {
        await drawWhiteFieldBox(INNER_X + 12 + fBoxW + fGap, row.right);
      }
      fy -= row.h + 6;
    }

    // Official Ador Center Bank Accounts Box
    currentPage.drawRectangle({
      x: INNER_X + 12,
      y: fy - adorBankBoxH,
      width: INNER_W - 24,
      height: adorBankBoxH,
      color: white,
    });
    await drawTextLine(
      currentPage,
      'OFFICIAL ADOR TUTORIAL CENTER BANK TRANSFER ACCOUNTS',
      INNER_X + 19,
      fy - 10.5,
      6.6,
      { bold: true }
    );
    let aby = fy - 21;
    for (const line of adorBankLines) {
      await drawTextLine(currentPage, line, INNER_X + 19, aby, 7.6, { bold: true });
      aby -= 10.5;
    }
    fy -= adorBankBoxH + 8;

    // Official Signature Box inside Article 6.3
    currentPage.drawRectangle({
      x: INNER_X + 12,
      y: fy - fullSigBoxH,
      width: INNER_W - 24,
      height: fullSigBoxH,
      color: white,
    });
    await drawTextLine(
      currentPage,
      `${(texts.signatureLabel || modalTexts.signatureLabel).toUpperCase()} (${snap.signatureMode === 'type' ? 'TYPED DIGITAL SIGNATURE' : 'HANDWRITTEN SIGNATURE'})`,
      INNER_X + 19,
      fy - 10.5,
      6.8,
      { bold: true }
    );
    if (embeddedSigImg) {
      const availH = fullSigBoxH - 22;
      const availW = 200;
      const ratio = embeddedSigImg.width / Math.max(1, embeddedSigImg.height);
      const sigW = Math.min(availW, availH * ratio);
      const sigH = sigW / ratio;
      currentPage.drawImage(embeddedSigImg, {
        x: INNER_X + 12 + (INNER_W - 24 - sigW) / 2,
        y: fy - fullSigBoxH + (availH - sigH) / 2 + 4,
        width: sigW,
        height: sigH,
      });
      signatureEmbedded = true;
    } else {
      await drawTextLine(
        currentPage,
        hasRecordedSignatureOrFile
          ? `Digitally Signed by ${snap.fields.fullName || 'Tutor'}`
          : 'NOT YET SIGNED - NO TUTOR SIGNATURE RECORDED',
        INNER_X + 12,
        fy - 38,
        8.5,
        { bold: true, maxWidth: INNER_W - 24, align: 'center' }
      );
    }
    fy -= fullSigBoxH + 8;

    // Consent Confirmation Box inside Article 6.3
    currentPage.drawRectangle({
      x: INNER_X + 12,
      y: fy - consentBoxH,
      width: INNER_W - 24,
      height: consentBoxH,
      color: royalBlue,
      borderColor: white,
      borderWidth: 0.9,
    });
    let cy = fy - 11;
    for (const cl of consentLines) {
      await drawTextLine(currentPage, cl, INNER_X + 18, cy, 7.6, {
        bold: true,
        invertedWhite: true,
      });
      cy -= 10;
    }

    cursorY = panelBottomY - 10;

    // Share & Telegram Footer Box
    const shareText = texts.shareBannerText || modalTexts.shareBannerText;
    const shareLines = wrapLinesSafe(shareText, INNER_W - 20, 7.5, { bold: true });
    const shareBoxH = 34 + shareLines.length * 9.5;
    await ensureSpace(shareBoxH + 6);
    currentPage.drawRectangle({
      x: INNER_X,
      y: cursorY - shareBoxH,
      width: INNER_W,
      height: shareBoxH,
      color: white,
      borderColor: royalBlue,
      borderWidth: 1.4,
    });
    await drawTextLine(
      currentPage,
      'Ador Tutorial Center — አዶር ቲዩቶሪያል ሴንተር | www.adortutorial.com | Info@adortutorial.com | +251912629431',
      INNER_X + 10,
      cursorY - 12,
      7.4,
      { bold: true, maxWidth: INNER_W - 20, align: 'center' }
    );
    let sy = cursorY - 22;
    for (const sl of shareLines) {
      await drawTextLine(currentPage, sl, INNER_X + 10, sy, 7.5, {
        bold: true,
        maxWidth: INNER_W - 20,
        align: 'center',
      });
      sy -= 9.5;
    }
    await drawTextLine(
      currentPage,
      'Telegram: @ADORTUTORS | https://t.me/ADORTUTOR | www.adortutorial.com',
      INNER_X + 10,
      sy - 1,
      7.2,
      { bold: true, maxWidth: INNER_W - 20, align: 'center' }
    );

    // Draw consistent footers across all generated pages
    const totalPagesCount = createdPages.length;
    for (let idx = 0; idx < totalPagesCount; idx++) {
      const pg = createdPages[idx];
      pg.drawLine({
        start: { x: INNER_X, y: MARGIN + 22 },
        end: { x: PAGE_W - INNER_X, y: MARGIN + 22 },
        thickness: 1.2,
        color: royalBlue,
      });
      await drawTextLine(
        pg,
        'Ador Tutorial Center | Addis Ababa | Adama | Bishoftu | Hawassa | Bahir Dar | Gonder',
        INNER_X,
        MARGIN + 10,
        7.2,
        { bold: true }
      );
      const pgLabel = modalTexts.pageIndicator(idx + 1, totalPagesCount);
      await drawTextLine(
        pg,
        pgLabel,
        PAGE_W - INNER_X - measureWidthSafe(pgLabel, helveticaBold, 7.5) - 4,
        MARGIN + 10,
        7.5,
        { bold: true }
      );
    }

    const pdfBytes = await pdfDoc.save();
    return {
      blob: new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' }),
      signatureEmbedded,
      isSigned: hasRecordedSignatureOrFile,
    };
  } catch (err) {
    console.warn('Signed contract PDF generation failed:', err);
    return null;
  }
}

export async function generateSignedContractPdfBlob(payload: SignedAgreementPayload): Promise<Blob | null> {
  const res = await buildSignedContractPdfDocument(payload);
  return res ? res.blob : null;
}

const triggerBlobFileDownload = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
};

export async function downloadSignedContractFile(payload: SignedAgreementPayload): Promise<boolean> {
  const safeTutorSlug = sanitizePdfLatin(payload.fullName || payload.tutorId || 'Tutor')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 48);
  const rawSig = String(payload.signatureDataUrl || '').trim();
  const storedUrl = String(payload.contractPdfUrl || '').trim();
  const hasStoredPdf = Boolean(
    storedUrl &&
      (storedUrl.startsWith('https://') ||
        storedUrl.startsWith('http://') ||
        storedUrl.startsWith('/') ||
        storedUrl.startsWith('data:application/pdf') ||
        storedUrl.startsWith('blob:'))
  );
  const isActuallySigned = Boolean(rawSig || hasStoredPdf || payload.signedContractSnapshot);
  const fileName =
    payload.contractPdfFileName ||
    (isActuallySigned
      ? `Ador_Signed_6Page_Contract_${safeTutorSlug}.pdf`
      : `Ador_Unsigned_6Page_Contract_${safeTutorSlug}.pdf`);

  // 1. When a signature or frozen signed snapshot exists, render the PDF directly from the exact signed record
  //    so all styling, language/bilingual clauses, bank numbers (CBE/Telebirr/BOA + Ador CBE 1000164108035),
  //    entered values, and embedded signature match what the user signed identically for both Admin and Tutor.
  if (rawSig || payload.signedContractSnapshot) {
    const built = await buildSignedContractPdfDocument(payload);
    if (built && (built.signatureEmbedded || !rawSig)) {
      triggerBlobFileDownload(built.blob, fileName);
      return true;
    }
    if (hasStoredPdf) {
      const pdfCandidates = buildContractAssetUrlCandidates(storedUrl, true);
      for (const candidate of pdfCandidates) {
        try {
          const res = await fetch(candidate, { credentials: 'same-origin' });
          if (res.ok) {
            const pdfBlob = await res.blob();
            if (pdfBlob && pdfBlob.size > 256) {
              triggerBlobFileDownload(pdfBlob, fileName);
              return true;
            }
          }
        } catch {
          // Try next candidate
        }
      }
      if (pdfCandidates[0]) {
        const a = document.createElement('a');
        a.href = pdfCandidates[0];
        a.download = fileName;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return true;
      }
    }
    if (built?.blob) {
      triggerBlobFileDownload(built.blob, fileName);
      return true;
    }
    return false;
  }

  // 2. If only a persisted signed PDF exists (e.g. uploaded/externalized contract file), download that saved PDF directly.
  if (hasStoredPdf) {
    const pdfCandidates = buildContractAssetUrlCandidates(storedUrl, true);
    for (const candidate of pdfCandidates) {
      try {
        const res = await fetch(candidate, { credentials: 'same-origin' });
        if (res.ok) {
          const pdfBlob = await res.blob();
          if (pdfBlob && pdfBlob.size > 256) {
            triggerBlobFileDownload(pdfBlob, fileName);
            return true;
          }
        }
      } catch {
        // Try next candidate
      }
    }
    if (pdfCandidates[0]) {
      const a = document.createElement('a');
      a.href = pdfCandidates[0];
      a.download = fileName;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return true;
    }
  }

  // 3. Not yet signed: explicitly mark as NOT YET SIGNED instead of faking a signed replica.
  const unsignedBuilt = await buildSignedContractPdfDocument({
    ...payload,
    signatureDataUrl: '',
    contractPdfUrl: '',
    signedDate: '',
    signedTimestamp: 0,
  });
  if (unsignedBuilt?.blob) {
    triggerBlobFileDownload(unsignedBuilt.blob, fileName);
    return true;
  }
  return false;
}

interface TutorEmploymentAgreementModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutorName: string;
  tutorEmail: string;
  tutorPhone: string;
  tutorId: string;
  jobId: string;
  monthlySalary?: number;
  chosenOption: '60_percent_first_month' | '23_percent_monthly';
  onSignedSuccess: (signedPayload: SignedAgreementPayload) => void;
  existingSignedData?: SignedAgreementPayload | null;
  readOnly?: boolean;
  language?: SupportedLanguage;
  contractStatus?: 'pending_review' | 'approved' | 'rejected';
  onApproveContract?: () => void;
  onRejectContract?: () => void;
}

const TOTAL_CONTRACT_PAGES = 6;

export const TutorEmploymentAgreementModal: React.FC<TutorEmploymentAgreementModalProps> = ({
  isOpen,
  onClose,
  tutorName,
  tutorEmail,
  tutorPhone,
  tutorId,
  jobId,
  monthlySalary,
  chosenOption,
  onSignedSuccess,
  existingSignedData = null,
  readOnly = false,
  language = 'en',
  contractStatus,
  onApproveContract,
  onRejectContract,
}) => {
  const initialSnapshot = existingSignedData?.signedContractSnapshot;
  const [activeLang, setActiveLang] = useState<SupportedLanguage>(
    initialSnapshot?.language || existingSignedData?.language || language
  );
  useEffect(() => {
    const snapLang = existingSignedData?.signedContractSnapshot?.language || existingSignedData?.language;
    setActiveLang(snapLang || language);
  }, [language, existingSignedData]);

  const modalTexts = getLocalizedAgreementModalTexts(activeLang);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'paginated' | 'scroll'>('paginated');
  const [viewFormat, setViewFormat] = useState<'clean' | 'bilingual'>(
    initialSnapshot?.viewFormat || existingSignedData?.viewFormat || 'bilingual'
  );

  const effectiveOption =
    initialSnapshot?.choiceKey || existingSignedData?.choiceKey || chosenOption;
  const effectiveMonthlySalary = Number(
    initialSnapshot?.monthlySalary || existingSignedData?.monthlySalary || monthlySalary || 0
  );
  const effectiveContractStatus: 'pending_review' | 'approved' | 'rejected' =
    contractStatus || existingSignedData?.contractStatus || 'pending_review';

  const agreementNoString =
    initialSnapshot?.agreementNo ||
    existingSignedData?.agreementNo ||
    (effectiveOption === '60_percent_first_month'
      ? modalTexts.agreement2Label
      : modalTexts.agreement1Label);

  // Article 6.3 Form Fields (Signature-Only Flow; Banking fields optional)
  const [fullName, setFullName] = useState(
    initialSnapshot?.fields?.fullName || existingSignedData?.fullName || tutorName || ''
  );
  const [email, setEmail] = useState(
    initialSnapshot?.fields?.email || existingSignedData?.email || tutorEmail || ''
  );
  const [phone, setPhone] = useState(
    initialSnapshot?.fields?.phone || existingSignedData?.phone || tutorPhone || ''
  );
  const [cbeAccountNo, setCbeAccountNo] = useState(
    initialSnapshot?.fields?.cbeAccountNo || existingSignedData?.cbeAccountNo || ''
  );
  const [cbeAccountHolderName, setCbeAccountHolderName] = useState(
    initialSnapshot?.fields?.cbeAccountHolderName ||
      existingSignedData?.cbeAccountHolderName ||
      tutorName ||
      ''
  );
  const [telebirrPhone, setTelebirrPhone] = useState(
    initialSnapshot?.fields?.telebirrPhone || existingSignedData?.telebirrPhone || ''
  );
  const [abyssiniaAccount, setAbyssiniaAccount] = useState(
    initialSnapshot?.fields?.abyssiniaAccount || existingSignedData?.abyssiniaAccount || ''
  );
  const [date, setDate] = useState(
    initialSnapshot?.fields?.signedDate ||
      existingSignedData?.signedDate ||
      new Date().toISOString().split('T')[0]
  );
  const [agreedCheck, setAgreedCheck] = useState(initialSnapshot?.agreedCheck ?? true);
  const [signatureDataUrl, setSignatureDataUrl] = useState(existingSignedData?.signatureDataUrl || '');
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(!!existingSignedData?.signatureDataUrl);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [isSubmittingSign, setIsSubmittingSign] = useState(false);
  const [formError, setFormError] = useState('');
  const [cbeAccountError, setCbeAccountError] = useState('');
  const [cbeHolderError, setCbeHolderError] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cbeAccountInputRef = useRef<HTMLInputElement | null>(null);
  const cbeHolderInputRef = useRef<HTMLInputElement | null>(null);
  const undoStackRef = useRef<string[]>([]);
  const redoStackRef = useRef<string[]>([]);
  const documentContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCurrentPage(1);
      setFormError('');
      setCbeAccountError('');
      setCbeHolderError('');
      setIsSubmittingSign(false);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      if (documentContainerRef.current) {
        documentContainerRef.current.scrollTop = 0;
      }
      if (existingSignedData) {
        const snap = existingSignedData.signedContractSnapshot;
        if (snap?.language || existingSignedData.language) {
          setActiveLang((snap?.language || existingSignedData.language) as SupportedLanguage);
        }
        setViewFormat(snap?.viewFormat || existingSignedData.viewFormat || 'bilingual');
        setFullName(snap?.fields?.fullName || existingSignedData.fullName || tutorName || '');
        setEmail(snap?.fields?.email || existingSignedData.email || tutorEmail || '');
        setPhone(snap?.fields?.phone || existingSignedData.phone || tutorPhone || '');
        setCbeAccountNo(snap?.fields?.cbeAccountNo || existingSignedData.cbeAccountNo || '');
        setCbeAccountHolderName(
          snap?.fields?.cbeAccountHolderName ||
            existingSignedData.cbeAccountHolderName ||
            tutorName ||
            ''
        );
        setTelebirrPhone(snap?.fields?.telebirrPhone || existingSignedData.telebirrPhone || '');
        setAbyssiniaAccount(snap?.fields?.abyssiniaAccount || existingSignedData.abyssiniaAccount || '');
        setDate(
          snap?.fields?.signedDate ||
            existingSignedData.signedDate ||
            new Date().toISOString().split('T')[0]
        );
        setAgreedCheck(snap?.agreedCheck ?? true);
        setSignatureDataUrl(existingSignedData.signatureDataUrl || '');
        setHasDrawn(!!existingSignedData.signatureDataUrl);
        undoStackRef.current = existingSignedData.signatureDataUrl ? [existingSignedData.signatureDataUrl] : [];
        redoStackRef.current = [];
        setCanUndo(false);
        setCanRedo(false);
      } else {
        setActiveLang(language);
        setViewFormat('bilingual');
        setFullName(tutorName || '');
        setEmail(tutorEmail || '');
        setPhone(tutorPhone || '');
        setCbeAccountNo('');
        setCbeAccountHolderName(tutorName || '');
        setTelebirrPhone('');
        setAbyssiniaAccount('');
        setDate(new Date().toISOString().split('T')[0]);
        setAgreedCheck(true);
        setSignatureDataUrl('');
        setHasDrawn(false);
        undoStackRef.current = [];
        redoStackRef.current = [];
        setCanUndo(false);
        setCanRedo(false);
      }
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isOpen, existingSignedData, tutorName, tutorEmail, tutorPhone, language]);

  useEffect(() => {
    if (signatureDataUrl && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = signatureDataUrl;
      }
    }
  }, [signatureDataUrl]);

  useEffect(() => {
    if (documentContainerRef.current) {
      documentContainerRef.current.scrollTop = 0;
    }
  }, [currentPage, viewMode]);

  if (!isOpen) return null;

  const getCanvasCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width || 1);
    const scaleY = canvas.height / (rect.height || 1);
    const clientX =
      'touches' in e && e.touches.length > 0
        ? e.touches[0].clientX
        : (e as React.MouseEvent).clientX;
    const clientY =
      'touches' in e && e.touches.length > 0
        ? e.touches[0].clientY
        : (e as React.MouseEvent).clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (readOnly) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasCoords(e);
    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing || readOnly) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasCoords(e);
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#004AAD';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    setHasDrawn(true);
  };

  const restoreCanvasFromDataUrl = (dataUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!dataUrl) {
      setHasDrawn(false);
      setSignatureDataUrl('');
      return;
    }
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = dataUrl;
    setHasDrawn(true);
    setSignatureDataUrl(dataUrl);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const snapshot = canvas.toDataURL('image/png');
      undoStackRef.current = [...undoStackRef.current.slice(-19), snapshot];
      redoStackRef.current = [];
      setCanUndo(undoStackRef.current.length > 0);
      setCanRedo(false);
      setSignatureDataUrl(snapshot);
    }
  };

  const handleUndoStroke = () => {
    if (readOnly || undoStackRef.current.length === 0) return;
    const last = undoStackRef.current[undoStackRef.current.length - 1];
    const nextUndo = undoStackRef.current.slice(0, -1);
    undoStackRef.current = nextUndo;
    redoStackRef.current = [...redoStackRef.current.slice(-19), last];
    const prevSnapshot = nextUndo.length > 0 ? nextUndo[nextUndo.length - 1] : '';
    restoreCanvasFromDataUrl(prevSnapshot);
    setCanUndo(nextUndo.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  };

  const handleRedoStroke = () => {
    if (readOnly || redoStackRef.current.length === 0) return;
    const restored = redoStackRef.current[redoStackRef.current.length - 1];
    redoStackRef.current = redoStackRef.current.slice(0, -1);
    undoStackRef.current = [...undoStackRef.current, restored];
    restoreCanvasFromDataUrl(restored);
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    if (signatureDataUrl) {
      redoStackRef.current = [...redoStackRef.current.slice(-19), signatureDataUrl];
    }
    undoStackRef.current = [];
    setCanUndo(false);
    setCanRedo(redoStackRef.current.length > 0);
    setHasDrawn(false);
    setSignatureDataUrl('');
  };

  const handleCompleteSign = async () => {
    if (isSubmittingSign) return;
    setFormError('');
    setCbeAccountError('');
    setCbeHolderError('');

    if (!fullName.trim()) {
      setFormError('Please enter your Full Name to sign the contract.');
      return;
    }

    const trimmedCbe = cbeAccountNo.trim();
    const trimmedHolder = cbeAccountHolderName.trim();
    let hasCbeError = false;
    if (!trimmedCbe) {
      setCbeAccountError('CBE Account Number is required before signing.');
      hasCbeError = true;
    }
    if (!trimmedHolder) {
      setCbeHolderError("CBE Account Holder's Full Name is required before signing.");
      hasCbeError = true;
    }
    if (hasCbeError) {
      setFormError(
        !trimmedCbe && !trimmedHolder
          ? "Please enter both your CBE Account Number and CBE Account Holder's Full Name."
          : !trimmedCbe
          ? 'Please enter your CBE Account Number to sign the contract.'
          : "Please enter the CBE Account Holder's Full Name to sign the contract."
      );
      const targetRef = !trimmedCbe ? cbeAccountInputRef : cbeHolderInputRef;
      targetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetRef.current?.focus();
      return;
    }

    if (!date.trim()) {
      setFormError('Please confirm the Date of Signing.');
      return;
    }
    if (!agreedCheck) {
      setFormError(modalTexts.errorConsent);
      return;
    }

    let finalSignatureUrl = signatureDataUrl;
    if (!hasDrawn && !signatureDataUrl) {
      setFormError(modalTexts.errorDrawSignature);
      return;
    }
    if (canvasRef.current && hasDrawn) {
      finalSignatureUrl = canvasRef.current.toDataURL('image/png');
    }

    setIsSubmittingSign(true);
    const safeTutorSlug = sanitizePdfLatin(fullName.trim() || tutorName || tutorId || 'Tutor')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 48);
    const contractPdfFileName = `Ador_Signed_6Page_Contract_${safeTutorSlug}_${date || 'signed'}.pdf`;

    const nowTs = Date.now();
    const trimmedName = fullName.trim() || tutorName;
    const trimmedEmail = email.trim() || tutorEmail;
    const trimmedPhone = phone.trim() || tutorPhone;
    const trimmedTelebirr = telebirrPhone.trim() || '';
    const trimmedAbyssinia = abyssiniaAccount.trim() || '';
    const resolvedAgreementNo =
      effectiveOption === '60_percent_first_month'
        ? modalTexts.agreement2Label || 'Agreement 2 (60% Advance)'
        : modalTexts.agreement1Label || 'Agreement 1 (23% Monthly)';

    const frozenSnapshot = buildFrozenContractSnapshot({
      language: activeLang,
      viewFormat,
      choiceKey: effectiveOption,
      agreementNo: resolvedAgreementNo,
      monthlySalary: effectiveMonthlySalary > 0 ? effectiveMonthlySalary : undefined,
      signatureMode: 'draw',
      agreedCheck,
      signedTimestamp: nowTs,
      fullName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      cbeAccountNo: trimmedCbe,
      cbeAccountHolderName: trimmedHolder,
      telebirrPhone: trimmedTelebirr,
      abyssiniaAccount: trimmedAbyssinia,
      signedDate: date,
    });

    const payload: SignedAgreementPayload = {
      id: `CONTRACT-${tutorId}-${jobId}`,
      tutorId,
      jobId,
      applicationId: jobId,
      agreementNo: resolvedAgreementNo,
      choiceKey: effectiveOption,
      fullName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      cbeAccountNo: trimmedCbe,
      cbeAccountHolderName: trimmedHolder,
      telebirrPhone: trimmedTelebirr,
      abyssiniaAccount: trimmedAbyssinia,
      signedDate: date,
      signatureDataUrl: finalSignatureUrl,
      signedTimestamp: nowTs,
      contractPdfFileName,
      contractStatus: 'pending_review',
      updatedAt: nowTs,
      language: activeLang,
      viewFormat,
      signatureMode: 'draw',
      monthlySalary: effectiveMonthlySalary > 0 ? effectiveMonthlySalary : undefined,
      signedContractSnapshot: frozenSnapshot,
    };

    try {
      const pdfBlob = await generateSignedContractPdfBlob(payload);
      if (pdfBlob) {
        const pdfFile = new File([pdfBlob], contractPdfFileName, { type: 'application/pdf' });
        const uploadRes = await uploadBinaryFileToServer(pdfFile, contractPdfFileName, {
          category: 'signed_contract',
        }).catch(() => null);
        if (uploadRes?.url && !uploadRes.url.startsWith('blob:')) {
          payload.contractPdfUrl = uploadRes.url;
        } else {
          // Persist as base64 PDF so WordPress PHP externalizes it to wp-content/uploads/ador-portal-uploads/
          const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(pdfBlob);
          });
          if (dataUrl && dataUrl.startsWith('data:application/pdf')) {
            payload.contractPdfUrl = dataUrl;
          }
        }
      }
    } catch (err) {
      console.warn('Contract PDF upload fallback:', err);
    }

    try {
      localStorage.setItem(
        `ador_signed_agreement_${tutorId}_${jobId}`,
        JSON.stringify(payload)
      );
    } catch (e) {
      console.warn('Storage save error', e);
    }

    setIsSubmittingSign(false);
    onSignedSuccess(payload);
    onClose();
  };

  const buildCurrentContractPayload = (): SignedAgreementPayload => {
    const activeSigUrl = existingSignedData?.signatureDataUrl || signatureDataUrl || '';
    const hasRecordedSignature = Boolean(
      activeSigUrl || existingSignedData?.contractPdfUrl || existingSignedData?.signedContractSnapshot
    );
    const resolvedTs = existingSignedData?.signedTimestamp || (hasRecordedSignature ? Date.now() : 0);
    const baseFullName = existingSignedData?.fullName || fullName.trim() || tutorName;
    const baseEmail = existingSignedData?.email || email.trim() || tutorEmail;
    const basePhone = existingSignedData?.phone || phone.trim() || tutorPhone;
    const baseCbe = existingSignedData?.cbeAccountNo ?? cbeAccountNo.trim();
    const baseHolder = existingSignedData?.cbeAccountHolderName ?? cbeAccountHolderName.trim();
    const baseTelebirr = existingSignedData?.telebirrPhone ?? telebirrPhone.trim();
    const baseAbyssinia = existingSignedData?.abyssiniaAccount ?? abyssiniaAccount.trim();
    const baseDate = existingSignedData?.signedDate || (hasRecordedSignature ? date : '');

    if (existingSignedData) {
      return {
        ...existingSignedData,
        monthlySalary: existingSignedData.monthlySalary || (effectiveMonthlySalary > 0 ? effectiveMonthlySalary : undefined),
        viewFormat: existingSignedData.viewFormat || viewFormat,
        signatureMode: existingSignedData.signatureMode || 'draw',
        typedSignature: existingSignedData.typedSignature,
        signatureDataUrl: activeSigUrl,
        contractStatus: hasRecordedSignature ? effectiveContractStatus : undefined,
      };
    }

    return {
      tutorId,
      jobId,
      agreementNo: agreementNoString,
      choiceKey: effectiveOption,
      fullName: baseFullName,
      email: baseEmail,
      phone: basePhone,
      cbeAccountNo: baseCbe,
      cbeAccountHolderName: baseHolder,
      telebirrPhone: baseTelebirr,
      abyssiniaAccount: baseAbyssinia,
      signedDate: baseDate,
      signatureDataUrl: activeSigUrl,
      signedTimestamp: resolvedTs,
      contractStatus: hasRecordedSignature ? effectiveContractStatus : undefined,
      language: activeLang,
      viewFormat,
      signatureMode: 'draw',
      monthlySalary: effectiveMonthlySalary > 0 ? effectiveMonthlySalary : undefined,
      signedContractSnapshot: hasRecordedSignature
        ? buildFrozenContractSnapshot({
            language: activeLang,
            viewFormat,
            choiceKey: effectiveOption,
            agreementNo: agreementNoString,
            monthlySalary: effectiveMonthlySalary > 0 ? effectiveMonthlySalary : undefined,
            signatureMode: 'draw',
            agreedCheck,
            signedTimestamp: resolvedTs,
            fullName: baseFullName,
            email: baseEmail,
            phone: basePhone,
            cbeAccountNo: baseCbe,
            cbeAccountHolderName: baseHolder,
            telebirrPhone: baseTelebirr,
            abyssiniaAccount: baseAbyssinia,
            signedDate: baseDate,
          })
        : undefined,
    };
  };

  const buildPrintableContractHtml = (): string => {
    const payload = buildCurrentContractPayload();
    return buildPrintableContractHtmlFromPayload(payload, {
      language: payload.signedContractSnapshot?.language ? undefined : activeLang,
      viewFormat: payload.signedContractSnapshot?.viewFormat ? undefined : viewFormat,
      signatureDataUrlOverride: payload.signatureDataUrl,
      contractStatusOverride: payload.contractStatus,
    });
  };

  const handleDownloadContract = async () => {
    try {
      const effectivePayload = buildCurrentContractPayload();
      await downloadSignedContractFile(effectivePayload);
    } catch (err) {
      console.warn('Contract download failed', err);
    }
  };

  const handlePrintContract = () => {
    try {
      const htmlContent = buildPrintableContractHtml();
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.opacity = '0';
      iframe.srcdoc = htmlContent;
      document.body.appendChild(iframe);
      iframe.onload = () => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } finally {
          setTimeout(() => {
            if (iframe.parentNode) {
              iframe.parentNode.removeChild(iframe);
            }
          }, 1500);
        }
      };
    } catch (err) {
      console.warn('Contract print failed', err);
    }
  };

  const renderDocHeader = () => (
    <div className="border-b-2 border-[#004AAD] pb-3.5 mb-4">
      <div className="flex flex-col items-center justify-center text-center gap-2 w-full">
        <div className="ador-logo-white-box inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg max-w-full overflow-hidden border-2 border-[#004AAD] shadow-2xs mx-auto text-[#004AAD]">
          <img
            src="/ador-logo.svg"
            alt="Ador Logo"
            className="ador-logo-icon-wrap w-6 h-6 object-contain shrink-0 bg-white rounded-xs text-[#004AAD]"
            onError={(e) => {
              if (e.currentTarget.src.includes('ador-logo.svg')) {
                e.currentTarget.src = '/ador-logo.png';
              } else {
                e.currentTarget.style.display = 'none';
              }
            }}
          />
          <span className="text-[#004AAD] font-bold text-xs whitespace-nowrap">
            Ador Tutorial Center
          </span>
        </div>

        <div className="w-full max-w-2xl mx-auto space-y-1">
          <h1
            className="text-sm sm:text-base font-black tracking-wider text-[#004AAD] leading-snug break-words"
            data-i18n="docAcademyBrand"
          >
            {modalTexts.docAcademyBrand}
          </h1>
          <p
            className="text-[11px] sm:text-xs font-bold text-[#004AAD] leading-snug break-words"
            data-i18n="docAcademyBrandSub"
          >
            {modalTexts.docAcademyBrandSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-bold text-[#004AAD] pt-1 border-t border-[#004AAD] w-full max-w-xl mx-auto">
          <span className="font-mono">www.adortutorial.com</span>
          <span className="text-[#004AAD] font-bold">&bull;</span>
          <span className="font-mono font-bold">Info@adortutorial.com</span>
          <span className="text-[#004AAD] font-bold">&bull;</span>
          <span className="font-mono font-bold">+251912629431</span>
          <span className="text-[#004AAD] font-bold">&bull;</span>
          <span className="font-black">@ADORTUTORS / t.me/ADORTUTOR</span>
        </div>
      </div>
    </div>
  );

  const renderDocFooter = (pageNum: number) => (
    <div className="border-t-2 border-[#004AAD] pt-2.5 mt-8 flex flex-wrap items-center justify-between gap-2 text-[9px] text-[#004AAD] font-bold">
      <span>Ador Tutorial Center | Addis Ababa | Adama | Bishoftu | Hawassa | Bahir Dar | Gonder</span>
      <span className="font-bold text-[#004AAD] font-mono" data-i18n="docPageFooter">
        {modalTexts.pageIndicator(pageNum, TOTAL_CONTRACT_PAGES)}
      </span>
    </div>
  );

  const renderClauseItem = (clause: (typeof AGREEMENT_SECTIONS.section2.clauses)[number]) => {
    const localized = getLocalizedClauseText(clause, activeLang);
    return (
      <div key={clause.id} className="pt-2.5 first:pt-0">
        <p className="font-bold text-[#004AAD]" data-i18n={clause.id}>
          {clause.number} {localized.primary}
        </p>
        {viewFormat === 'bilingual' && localized.secondary && (
          <p className="italic text-[#004AAD] text-xs mt-1" data-i18n={`${clause.id}_sec`}>
            {localized.secondary}
          </p>
        )}
      </div>
    );
  };

  const modalContent = (
    <div className="fixed inset-0 z-[10000] flex flex-col items-center justify-center p-2 sm:p-4 bg-[#004AAD]/80 backdrop-blur-xs overflow-hidden overscroll-contain animate-fade-in">
      <div className="flex flex-col max-w-[95vw] w-full sm:max-w-3xl md:max-w-4xl h-[88dvh] max-h-[88dvh] mx-auto bg-[#004AAD] border-2 border-white rounded-2xl overflow-hidden shadow-2xl text-white">
        {/* 1. STICKY TOP HEADER */}
        <div className="sticky top-0 z-20 flex flex-col gap-1.5 sm:gap-2 p-2.5 sm:p-3 bg-[#004AAD] border-b border-white shrink-0 text-white">
          <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 w-full">
            <div className="ador-lang-select flex items-center gap-1.5 bg-white text-[#004AAD] text-xs font-bold px-2 py-1 rounded-md border-2 border-[#004AAD] shadow-2xs focus-within:ring-2 focus-within:ring-white shrink-0">
              <Globe className="w-3.5 h-3.5 text-[#004AAD] shrink-0" />
              <select
                value={activeLang}
                onChange={(e) => setActiveLang(e.target.value as SupportedLanguage)}
                className="ador-lang-select bg-white text-[#004AAD] text-xs font-bold focus:outline-none cursor-pointer pr-1 max-w-[95px] sm:max-w-none"
                data-i18n="agreementLanguageSelect"
                aria-label="Select Agreement Language"
              >
                <option value="en" className="text-[#004AAD] bg-white font-bold">English</option>
                <option value="am" className="text-[#004AAD] bg-white font-bold">አማርኛ</option>
                <option value="om" className="text-[#004AAD] bg-white font-bold">Afaan Oromoo</option>
                <option value="ti" className="text-[#004AAD] bg-white font-bold">ትግርኛ</option>
                <option value="so" className="text-[#004AAD] bg-white font-bold">Soomaali</option>
                <option value="ar" className="text-[#004AAD] bg-white font-bold">العربية</option>
                <option value="fr" className="text-[#004AAD] bg-white font-bold">Français</option>
                <option value="es" className="text-[#004AAD] bg-white font-bold">Español</option>
                <option value="de" className="text-[#004AAD] bg-white font-bold">Deutsch</option>
                <option value="zh" className="text-[#004AAD] bg-white font-bold">中文</option>
                <option value="sw" className="text-[#004AAD] bg-white font-bold">Kiswahili</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 ml-auto shrink-0">
              <button
                type="button"
                onClick={() =>
                  setViewMode((prev) => (prev === 'paginated' ? 'scroll' : 'paginated'))
                }
                className="hidden sm:inline-flex text-[11px] font-bold px-2.5 py-1 rounded-md border border-white bg-[#004AAD] text-white hover:bg-white hover:text-[#004AAD] transition-colors cursor-pointer"
              >
                {viewMode === 'paginated'
                  ? modalTexts.viewModeScroll
                  : modalTexts.viewModePaginated}
              </button>

              <button
                type="button"
                onClick={() =>
                  setViewFormat((prev) => (prev === 'clean' ? 'bilingual' : 'clean'))
                }
                className={`hidden sm:inline-flex text-[11px] font-bold px-2.5 py-1 rounded-md border border-white transition-colors cursor-pointer ${
                  viewFormat === 'bilingual'
                    ? 'bg-white text-[#004AAD]'
                    : 'bg-[#004AAD] text-white hover:bg-white hover:text-[#004AAD]'
                }`}
                title="Toggle Dual Language Reference"
                data-i18n="viewFormatToggle"
              >
                {viewFormat === 'clean'
                  ? modalTexts.dualLangToggleDual
                  : modalTexts.dualLangToggleClean}
              </button>

              <button
                type="button"
                onClick={handlePrintContract}
                className="inline-flex items-center gap-1 text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-md border border-white bg-[#004AAD] text-white hover:bg-white hover:text-[#004AAD] transition-colors cursor-pointer"
                title={modalTexts.printContractBtn}
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{modalTexts.printContractBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadContract}
                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md border border-white bg-white text-[#004AAD] hover:bg-white/90 transition-colors cursor-pointer"
                title={modalTexts.downloadContractBtn}
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden min-[380px]:inline">{modalTexts.downloadContractBtn}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#004AAD] hover:bg-white text-white hover:text-[#004AAD] border border-white flex items-center justify-center transition shrink-0 cursor-pointer"
                title={modalTexts.closeBtn}
                aria-label={modalTexts.closeBtn}
              >
                <X className="w-4 h-4 text-current shrink-0" />
              </button>
            </div>
          </div>

          <div className="hidden sm:flex items-center justify-center gap-2">
            <div className="inline-flex items-center gap-2 bg-white px-3.5 py-1 rounded-lg shadow-sm border border-[#004AAD] text-[#004AAD]">
              <img
                src="/ador-logo.svg"
                alt="Ador Tutorial Center"
                className="h-5 w-auto object-contain shrink-0"
                onError={(e) => {
                  if (e.currentTarget.src.includes('ador-logo.svg')) {
                    e.currentTarget.src = '/ador-logo.png';
                  } else {
                    e.currentTarget.style.display = 'none';
                  }
                }}
              />
              <span className="font-bold text-xs text-[#004AAD] tracking-wide whitespace-nowrap">
                Ador Tutorial Center
              </span>
            </div>
          </div>

          <div className="text-center px-1 sm:px-2">
            <h3 className="text-white text-xs sm:text-sm font-black tracking-wide uppercase truncate">
              {modalTexts.modalHeaderTitle}
            </h3>
            <p className="text-white text-[10px] tracking-wider uppercase mt-0.5 font-bold truncate hidden sm:block">
              {modalTexts.modalHeaderSubtitle}
            </p>
          </div>
        </div>

        {/* 2. PAGE NAVIGATION STRIP (Pages 1 - 6) */}
        <div className="w-full flex items-center justify-between px-3 py-2 bg-[#004AAD] border-b border-white shrink-0 text-white">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {[1, 2, 3, 4, 5, 6].map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => {
                  setViewMode('paginated');
                  setCurrentPage(pg);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer shrink-0 ${
                  viewMode === 'paginated' && currentPage === pg
                    ? 'bg-white text-[#004AAD] font-bold border border-[#004AAD] shadow-xs'
                    : 'bg-[#004AAD] text-white border border-white hover:bg-white hover:text-[#004AAD]'
                }`}
              >
                {modalTexts.navPageLabel(pg)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 pl-2 shrink-0">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => {
                setViewMode('paginated');
                setCurrentPage((prev) => Math.max(1, prev - 1));
              }}
              className="p-1 px-2.5 rounded text-xs font-bold bg-[#004AAD] text-white border border-white hover:bg-white hover:text-[#004AAD] disabled:opacity-40 transition cursor-pointer flex items-center gap-0.5"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{modalTexts.navPrev}</span>
            </button>
            <span className="text-white text-xs font-bold pl-1 pr-1 shrink-0">
              {modalTexts.pageIndicator(currentPage, TOTAL_CONTRACT_PAGES)}
            </span>
            <button
              type="button"
              disabled={currentPage >= TOTAL_CONTRACT_PAGES}
              onClick={() => {
                setViewMode('paginated');
                setCurrentPage((prev) => Math.min(TOTAL_CONTRACT_PAGES, prev + 1));
              }}
              className="p-1 px-2.5 rounded text-xs font-bold bg-[#004AAD] text-white border border-white hover:bg-white hover:text-[#004AAD] disabled:opacity-40 transition cursor-pointer flex items-center gap-0.5"
            >
              <span className="hidden sm:inline">{modalTexts.navNext}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3. DOCUMENT BODY CANVAS (Pages 1 of 6 through 6 of 6) */}
        <div
          ref={documentContainerRef}
          className="flex-1 min-h-0 w-full overflow-y-auto p-3 sm:p-5 bg-white space-y-4 custom-scrollbar text-[#004AAD]"
        >
          {/* SELECTED PAYMENT OPTION & QUICK SIGN / ADMIN REVIEW SUMMARY CARD */}
          <div className="w-full max-w-3xl mx-auto rounded-2xl border-2 border-[#004AAD] bg-[#004AAD] text-white p-4 sm:p-5 shadow-md space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/80">
                  Selected Payment Option
                </p>
                <p className="text-sm sm:text-base font-black text-white leading-tight mt-0.5">
                  {effectiveOption === '60_percent_first_month'
                    ? 'Option 2 — 60% First-Month Advance Placement Agreement'
                    : 'Option 1 — 23% Monthly Placement Service Agreement'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(readOnly || existingSignedData) && (
                  <span className="px-3 py-1 rounded-lg bg-white text-[#004AAD] text-[11px] font-black uppercase tracking-wider border border-white">
                    {effectiveContractStatus === 'approved'
                      ? 'Approved'
                      : effectiveContractStatus === 'rejected'
                        ? 'Rejected'
                        : 'Pending Review'}
                  </span>
                )}
                {!readOnly && currentPage !== TOTAL_CONTRACT_PAGES && (
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('paginated');
                      setCurrentPage(TOTAL_CONTRACT_PAGES);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-[#004AAD] font-black text-xs hover:bg-white/90 transition cursor-pointer shadow-xs"
                  >
                    <PenTool className="w-3.5 h-3.5 shrink-0" />
                    <span>Jump to Signature</span>
                  </button>
                )}
              </div>
            </div>

            {(readOnly || existingSignedData) && (
              <div className="bg-white text-[#004AAD] rounded-xl p-3.5 sm:p-4 border border-white space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                  <div>
                    <p className="text-[10px] font-black uppercase text-[#004AAD]/70">Tutor Name</p>
                    <p className="font-bold text-[#004AAD] break-words">{existingSignedData?.fullName || fullName || tutorName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-[#004AAD]/70">Contact</p>
                    <p className="font-bold text-[#004AAD] break-all">{existingSignedData?.phone || phone || tutorPhone || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-[#004AAD]/70">Signed Date</p>
                    <p className="font-bold text-[#004AAD]">{existingSignedData?.signedDate || date || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-[#004AAD]/70">Timestamp</p>
                    <p className="font-bold text-[#004AAD]">
                      {existingSignedData?.signedTimestamp
                        ? new Date(existingSignedData.signedTimestamp).toLocaleString()
                        : 'Recorded'}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#004AAD]/20 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-[10px] font-black uppercase text-[#004AAD]/70">Tutor CBE Account</p>
                    <p className="font-bold text-[#004AAD] font-mono break-all">
                      {cbeAccountNo || 'Not provided'}
                      {cbeAccountHolderName ? ` (${cbeAccountHolderName})` : ''}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-[#004AAD]/70">Tutor Telebirr</p>
                    <p className="font-bold text-[#004AAD] font-mono break-all">
                      {telebirrPhone || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-[#004AAD]/70">Tutor Bank of Abyssinia</p>
                    <p className="font-bold text-[#004AAD] font-mono break-all">
                      {abyssiniaAccount || 'Not provided'}
                    </p>
                  </div>
                </div>

                {/* Clear Handwritten Signature Preview */}
                <div className="pt-2 border-t border-[#004AAD]/20">
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#004AAD] mb-1.5">
                    Tutor Handwritten Signature
                  </p>
                  {existingSignedData?.signatureDataUrl || signatureDataUrl ? (
                    <div className="w-full bg-white border-2 border-[#004AAD] rounded-xl p-3 flex items-center justify-center min-h-[84px]">
                      <img
                        src={existingSignedData?.signatureDataUrl || signatureDataUrl}
                        alt={`Signature of ${existingSignedData?.fullName || tutorName}`}
                        className="max-h-24 max-w-full w-auto object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-full bg-white border-2 border-dashed border-[#004AAD]/50 rounded-xl p-3 text-center text-xs font-bold text-[#004AAD]">
                      Signature not recorded yet.
                    </div>
                  )}
                </div>

                {/* Admin Approval / Rejection / Download Row */}
                {(onApproveContract || onRejectContract) && (
                  <div className="pt-2 border-t border-[#004AAD]/20 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#004AAD]">
                      Admin Contract Review Actions:
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {onApproveContract && (
                        <button
                          type="button"
                          onClick={onApproveContract}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#004AAD] text-white text-xs font-black hover:opacity-95 transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{effectiveContractStatus === 'approved' ? 'Approved' : 'Approve Contract'}</span>
                        </button>
                      )}
                      {onRejectContract && (
                        <button
                          type="button"
                          onClick={onRejectContract}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#004AAD] border-2 border-[#004AAD] text-xs font-black hover:bg-[#004AAD] hover:text-white transition cursor-pointer"
                        >
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>{effectiveContractStatus === 'rejected' ? 'Rejected' : 'Reject Contract'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleDownloadContract}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#004AAD] border-2 border-[#004AAD] text-xs font-black hover:bg-[#004AAD] hover:text-white transition cursor-pointer"
                      >
                        <Download className="w-4 h-4 shrink-0" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ================= PAGE 1 OF 6 ================= */}
          {(viewMode === 'scroll' || currentPage === 1) && (
            <div className="w-full max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-5 sm:p-7 text-[#004AAD] space-y-4 border-2 border-[#004AAD] font-serif">
              {renderDocHeader()}

              <div className="text-center py-2.5 space-y-2">
                <div
                  className="inline-block px-5 py-1.5 rounded-lg bg-[#004AAD] text-white text-xs sm:text-sm font-black tracking-wide shadow-xs"
                  data-i18n="legalAgreementBadge"
                >
                  {modalTexts.legalAgreementBadge}
                </div>
                <p
                  className="text-xs sm:text-sm font-black text-[#004AAD] tracking-wide uppercase"
                  data-i18n="docWarningNotice"
                >
                  {modalTexts.docWarningNotice}
                </p>
              </div>

              <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                <div className="p-4 rounded-xl bg-[#004AAD] text-white border border-white space-y-2 shadow-xs">
                  <p className="font-bold text-white" data-i18n="clause_1_1">
                    {getLocalizedClauseText(AGREEMENT_SECTIONS.section1.clauses[0], activeLang).primary}
                  </p>
                  {viewFormat === 'bilingual' && (
                    <p className="italic text-white text-xs" data-i18n="clause_1_1_sec">
                      {getLocalizedClauseText(AGREEMENT_SECTIONS.section1.clauses[0], activeLang).secondary}
                    </p>
                  )}
                  <p className="text-xs font-bold text-white pt-1 border-t border-white">
                    {modalTexts.selectedLabel}: <span className="underline">{agreementNoString}</span>
                  </p>
                </div>

                <div className="pt-2">
                  <div
                    className="inline-block px-4 py-1.5 rounded-lg bg-[#004AAD] text-white text-xs sm:text-sm font-black mb-3"
                    data-i18n="sec2Title"
                  >
                    {modalTexts.sec2Title}
                  </div>
                  <div className="space-y-3 divide-y divide-[#004AAD]">
                    {AGREEMENT_SECTIONS.section2.clauses.slice(0, 8).map(renderClauseItem)}
                  </div>
                </div>
              </div>

              {renderDocFooter(1)}
            </div>
          )}

          {/* ================= PAGE 2 OF 6 ================= */}
          {(viewMode === 'scroll' || currentPage === 2) && (
            <div className="w-full max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-5 sm:p-7 text-[#004AAD] space-y-4 border-2 border-[#004AAD] font-serif">
              {renderDocHeader()}

              <div className="mb-3">
                <div
                  className="inline-block px-4 py-1.5 rounded-lg bg-[#004AAD] text-white text-xs sm:text-sm font-black"
                  data-i18n="sec2Title"
                >
                  {modalTexts.sec2Title} (2.9 – 2.16)
                </div>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm leading-relaxed text-[#004AAD] divide-y divide-[#004AAD]">
                {AGREEMENT_SECTIONS.section2.clauses.slice(8, 16).map(renderClauseItem)}
              </div>

              {renderDocFooter(2)}
            </div>
          )}

          {/* ================= PAGE 3 OF 6 ================= */}
          {(viewMode === 'scroll' || currentPage === 3) && (
            <div className="w-full max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-5 sm:p-7 text-[#004AAD] space-y-4 border-2 border-[#004AAD] font-serif">
              {renderDocHeader()}

              <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-[#004AAD]">
                <div className="p-4 rounded-xl bg-white border-2 border-[#004AAD] space-y-1">
                  {AGREEMENT_SECTIONS.section2.clauses.slice(16, 17).map(renderClauseItem)}
                </div>

                <div className="pt-2">
                  <div
                    className="inline-block px-4 py-1.5 rounded-lg bg-[#004AAD] text-white text-xs sm:text-sm font-black mb-3"
                    data-i18n="sec3Title"
                  >
                    {modalTexts.sec3Title}
                  </div>
                  <div className="space-y-3.5 divide-y divide-[#004AAD]">
                    {AGREEMENT_SECTIONS.section3.clauses.map(renderClauseItem)}
                  </div>
                </div>
              </div>

              {renderDocFooter(3)}
            </div>
          )}

          {/* ================= PAGE 4 OF 6 ================= */}
          {(viewMode === 'scroll' || currentPage === 4) && (
            <div className="w-full max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-5 sm:p-7 text-[#004AAD] space-y-4 border-2 border-[#004AAD] font-serif">
              {renderDocHeader()}

              <div className="mb-3">
                <div
                  className="inline-block px-4 py-1.5 rounded-lg bg-[#004AAD] text-white text-xs sm:text-sm font-black"
                  data-i18n="sec4Title"
                >
                  {modalTexts.sec4Title}
                </div>
              </div>

              {/* 4.1 New Membership Fee */}
              <div className="p-4 rounded-xl bg-[#004AAD] text-white border border-white space-y-1.5 text-xs sm:text-sm shadow-xs">
                <p className="font-bold text-white" data-i18n="clause_4_1">
                  {AGREEMENT_SECTIONS.section4.clauses[0].number}{' '}
                  {getLocalizedClauseText(AGREEMENT_SECTIONS.section4.clauses[0], activeLang).primary}
                </p>
                {viewFormat === 'bilingual' && (
                  <p className="italic text-white text-xs" data-i18n="clause_4_1_sec">
                    {getLocalizedClauseText(AGREEMENT_SECTIONS.section4.clauses[0], activeLang).secondary}
                  </p>
                )}
              </div>

              {/* 4.2 & 4.3 Trusted Payment Agreements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed">
                <div
                  className={`p-4 rounded-xl border-2 transition-all ${
                    effectiveOption === '23_percent_monthly'
                      ? 'border-white bg-[#004AAD] text-white shadow-xs'
                      : 'border-[#004AAD] bg-white text-[#004AAD]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3
                      className={`font-black text-sm ${
                        effectiveOption === '23_percent_monthly' ? 'text-white' : 'text-[#004AAD]'
                      }`}
                      data-i18n="plan1Header"
                    >
                      {modalTexts.plan1Header}
                    </h3>
                    {effectiveOption === '23_percent_monthly' && (
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-white text-[#004AAD] uppercase"
                        data-i18n="selectedPlanBadge"
                      >
                        {modalTexts.selectedLabel}
                      </span>
                    )}
                  </div>
                  <p
                    className={`font-bold text-xs ${
                      effectiveOption === '23_percent_monthly' ? 'text-white' : 'text-[#004AAD]'
                    }`}
                    data-i18n="clause_4_2"
                  >
                    {getLocalizedClauseText(AGREEMENT_SECTIONS.section4.clauses[1], activeLang).primary}
                  </p>
                  {viewFormat === 'bilingual' && (
                    <p
                      className={`italic text-[11px] mt-1 ${
                        effectiveOption === '23_percent_monthly' ? 'text-white' : 'text-[#004AAD]'
                      }`}
                      data-i18n="clause_4_2_sec"
                    >
                      {getLocalizedClauseText(AGREEMENT_SECTIONS.section4.clauses[1], activeLang).secondary}
                    </p>
                  )}

                  <div className="mt-3 p-2.5 rounded-lg bg-white border border-[#004AAD] text-xs space-y-1 text-[#004AAD]">
                    <p className="font-bold text-[#004AAD]" data-i18n="plan1ExampleLabel">
                      {modalTexts.plan1ExampleLabel}
                    </p>
                    <p className="text-[#004AAD] font-semibold" data-i18n="plan1ExampleText">
                      {modalTexts.plan1ExampleText}
                    </p>
                    {effectiveMonthlySalary > 0 && (
                      <p className="text-[#004AAD] font-black pt-1 border-t border-[#004AAD]/20">
                        Fee: {effectiveMonthlySalary.toLocaleString()} ETB/mo &rarr; 23%: {Math.round(effectiveMonthlySalary * 0.23).toLocaleString()} ETB/mo
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className={`p-4 rounded-xl border-2 transition-all ${
                    effectiveOption === '60_percent_first_month'
                      ? 'border-white bg-[#004AAD] text-white shadow-xs'
                      : 'border-[#004AAD] bg-white text-[#004AAD]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3
                      className={`font-black text-sm ${
                        effectiveOption === '60_percent_first_month' ? 'text-white' : 'text-[#004AAD]'
                      }`}
                      data-i18n="plan2Header"
                    >
                      {modalTexts.plan2Header}
                    </h3>
                    {effectiveOption === '60_percent_first_month' && (
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-white text-[#004AAD] uppercase"
                        data-i18n="selectedPlanBadge"
                      >
                        {modalTexts.selectedLabel}
                      </span>
                    )}
                  </div>
                  <p
                    className={`font-bold text-xs ${
                      effectiveOption === '60_percent_first_month' ? 'text-white' : 'text-[#004AAD]'
                    }`}
                    data-i18n="clause_4_3"
                  >
                    {getLocalizedClauseText(AGREEMENT_SECTIONS.section4.clauses[2], activeLang).primary}
                  </p>
                  {viewFormat === 'bilingual' && (
                    <p
                      className={`italic text-[11px] mt-1 ${
                        effectiveOption === '60_percent_first_month' ? 'text-white' : 'text-[#004AAD]'
                      }`}
                      data-i18n="clause_4_3_sec"
                    >
                      {getLocalizedClauseText(AGREEMENT_SECTIONS.section4.clauses[2], activeLang).secondary}
                    </p>
                  )}

                  <div className="mt-3 p-2.5 rounded-lg bg-white border border-[#004AAD] text-xs space-y-1 text-[#004AAD]">
                    <p className="font-bold text-[#004AAD]" data-i18n="plan2ExampleLabel">
                      {modalTexts.plan2ExampleLabel}
                    </p>
                    <p className="text-[#004AAD] font-semibold" data-i18n="plan2ExampleText">
                      {modalTexts.plan2ExampleText}
                    </p>
                    {effectiveMonthlySalary > 0 && (
                      <p className="text-[#004AAD] font-black pt-1 border-t border-[#004AAD]/20">
                        Fee: {effectiveMonthlySalary.toLocaleString()} ETB/mo &rarr; 60%: {Math.round(effectiveMonthlySalary * 0.6).toLocaleString()} ETB
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* 4.4 & 4.5 CBE Monthly Payment & Attendance Verification */}
              <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-[#004AAD] border-t border-[#004AAD] pt-4 divide-y divide-[#004AAD]">
                {AGREEMENT_SECTIONS.section4.clauses.slice(3).map(renderClauseItem)}

                <div
                  className="p-3 bg-[#004AAD] text-white rounded-xl border border-white text-xs font-sans shadow-xs"
                  data-i18n="paymentNoticeBanner"
                >
                  &check; <strong>{modalTexts.paymentNoticeBanner}</strong>
                </div>
              </div>

              {renderDocFooter(4)}
            </div>
          )}

          {/* ================= PAGE 5 OF 6 ================= */}
          {(viewMode === 'scroll' || currentPage === 5) && (
            <div className="w-full max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-5 sm:p-7 text-[#004AAD] space-y-4 border-2 border-[#004AAD] font-serif">
              {renderDocHeader()}

              <div className="mb-3">
                <div
                  className="inline-block px-4 py-1.5 rounded-lg bg-[#004AAD] text-white text-xs sm:text-sm font-black"
                  data-i18n="sec5Title"
                >
                  {modalTexts.sec5Title}
                </div>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm leading-relaxed text-[#004AAD] divide-y divide-[#004AAD]">
                {AGREEMENT_SECTIONS.section5.clauses.map(renderClauseItem)}
              </div>

              {renderDocFooter(5)}
            </div>
          )}

          {/* ================= PAGE 6 OF 6: ACKNOWLEDGMENT & ARTICLE 6.3 SIGNATURES ================= */}
          {(viewMode === 'scroll' || currentPage === 6) && (
            <div className="w-full max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-5 sm:p-7 text-[#004AAD] space-y-4 border-2 border-[#004AAD] font-serif">
              {renderDocHeader()}

              <div className="mb-3">
                <div
                  className="inline-block px-4 py-1.5 rounded-lg bg-[#004AAD] text-white text-xs sm:text-sm font-black"
                  data-i18n="sec6Title"
                >
                  {modalTexts.sec6Title}
                </div>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm leading-relaxed text-[#004AAD] mb-4 font-sans">
                <div className="p-4 rounded-xl bg-[#004AAD] text-white border border-white font-serif space-y-1 shadow-xs">
                  <p className="font-bold text-white" data-i18n="clause_6_1">
                    {AGREEMENT_SECTIONS.section6.clauses[0].number}{' '}
                    {getLocalizedClauseText(AGREEMENT_SECTIONS.section6.clauses[0], activeLang).primary}
                  </p>
                  {viewFormat === 'bilingual' && (
                    <p className="italic text-xs text-white mt-1" data-i18n="clause_6_1_sec">
                      {getLocalizedClauseText(AGREEMENT_SECTIONS.section6.clauses[0], activeLang).secondary}
                    </p>
                  )}
                </div>

                <div className="text-xs text-[#004AAD] space-y-1">
                  <p className="font-semibold text-[#004AAD]" data-i18n="clause_6_2">
                    {AGREEMENT_SECTIONS.section6.clauses[1].number}{' '}
                    {getLocalizedClauseText(AGREEMENT_SECTIONS.section6.clauses[1], activeLang).primary}
                  </p>
                  {viewFormat === 'bilingual' && (
                    <p className="italic text-[#004AAD]" data-i18n="clause_6_2_sec">
                      {getLocalizedClauseText(AGREEMENT_SECTIONS.section6.clauses[1], activeLang).secondary}
                    </p>
                  )}
                </div>
              </div>

              {/* ARTICLE 6.3 SIGNATURES FORM */}
              <div className="p-5 rounded-2xl bg-[#004AAD] text-white border-2 border-white font-sans space-y-4 shadow-md">
                <div className="border-b border-white pb-2">
                  <h3
                    className="text-sm font-black text-white flex flex-wrap items-center gap-1.5"
                    data-i18n="signatureSectionTitle"
                  >
                    <span>{modalTexts.signatureSectionTitle}</span>
                    <span className="text-xs text-white font-normal">
                      {modalTexts.eachInfoRecent}
                    </span>
                  </h3>
                  <p className="text-xs text-white font-bold mt-0.5" data-i18n="signatureLabel">
                    {modalTexts.signatureLabel}
                  </p>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-white border-2 border-[#004AAD] text-[#004AAD] text-xs font-black flex items-center gap-2">
                    <Info className="w-4 h-4 shrink-0 text-[#004AAD]" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div>
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldFullName} <span className="text-white">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={readOnly}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-bold focus:ring-2 focus:ring-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldPaymentAgreementNo} <span className="text-white">*</span>
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={agreementNoString}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-bold cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldEmail} <span className="text-white">*</span>
                    </label>
                    <input
                      type="email"
                      disabled={readOnly}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-bold focus:ring-2 focus:ring-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldPhone} <span className="text-white">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={readOnly}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-bold focus:ring-2 focus:ring-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldCbeAccountNo} <span className="text-white">*</span>
                    </label>
                    <input
                      ref={cbeAccountInputRef}
                      type="text"
                      disabled={readOnly}
                      required={!readOnly}
                      aria-required="true"
                      aria-invalid={Boolean(cbeAccountError)}
                      placeholder="e.g. 1000..."
                      value={cbeAccountNo}
                      onChange={(e) => {
                        setCbeAccountNo(e.target.value);
                        if (cbeAccountError && e.target.value.trim()) {
                          setCbeAccountError('');
                        }
                        if (formError) setFormError('');
                      }}
                      className={`w-full px-3 py-2 rounded-xl border-2 bg-white text-[#004AAD] font-bold focus:ring-2 focus:ring-white focus:outline-none ${
                        cbeAccountError ? 'border-white ring-2 ring-white' : 'border-[#004AAD]'
                      }`}
                    />
                    {cbeAccountError && !readOnly && (
                      <p role="alert" className="mt-1.5 px-2.5 py-1 rounded-lg bg-white text-[#004AAD] text-[11px] font-black flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0 text-[#004AAD]" />
                        <span>{cbeAccountError}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldCbeHolderName} <span className="text-white">*</span>
                    </label>
                    <input
                      ref={cbeHolderInputRef}
                      type="text"
                      disabled={readOnly}
                      required={!readOnly}
                      aria-required="true"
                      aria-invalid={Boolean(cbeHolderError)}
                      placeholder="Enter CBE account holder's full name"
                      value={cbeAccountHolderName}
                      onChange={(e) => {
                        setCbeAccountHolderName(e.target.value);
                        if (cbeHolderError && e.target.value.trim()) {
                          setCbeHolderError('');
                        }
                        if (formError) setFormError('');
                      }}
                      className={`w-full px-3 py-2 rounded-xl border-2 bg-white text-[#004AAD] font-bold focus:ring-2 focus:ring-white focus:outline-none ${
                        cbeHolderError ? 'border-white ring-2 ring-white' : 'border-[#004AAD]'
                      }`}
                    />
                    {cbeHolderError && !readOnly && (
                      <p role="alert" className="mt-1.5 px-2.5 py-1 rounded-lg bg-white text-[#004AAD] text-[11px] font-black flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0 text-[#004AAD]" />
                        <span>{cbeHolderError}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldTelebirrOptional}{' '}
                      <span className="text-white/80 font-normal">{modalTexts.optionalTag}</span>
                    </label>
                    <input
                      type="tel"
                      disabled={readOnly}
                      placeholder="e.g. 09..."
                      value={telebirrPhone}
                      onChange={(e) => setTelebirrPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-bold focus:ring-2 focus:ring-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldAbyssiniaOptional}{' '}
                      <span className="text-white/80 font-normal">{modalTexts.optionalTag}</span>
                    </label>
                    <input
                      type="text"
                      disabled={readOnly}
                      placeholder="Optional account number"
                      value={abyssiniaAccount}
                      onChange={(e) => setAbyssiniaAccount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-bold focus:ring-2 focus:ring-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-white font-bold mb-1">
                      {modalTexts.fieldDateOfSigning} <span className="text-white">*</span>
                    </label>
                    <input
                      type="date"
                      disabled={readOnly}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#004AAD] bg-white text-[#004AAD] font-bold focus:ring-2 focus:ring-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* OFFICIAL ADOR CENTER BANK TRANSFER ACCOUNTS */}
                <div className="p-3 rounded-xl bg-white text-[#004AAD] border-2 border-[#004AAD] text-xs space-y-1.5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#004AAD]">
                    Official Ador Tutorial Center Bank Transfer Accounts
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px] font-bold">
                    {ADOR_CONTRACT_BANK_ACCOUNTS.map((acc) => (
                      <div key={acc.label} className="p-2 rounded-lg border border-[#004AAD]/30 bg-white">
                        <p className="text-[10px] font-sans font-extrabold uppercase text-[#004AAD]/80">{acc.label}</p>
                        <p className="text-[#004AAD] font-black break-all">{acc.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* DIGITAL SIGNATURE AREA */}
                <div className="pt-3 w-full max-w-full overflow-hidden">
                  <div className="flex flex-col items-center justify-center text-center gap-2 mb-3">
                    <label className="block text-white font-black text-xs sm:text-sm uppercase tracking-wider">
                      {modalTexts.signatureLabel} <span className="text-white">*</span>
                    </label>
                    {!readOnly && (
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border-2 border-white bg-white text-[#004AAD] shadow-xs">
                          <PenTool className="w-3.5 h-3.5" />
                          <span>{modalTexts.modeDraw}</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleUndoStroke}
                          disabled={!canUndo}
                          className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border-2 border-white bg-[#004AAD] text-white hover:bg-white hover:text-[#004AAD] disabled:opacity-40 transition-all cursor-pointer"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          <span>Undo</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleRedoStroke}
                          disabled={!canRedo}
                          className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border-2 border-white bg-[#004AAD] text-white hover:bg-white hover:text-[#004AAD] disabled:opacity-40 transition-all cursor-pointer"
                        >
                          <Redo2 className="w-3.5 h-3.5" />
                          <span>Redo</span>
                        </button>
                        <button
                          type="button"
                          onClick={clearCanvas}
                          className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border-2 border-white bg-[#004AAD] text-white hover:bg-white hover:text-[#004AAD] transition-all cursor-pointer"
                        >
                          <Eraser className="w-3.5 h-3.5" />
                          <span>{modalTexts.clearBtn}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {readOnly ? (
                    existingSignedData?.signatureDataUrl || signatureDataUrl ? (
                      <div className="p-3 bg-white rounded-xl border-2 border-[#004AAD] flex items-center justify-center w-full max-w-full overflow-hidden text-[#004AAD]">
                        <img
                          src={resolveContractAssetDisplayUrl(existingSignedData?.signatureDataUrl || signatureDataUrl)}
                          onError={(e) => {
                            const rawSig = existingSignedData?.signatureDataUrl || signatureDataUrl;
                            const fallback = getContractAssetFallbackUrl(rawSig);
                            const img = e.currentTarget;
                            if (fallback && img.dataset.fallbackApplied !== '1') {
                              img.dataset.fallbackApplied = '1';
                              img.src = fallback;
                            }
                          }}
                          alt="Signed Signature"
                          className="max-h-24 max-w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="p-3 bg-white rounded-xl border-2 border-dashed border-[#004AAD] text-center text-xs text-[#004AAD] font-bold">
                        Not Yet Signed — No signature image recorded
                      </div>
                    )
                  ) : (
                    <div className="relative w-full max-w-full border-2 border-dashed border-[#004AAD] bg-white rounded-xl overflow-hidden cursor-crosshair box-border text-[#004AAD]">
                      <canvas
                        ref={canvasRef}
                        width={640}
                        height={150}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="w-full max-w-full h-36 touch-none block"
                      />
                      {!hasDrawn && (
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-[#004AAD] text-xs font-bold gap-1.5 select-none px-2 text-center">
                          <PenTool className="w-4 h-4 text-[#004AAD]" />
                          <span>{modalTexts.drawPlaceholder}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* CONSENT CHECKBOX */}
                <div className="pt-2">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={agreedCheck}
                      onChange={(e) => setAgreedCheck(e.target.checked)}
                      className="mt-0.5 rounded border-2 border-[#004AAD] text-[#004AAD] focus:ring-white accent-[#004AAD] w-4 h-4 shrink-0 bg-white"
                    />
                    <span className="text-xs text-white leading-relaxed font-bold">
                      {modalTexts.consentCheckbox}
                    </span>
                  </label>
                </div>
              </div>

              {/* Share & Telegram Footer */}
              <div className="mt-6 p-4 rounded-xl bg-white text-[#004AAD] text-[11px] font-sans text-center space-y-1 border-2 border-[#004AAD] shadow-sm">
                <p className="font-bold text-[#004AAD]">
                  Ador Tutorial Center — አዶር ቲዩቶሪያል ሴንተር | www.adortutorial.com | Info@adortutorial.com | +251912629431
                </p>
                <p className="text-[#004AAD] font-semibold">{modalTexts.shareBannerText}</p>
                <p className="text-[#004AAD] font-mono text-[10px] font-bold">
                  Telegram: @ADORTUTORS | https://t.me/ADORTUTOR | www.adortutorial.com
                </p>
              </div>

              {renderDocFooter(6)}
            </div>
          )}
        </div>

        {/* 4. PINNED BOTTOM ACTION BAR */}
        <div className="w-full p-3 bg-[#004AAD] border-t border-white shrink-0 flex items-center justify-between gap-2 text-white">
          <span className="text-white text-xs font-semibold hidden sm:inline">
            {(existingSignedData && (existingSignedData.signatureDataUrl || existingSignedData.contractPdfUrl)) ? (
              <span className="text-white font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-white" />{' '}
                {modalTexts.signedOnLabel(existingSignedData?.signedDate || date)}
              </span>
            ) : readOnly ? (
              <span className="text-white font-bold">Not Yet Signed</span>
            ) : (
              <span>{modalTexts.reviewPrompt}</span>
            )}
          </span>
          <div className="flex flex-wrap items-center gap-2 ml-auto w-full sm:w-auto justify-end">
            {readOnly && onApproveContract && (
              <button
                type="button"
                onClick={onApproveContract}
                className="px-3.5 py-2 rounded-lg text-xs font-black bg-white text-[#004AAD] border border-white hover:bg-white/90 transition cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{effectiveContractStatus === 'approved' ? 'Approved' : 'Approve'}</span>
              </button>
            )}
            {readOnly && onRejectContract && (
              <button
                type="button"
                onClick={onRejectContract}
                className="px-3.5 py-2 rounded-lg text-xs font-black border border-white text-white hover:bg-white hover:text-[#004AAD] transition cursor-pointer flex items-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{effectiveContractStatus === 'rejected' ? 'Rejected' : 'Reject'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-white text-white hover:bg-white hover:text-[#004AAD] transition cursor-pointer"
            >
              {readOnly ? modalTexts.closeBtn : modalTexts.cancelBtn}
            </button>
            {!readOnly && (
              <button
                type="button"
                disabled={isSubmittingSign}
                onClick={() => {
                  if (currentPage !== TOTAL_CONTRACT_PAGES) {
                    setViewMode('paginated');
                    setCurrentPage(TOTAL_CONTRACT_PAGES);
                  } else {
                    handleCompleteSign();
                  }
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-white text-[#004AAD] border border-[#004AAD] hover:bg-white/90 disabled:opacity-60 transition cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#004AAD]" />
                <span>
                  {isSubmittingSign
                    ? 'Saving Signed Contract...'
                    : currentPage === TOTAL_CONTRACT_PAGES
                      ? modalTexts.submitSignBtn
                      : modalTexts.goToSignPageBtn}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
