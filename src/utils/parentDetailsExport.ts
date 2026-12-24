import {
  formatReadableTimestamp,
  normalizeParentExportRecord,
  type NormalizedParentExportRecord,
} from './parentExportNormalizer';
export {
  extractPreferredContactMethods,
  formatReadableTimestamp,
  formatReadableDeliveryMode,
  formatReadableStatus,
  normalizeParentExportRecord,
  type NormalizedParentExportRecord,
} from './parentExportNormalizer';

const NOT_SPECIFIED = 'Not specified';

const sanitizeFileSlug = (raw: string): string => {
  const cleaned = raw
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 48);
  return cleaned || 'Record';
};

export const escapeHtml = (val: string): string =>
  val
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

export const downloadParentDetailsPdf = async (
  rawRecords: any | any[],
  options?: { fileName?: string }
): Promise<boolean> => {
  const inputList = Array.isArray(rawRecords) ? rawRecords : [rawRecords];
  if (inputList.length === 0) return false;

  const records = inputList.map((item, idx) => normalizeParentExportRecord(item, idx));
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');

  const ROYAL_BLUE = rgb(0 / 255, 74 / 255, 173 / 255); // #004AAD
  const WHITE = rgb(1, 1, 1); // #FFFFFF

  const PAGE_W = 595.28; // A4 width
  const PAGE_H = 841.89; // A4 height
  const MARGIN = 34;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const FOOTER_Y = 26;

  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const exportNowFormatted = formatReadableTimestamp(Date.now());
  const dateTag = new Date().toISOString().split('T')[0];

  pdfDoc.setTitle(
    records.length === 1
      ? `Ador Parent Details - ${records[0].parentFullName}`
      : `Ador Parent Registration Roster (${records.length} Parents)`
  );
  pdfDoc.setAuthor('Ador Tutorial Center');
  pdfDoc.setSubject('Parent Registration & Tutoring Request Summary');

  const measureTextWidthSafe = (text: string, font: any, size: number): number => {
    if (!hasNonWinAnsi(text)) {
      return font.widthOfTextAtSize(text, size);
    }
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
      const scaleFactor =
        maxWidth && raster.widthPt > maxWidth ? maxWidth / raster.widthPt : 1;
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
    const headerH = 68;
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

    await drawSafeText(page, 'ADOR TUTORIAL CENTER', MARGIN + 14, headerTop - 24, 15, true, true);
    await drawSafeText(page, subtitleText, MARGIN + 14, headerTop - 42, 9.5, true, true);
    await drawSafeText(
      page,
      'Parent Registration & Tutoring Request Summary',
      MARGIN + 14,
      headerTop - 56,
      8.5,
      false,
      true
    );

    const contactLine1 = '+251912629431 | Info@adortutorial.com';
    const contactLine2 = 'www.adortutorial.com';
    const exportLine = `Exported: ${exportNowFormatted}`;

    const c1W = measureTextWidthSafe(contactLine1, fontBold, 8.5);
    const c2W = measureTextWidthSafe(contactLine2, fontRegular, 8.5);
    const expW = measureTextWidthSafe(exportLine, fontRegular, 8);

    await drawSafeText(page, contactLine1, PAGE_W - MARGIN - 14 - c1W, headerTop - 22, 8.5, true, true);
    await drawSafeText(page, contactLine2, PAGE_W - MARGIN - 14 - c2W, headerTop - 36, 8.5, false, true);
    await drawSafeText(page, exportLine, PAGE_W - MARGIN - 14 - expW, headerTop - 52, 8, false, true);

    return headerBottom - 12;
  };

  const drawSectionBar = async (page: any, topY: number, title: string): Promise<number> => {
    const barH = 22;
    page.drawRectangle({
      x: MARGIN,
      y: topY - barH,
      width: CONTENT_W,
      height: barH,
      color: ROYAL_BLUE,
    });
    await drawSafeText(page, title.toUpperCase(), MARGIN + 10, topY - 15, 9, true, true);
    return topY - barH;
  };

  interface KeyValueItem {
    label: string;
    value: string;
    fullWidth?: boolean;
    badges?: string[];
  }

  const measureKeyValueSectionHeight = (items: KeyValueItem[]): number => {
    const padX = 10;
    const halfW = CONTENT_W / 2 - padX * 2;
    const fullW = CONTENT_W - padX * 2;
    let totalH = 8; // top/bottom padding
    let idx = 0;

    const calcSingleHeight = (item: KeyValueItem, availW: number): number => {
      if (item.badges && item.badges.length > 0) {
        let bx = 0;
        let badgeRows = 1;
        for (const badge of item.badges) {
          const bw = measureTextWidthSafe(badge, fontBold, 8) + 14;
          if (bx + bw > availW && bx > 0) {
            badgeRows++;
            bx = 0;
          }
          bx += bw + 6;
        }
        return 14 + badgeRows * 19 + 4;
      }
      const valLines = wrapTextLines(item.value, fontBold, 9, availW);
      return 13 + valLines.length * 12 + 5;
    };

    while (idx < items.length) {
      const current = items[idx];
      if (current.fullWidth) {
        totalH += calcSingleHeight(current, fullW) + 4;
        idx += 1;
      } else {
        const next = idx + 1 < items.length && !items[idx + 1].fullWidth ? items[idx + 1] : null;
        const h1 = calcSingleHeight(current, halfW);
        const h2 = next ? calcSingleHeight(next, halfW) : 0;
        totalH += Math.max(h1, h2) + 4;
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

    const padX = 10;
    const halfW = CONTENT_W / 2 - padX * 2;
    const fullW = CONTENT_W - padX * 2;
    const midX = MARGIN + CONTENT_W / 2;
    let cursorY = bodyTopY - 6;
    let idx = 0;

    const drawCell = async (item: KeyValueItem, cellX: number, cellTopY: number, availW: number): Promise<number> => {
      await drawSafeText(page, item.label.toUpperCase(), cellX, cellTopY - 9, 7.5, false, false, availW);
      if (item.badges && item.badges.length > 0) {
        let bx = cellX;
        let by = cellTopY - 26;
        let rowsUsed = 1;
        for (const badge of item.badges) {
          const bw = measureTextWidthSafe(badge, fontBold, 8) + 14;
          if (bx + bw > cellX + availW && bx > cellX) {
            rowsUsed++;
            bx = cellX;
            by -= 19;
          }
          page.drawRectangle({
            x: bx,
            y: by,
            width: bw,
            height: 15,
            color: ROYAL_BLUE,
          });
          await drawSafeText(page, badge, bx + 7, by + 4.5, 8, true, true, bw - 10);
          bx += bw + 6;
        }
        return 14 + rowsUsed * 19 + 4;
      }
      const valLines = wrapTextLines(item.value, fontBold, 9, availW);
      let lineY = cellTopY - 21;
      for (const line of valLines) {
        await drawSafeText(page, line, cellX, lineY, 9, true, false, availW);
        lineY -= 12;
      }
      return 13 + valLines.length * 12 + 5;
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
            thickness: 0.5,
            color: ROYAL_BLUE,
          });
          cursorY -= 4;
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
            end: { x: midX, y: rowTopY - rowH + 4 },
            thickness: 0.5,
            color: ROYAL_BLUE,
          });
        }
        cursorY -= rowH;
        idx += next ? 2 : 1;
        if (idx < items.length) {
          page.drawLine({
            start: { x: MARGIN + 8, y: cursorY + 1 },
            end: { x: PAGE_W - MARGIN - 8, y: cursorY + 1 },
            thickness: 0.5,
            color: ROYAL_BLUE,
          });
          cursorY -= 4;
        }
      }
    }

    return bodyBottomY - 10;
  };

  const renderSingleParentPages = async (rec: NormalizedParentExportRecord) => {
    let page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    let cursorY = await drawBrandedHeader(page, `Parent Record: ${rec.parentFullName} (${rec.id})`);

    // Record Identity Strip
    const stripH = 44;
    page.drawRectangle({
      x: MARGIN,
      y: cursorY - stripH,
      width: CONTENT_W,
      height: stripH,
      color: WHITE,
      borderColor: ROYAL_BLUE,
      borderWidth: 1.5,
    });

    await drawSafeText(page, rec.parentFullName, MARGIN + 12, cursorY - 18, 12, true, false, 310);
    await drawSafeText(
      page,
      `ID: ${rec.id}  |  Student: ${rec.studentFullName}  |  Registered: ${rec.registrationTimestamp}`,
      MARGIN + 12,
      cursorY - 34,
      8,
      false,
      false,
      360
    );

    const statusBadgeW = Math.max(88, measureTextWidthSafe(rec.statusLabel, fontBold, 8) + 18);
    page.drawRectangle({
      x: PAGE_W - MARGIN - 10 - statusBadgeW,
      y: cursorY - 22,
      width: statusBadgeW,
      height: 15,
      color: rec.isApproved ? ROYAL_BLUE : WHITE,
      borderColor: ROYAL_BLUE,
      borderWidth: 1,
    });
    await drawSafeText(
      page,
      rec.statusLabel,
      PAGE_W - MARGIN - 10 - statusBadgeW + 9,
      cursorY - 17,
      7.5,
      true,
      rec.isApproved
    );

    const modeBadgeText = rec.deliveryMode;
    const modeBadgeW = Math.min(180, Math.max(88, measureTextWidthSafe(modeBadgeText, fontBold, 7.5) + 14));
    page.drawRectangle({
      x: PAGE_W - MARGIN - 10 - modeBadgeW,
      y: cursorY - 40,
      width: modeBadgeW,
      height: 14,
      color: WHITE,
      borderColor: ROYAL_BLUE,
      borderWidth: 0.8,
    });
    await drawSafeText(
      page,
      modeBadgeText,
      PAGE_W - MARGIN - 10 - modeBadgeW + 7,
      cursorY - 35.5,
      7.5,
      true,
      false,
      modeBadgeW - 10
    );

    cursorY -= stripH + 10;

    const sections: Array<{ title: string; items: KeyValueItem[] }> = [
      {
        title: '1. Parent & Contact Information',
        items: [
          { label: 'Parent Full Name', value: rec.parentFullName },
          { label: 'Registration ID', value: rec.id },
          { label: 'Primary Phone Number', value: rec.phoneNumber1 },
          { label: 'Secondary Phone Number', value: rec.phoneNumber2 },
          { label: 'Email Address', value: rec.email },
          { label: 'Telegram Username', value: rec.telegramUsername },
          { label: 'City & Sub-City', value: rec.city !== NOT_SPECIFIED || rec.subcity !== NOT_SPECIFIED ? `${rec.city}, ${rec.subcity}` : NOT_SPECIFIED },
          { label: 'Specific Area & Landmark', value: rec.specificArea !== NOT_SPECIFIED || rec.landmark !== NOT_SPECIFIED ? `${rec.specificArea}${rec.landmark !== NOT_SPECIFIED ? ` (Near ${rec.landmark})` : ''}` : NOT_SPECIFIED },
          { label: 'Registration Date & Time', value: rec.registrationTimestamp },
          { label: 'Current Status', value: rec.statusLabel },
        ],
      },
      {
        title: '2. Student & Academic Requirements',
        items: [
          { label: 'Student Full Name(s)', value: rec.studentFullName },
          { label: 'Grade Level', value: rec.gradeLevel },
          { label: 'Current School', value: rec.currentSchool },
          { label: 'Tutoring Mode', value: rec.deliveryMode },
          { label: 'Requested Subjects', value: rec.requestedSubjects, fullWidth: true },
          { label: 'Curriculum & Track Specifications', value: rec.curriculumDetails, fullWidth: true },
          { label: 'Subscribed Programs / Services', value: rec.programsSubscribed, fullWidth: true },
          ...(rec.specialNeeds !== NOT_SPECIFIED
            ? [{ label: 'Special Needs & Accessibility Support', value: rec.specialNeeds, fullWidth: true }]
            : []),
          ...(rec.customLanguageOrService !== NOT_SPECIFIED
            ? [{ label: 'Custom Language / Unlisted Service Request', value: rec.customLanguageOrService, fullWidth: true }]
            : []),
        ],
      },
      {
        title: '3. Schedule Time & Preferred Contact Methods',
        items: [
          {
            label: 'Preferred Contact Methods',
            value: rec.preferredContactMethodsDisplay,
            badges: rec.preferredContactMethods.length > 0 ? rec.preferredContactMethods : undefined,
          },
          { label: 'Available Communication Time', value: rec.availableCommunicationTime },
          { label: 'Preferred Tutoring Days', value: rec.preferredDays },
          { label: 'Preferred Time Slots', value: rec.preferredTimeSlots },
          { label: 'Session Hours / Daily Duration', value: rec.sessionHours },
          { label: 'Preferred Start Date & Commitment', value: rec.startDate !== NOT_SPECIFIED ? `${rec.startDate} (${rec.yearlyCommitment})` : rec.yearlyCommitment },
        ],
      },
      {
        title: '4. Payment Verification & Additional Notes',
        items: [
          { label: 'Payment Method', value: rec.paymentMethod },
          { label: 'Transaction Reference', value: rec.transactionReference },
          { label: 'Additional Notes', value: rec.additionalNotes, fullWidth: true },
        ],
      },
    ];

    for (const sec of sections) {
      const neededH = 22 + measureKeyValueSectionHeight(sec.items) + 12;
      if (cursorY - neededH < FOOTER_Y + 18) {
        page = pdfDoc.addPage([PAGE_W, PAGE_H]);
        cursorY = await drawBrandedHeader(page, `Parent Record (Cont.): ${rec.parentFullName} (${rec.id})`);
      }
      cursorY = await drawKeyValueSection(page, cursorY, sec.title, sec.items);
    }
  };

  // Multi-parent export: Page 1+ Tabular Roster Overview, followed by complete atomic Detail Pages
  if (records.length > 1) {
    let rosterPage = pdfDoc.addPage([PAGE_W, PAGE_H]);
    let cursorY = await drawBrandedHeader(
      rosterPage,
      `Parent Registration Roster (${records.length} Records)`
    );

    const approvedCount = records.filter((r) => r.isApproved).length;
    const declinedCount = records.filter((r) => r.isDeclined).length;
    const pendingCount = records.length - approvedCount - declinedCount;

    // Summary stats bar
    const statsH = 30;
    const statsW = CONTENT_W / 4;
    const statItems = [
      { label: 'TOTAL REGISTERED', val: String(records.length), filled: true },
      { label: 'APPROVED', val: String(approvedCount), filled: true },
      { label: 'PENDING REVIEW', val: String(pendingCount), filled: false },
      { label: 'DECLINED', val: String(declinedCount), filled: false },
    ];
    for (let i = 0; i < statItems.length; i++) {
      const st = statItems[i];
      const sx = MARGIN + i * statsW;
      rosterPage.drawRectangle({
        x: sx,
        y: cursorY - statsH,
        width: statsW - (i < 3 ? 4 : 0),
        height: statsH,
        color: st.filled ? ROYAL_BLUE : WHITE,
        borderColor: ROYAL_BLUE,
        borderWidth: 1,
      });
      await drawSafeText(rosterPage, st.label, sx + 8, cursorY - 11, 7, true, st.filled);
      await drawSafeText(rosterPage, st.val, sx + 8, cursorY - 24, 11, true, st.filled);
    }
    cursorY -= statsH + 10;

    const cols = [
      { label: 'ID', width: 42 },
      { label: 'Parent & Student', width: 105 },
      { label: 'Contact & Methods', width: 112 },
      { label: 'Grade, Mode & Subjects', width: 112 },
      { label: 'Schedule Time', width: 92 },
      { label: 'Status', width: CONTENT_W - (42 + 105 + 112 + 112 + 92) },
    ];

    const drawRosterTableHeader = async (p: any, topY: number): Promise<number> => {
      const thH = 22;
      p.drawRectangle({
        x: MARGIN,
        y: topY - thH,
        width: CONTENT_W,
        height: thH,
        color: ROYAL_BLUE,
      });
      let cx = MARGIN;
      for (const col of cols) {
        await drawSafeText(p, col.label, cx + 5, topY - 14.5, 7.5, true, true, col.width - 8);
        cx += col.width;
      }
      return topY - thH;
    };

    cursorY = await drawRosterTableHeader(rosterPage, cursorY);

    for (const rec of records) {
      const cellTexts = [
        rec.id,
        `${rec.parentFullName}\nStudent: ${rec.studentFullName}`,
        `${rec.phoneNumber1}\nMethods: ${rec.preferredContactMethodsDisplay}`,
        `${rec.gradeLevel} | ${rec.deliveryMode}\n${rec.requestedSubjects}`,
        `${rec.preferredDays}\n${rec.preferredTimeSlots} (${rec.sessionHours})`,
        rec.statusLabel,
      ];

      const wrappedCols = cellTexts.map((txt, cIdx) =>
        wrapTextLines(txt, cIdx === 0 ? fontBold : fontRegular, 7.5, cols[cIdx].width - 10)
      );
      const maxLines = Math.max(...wrappedCols.map((l) => l.length));
      const rowH = Math.max(26, maxLines * 10 + 10);

      if (cursorY - rowH < FOOTER_Y + 20) {
        rosterPage = pdfDoc.addPage([PAGE_W, PAGE_H]);
        cursorY = await drawBrandedHeader(
          rosterPage,
          `Parent Registration Roster (Continued — ${records.length} Records)`
        );
        cursorY = await drawRosterTableHeader(rosterPage, cursorY);
      }

      rosterPage.drawRectangle({
        x: MARGIN,
        y: cursorY - rowH,
        width: CONTENT_W,
        height: rowH,
        color: WHITE,
        borderColor: ROYAL_BLUE,
        borderWidth: 0.75,
      });

      let cx = MARGIN;
      for (let cIdx = 0; cIdx < cols.length; cIdx++) {
        if (cIdx > 0) {
          rosterPage.drawLine({
            start: { x: cx, y: cursorY },
            end: { x: cx, y: cursorY - rowH },
            thickness: 0.5,
            color: ROYAL_BLUE,
          });
        }
        let lineY = cursorY - 12;
        for (const line of wrappedCols[cIdx]) {
          await drawSafeText(
            rosterPage,
            line,
            cx + 5,
            lineY,
            7.5,
            cIdx === 0 || cIdx === 5,
            false,
            cols[cIdx].width - 10
          );
          lineY -= 10;
        }
        cx += cols[cIdx].width;
      }

      cursorY -= rowH;
    }
  }

  for (const rec of records) {
    await renderSingleParentPages(rec);
  }

  // Stamp branded footer + Page X of Y on every page
  const allPages = pdfDoc.getPages();
  const totalPages = allPages.length;
  for (let i = 0; i < totalPages; i++) {
    const p = allPages[i];
    p.drawLine({
      start: { x: MARGIN, y: FOOTER_Y + 12 },
      end: { x: PAGE_W - MARGIN, y: FOOTER_Y + 12 },
      thickness: 0.8,
      color: ROYAL_BLUE,
    });
    const footerLeft =
      'Ador Tutorial & Educational Support Portal  •  Addis Ababa | Adama | Bishoftu | Hawassa | Bahir Dar | Gonder';
    const footerRight = `Page ${i + 1} of ${totalPages}`;
    p.drawText(footerLeft, {
      x: MARGIN,
      y: FOOTER_Y,
      size: 7.5,
      font: fontRegular,
      color: ROYAL_BLUE,
    });
    const frW = fontBold.widthOfTextAtSize(footerRight, 8);
    p.drawText(footerRight, {
      x: PAGE_W - MARGIN - frW,
      y: FOOTER_Y,
      size: 8,
      font: fontBold,
      color: ROYAL_BLUE,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const defaultFileName =
    records.length === 1
      ? `Ador-Parent-Details-${sanitizeFileSlug(records[0].parentFullName)}.pdf`
      : `Ador-Parent-Details-Roster-${dateTag}.pdf`;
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

export const buildParentDetailsPrintableHtml = (rawRecords: any | any[]): string => {
  const inputList = Array.isArray(rawRecords) ? rawRecords : [rawRecords];
  const records = inputList.map((item, idx) => normalizeParentExportRecord(item, idx));
  const exportNow = formatReadableTimestamp(Date.now());

  const cardsHtml = records
    .map((rec) => {
      const contactBadgesHtml =
        rec.preferredContactMethods.length > 0
          ? rec.preferredContactMethods
              .map((m) => `<span class="badge badge-filled">${escapeHtml(m)}</span>`)
              .join(' ')
          : `<span class="val-muted">${NOT_SPECIFIED}</span>`;

      const rowPair = (l1: string, v1: string, l2: string, v2: string) => `
        <div class="kv-grid">
          <div class="kv-cell"><div class="kv-label">${escapeHtml(l1)}</div><div class="kv-val">${escapeHtml(v1)}</div></div>
          <div class="kv-cell"><div class="kv-label">${escapeHtml(l2)}</div><div class="kv-val">${escapeHtml(v2)}</div></div>
        </div>`;

      const rowFull = (label: string, val: string) => `
        <div class="kv-full"><div class="kv-label">${escapeHtml(label)}</div><div class="kv-val">${escapeHtml(val)}</div></div>`;

      return `
      <section class="parent-record-card">
        <header class="doc-header">
          <div>
            <div class="brand-name">ADOR TUTORIAL CENTER</div>
            <div class="report-title">Parent Registration &amp; Tutoring Request Summary</div>
          </div>
          <div class="header-meta">
            <div><strong>+251912629431</strong> &bull; Info@adortutorial.com</div>
            <div>www.adortutorial.com</div>
            <div>Exported: ${escapeHtml(exportNow)}</div>
          </div>
        </header>

        <div class="identity-strip">
          <div>
            <div class="identity-name">${escapeHtml(rec.parentFullName)} <span class="badge badge-filled">${escapeHtml(rec.id)}</span></div>
            <div class="identity-sub">Student: <strong>${escapeHtml(rec.studentFullName)}</strong> &bull; Registered: ${escapeHtml(rec.registrationTimestamp)}</div>
          </div>
          <div class="identity-badges">
            <span class="badge ${rec.isApproved ? 'badge-filled' : 'badge-outline'}">${escapeHtml(rec.statusLabel)}</span>
            <span class="badge badge-outline">${escapeHtml(rec.deliveryMode)}</span>
          </div>
        </div>

        <div class="sec-bar">1. Parent &amp; Contact Information</div>
        <div class="sec-box">
          ${rowPair('Parent Full Name', rec.parentFullName, 'Registration ID', rec.id)}
          ${rowPair('Primary Phone', rec.phoneNumber1, 'Secondary Phone', rec.phoneNumber2)}
          ${rowPair('Email Address', rec.email, 'Telegram Username', rec.telegramUsername)}
          ${rowPair('City & Sub-City', `${rec.city}, ${rec.subcity}`, 'Specific Area & Landmark', `${rec.specificArea}${rec.landmark !== NOT_SPECIFIED ? ` (Near ${rec.landmark})` : ''}`)}
          ${rowPair('Registration Date & Time', rec.registrationTimestamp, 'Current Status', rec.statusLabel)}
        </div>

        <div class="sec-bar">2. Student &amp; Academic Requirements</div>
        <div class="sec-box">
          ${rowPair('Student Full Name(s)', rec.studentFullName, 'Grade Level', rec.gradeLevel)}
          ${rowPair('Current School', rec.currentSchool, 'Tutoring Mode', rec.deliveryMode)}
          ${rowFull('Requested Subjects', rec.requestedSubjects)}
          ${rowFull('Curriculum & Track Specifications', rec.curriculumDetails)}
          ${rowFull('Subscribed Programs / Services', rec.programsSubscribed)}
          ${rec.specialNeeds !== NOT_SPECIFIED ? rowFull('Special Needs & Accessibility Support', rec.specialNeeds) : ''}
          ${rec.customLanguageOrService !== NOT_SPECIFIED ? rowFull('Custom Language / Unlisted Service', rec.customLanguageOrService) : ''}
        </div>

        <div class="sec-bar">3. Schedule Time &amp; Preferred Contact Methods</div>
        <div class="sec-box">
          <div class="kv-grid">
            <div class="kv-cell">
              <div class="kv-label">Preferred Contact Methods</div>
              <div class="badges-wrap">${contactBadgesHtml}</div>
            </div>
            <div class="kv-cell">
              <div class="kv-label">Available Communication Time</div>
              <div class="kv-val">${escapeHtml(rec.availableCommunicationTime)}</div>
            </div>
          </div>
          ${rowPair('Preferred Tutoring Days', rec.preferredDays, 'Preferred Time Slots', rec.preferredTimeSlots)}
          ${rowPair('Session Hours / Daily Duration', rec.sessionHours, 'Preferred Start Date & Commitment', rec.startDate !== NOT_SPECIFIED ? `${rec.startDate} (${rec.yearlyCommitment})` : rec.yearlyCommitment)}
        </div>

        <div class="sec-bar">4. Payment Verification &amp; Additional Notes</div>
        <div class="sec-box">
          ${rowPair('Payment Method', rec.paymentMethod, 'Transaction Reference', rec.transactionReference)}
          ${rowFull('Additional Notes', rec.additionalNotes)}
        </div>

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
<title>Ador Tutorial Center — Parent Registration &amp; Tutoring Request Summary</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 12px;
    background: #FFFFFF;
    color: #004AAD;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .parent-record-card {
    max-width: 780px;
    margin: 0 auto 24px auto;
    border: 2px solid #004AAD;
    background: #FFFFFF;
    padding: 16px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .doc-header {
    background: #004AAD;
    color: #FFFFFF;
    padding: 14px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
  }
  .brand-name { font-size: 16px; font-weight: 900; letter-spacing: 0.4px; }
  .report-title { font-size: 11px; font-weight: 700; margin-top: 2px; }
  .header-meta { text-align: right; font-size: 10px; line-height: 1.45; }
  .identity-strip {
    border: 1.5px solid #004AAD;
    padding: 10px 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }
  .identity-name { font-size: 14px; font-weight: 900; }
  .identity-sub { font-size: 11px; margin-top: 3px; }
  .identity-badges { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }
  .badge {
    display: inline-block;
    padding: 3px 9px;
    font-size: 10px;
    font-weight: 800;
    border: 1px solid #004AAD;
    border-radius: 4px;
  }
  .badge-filled { background: #004AAD; color: #FFFFFF; }
  .badge-outline { background: #FFFFFF; color: #004AAD; }
  .badges-wrap { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
  .sec-bar {
    background: #004AAD;
    color: #FFFFFF;
    padding: 6px 10px;
    font-size: 10.5px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-top: 10px;
  }
  .sec-box { border: 1px solid #004AAD; border-top: none; }
  .kv-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-bottom: 1px solid #004AAD;
  }
  .kv-grid:last-child, .kv-full:last-child { border-bottom: none; }
  .kv-cell { padding: 8px 10px; }
  .kv-cell:first-child { border-right: 1px solid #004AAD; }
  .kv-full { padding: 8px 10px; border-bottom: 1px solid #004AAD; }
  .kv-label { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
  .kv-val { font-size: 11px; font-weight: 800; margin-top: 3px; word-break: break-word; }
  .doc-footer {
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px solid #004AAD;
    font-size: 9.5px;
    font-weight: 700;
    text-align: center;
  }
</style>
</head>
<body>${cardsHtml}</body>
</html>`;
};

export const printParentDetailsReport = (rawRecords: any | any[]): boolean => {
  if (typeof document === 'undefined') return false;
  const list = Array.isArray(rawRecords) ? rawRecords : [rawRecords];
  if (list.length === 0) return false;
  const html = buildParentDetailsPrintableHtml(list);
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
