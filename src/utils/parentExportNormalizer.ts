import { formatShortParentId } from './idGenerator';

export interface NormalizedParentExportRecord {
  id: string;
  rawId: string;
  parentFullName: string;
  studentFullName: string;
  email: string;
  phoneNumber1: string;
  phoneNumber2: string;
  telegramUsername: string;
  city: string;
  subcity: string;
  specificArea: string;
  landmark: string;
  fullLocation: string;
  deliveryMode: string;
  gradeLevel: string;
  currentSchool: string;
  requestedSubjects: string;
  programsSubscribed: string;
  curriculumDetails: string;
  specialNeeds: string;
  customLanguageOrService: string;
  preferredDays: string;
  preferredTimeSlots: string;
  availableCommunicationTime: string;
  sessionHours: string;
  yearlyCommitment: string;
  startDate: string;
  preferredScheduleSummary: string;
  preferredContactMethods: string[];
  preferredContactMethodsDisplay: string;
  paymentMethod: string;
  transactionReference: string;
  additionalNotes: string;
  registrationTimestamp: string;
  statusRaw: string;
  statusLabel: string;
  isApproved: boolean;
  isDeclined: boolean;
}

const NOT_SPECIFIED = 'Not specified';

const cleanText = (val: any): string => {
  if (val === null || val === undefined || typeof val === 'boolean') return '';
  if (Array.isArray(val)) {
    return val
      .map((v) => cleanText(v))
      .filter(Boolean)
      .join(', ');
  }
  if (typeof val === 'object') return '';
  const str = String(val).replace(/\s+/g, ' ').trim();
  const low = str.toLowerCase();
  if (!str || low === 'null' || low === 'undefined' || low === 'n/a' || low === 'na') {
    return '';
  }
  return str;
};

const toStringList = (val: any): string[] => {
  if (val === null || val === undefined || typeof val === 'boolean') return [];
  if (Array.isArray(val)) {
    const out: string[] = [];
    for (const item of val) {
      const s = cleanText(item);
      if (s && !out.includes(s)) out.push(s);
    }
    return out;
  }
  const str = cleanText(val);
  if (!str) return [];
  return str
    .split(/\s*[,;|]\s*/)
    .map((s) => s.trim())
    .filter((s, idx, arr) => Boolean(s) && arr.indexOf(s) === idx);
};

const isTruthyFlag = (val: any): boolean => {
  if (val === true || val === 1 || val === '1') return true;
  if (typeof val === 'string') {
    return ['true', 'yes', 'on', 'enabled'].includes(val.trim().toLowerCase());
  }
  return false;
};

const formatReadableTimeRange = (raw: string): string => {
  return raw
    .replace(/(\d)(Local Time)/gi, '$1 $2')
    .replace(/(\d)-(\d)/g, '$1 - $2')
    .replace(/\s+/g, ' ')
    .trim();
};

export const extractPreferredContactMethods = (raw: any): string[] => {
  if (!raw || typeof raw !== 'object') return [];
  const rawSources = [
    raw.communicationMethod,
    raw.contactMethods,
    raw.preferredContactMethods,
    raw.contactMethod,
    raw.preferredContact,
  ];

  const labels: string[] = [];
  const pushLabel = (lbl: string) => {
    const clean = lbl.trim();
    if (clean && !labels.includes(clean)) labels.push(clean);
  };

  for (const src of rawSources) {
    for (const tok of toStringList(src)) {
      const low = tok.toLowerCase();
      if (low === 'false' || low === '0') continue;
      let matchedKnown = false;
      if (low.includes('sms') || low.includes('text')) {
        pushLabel('SMS');
        matchedKnown = true;
      }
      if (low.includes('voice') || low.includes('call') || low === 'phone') {
        pushLabel('Phone Call');
        matchedKnown = true;
      }
      if (low.includes('telegram')) {
        pushLabel('Telegram');
        matchedKnown = true;
      }
      if (low.includes('whatsapp')) {
        pushLabel('WhatsApp');
        matchedKnown = true;
      }
      if (low.includes('email')) {
        pushLabel('Email');
        matchedKnown = true;
      }
      if (!matchedKnown && low !== 'true' && low !== '1') {
        pushLabel(tok.charAt(0).toUpperCase() + tok.slice(1));
      }
    }
  }

  if (isTruthyFlag(raw.sms) || isTruthyFlag(raw.preferSms)) pushLabel('SMS');
  if (
    isTruthyFlag(raw.call) ||
    isTruthyFlag(raw.phoneCall) ||
    isTruthyFlag(raw.directCall) ||
    isTruthyFlag(raw.preferCall)
  ) {
    pushLabel('Phone Call');
  }
  if (isTruthyFlag(raw.telegram)) pushLabel('Telegram');
  if (isTruthyFlag(raw.whatsapp)) pushLabel('WhatsApp');
  if (isTruthyFlag(raw.emailContact)) pushLabel('Email');

  return labels;
};

export const formatReadableTimestamp = (rawDate: any): string => {
  if (rawDate === null || rawDate === undefined || rawDate === '') return NOT_SPECIFIED;
  let parsed: Date | null = null;
  if (typeof rawDate === 'number' && Number.isFinite(rawDate)) {
    parsed = new Date(rawDate > 1e12 ? rawDate : rawDate * 1000);
  } else {
    const str = cleanText(rawDate);
    if (!str) return NOT_SPECIFIED;
    if (/^\d{10,13}$/.test(str)) {
      const num = Number(str);
      parsed = new Date(str.length === 10 ? num * 1000 : num);
    } else {
      const ms = Date.parse(str);
      if (!Number.isNaN(ms)) parsed = new Date(ms);
      else return str;
    }
  }
  if (!parsed || Number.isNaN(parsed.getTime())) return NOT_SPECIFIED;
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(parsed);
  } catch {
    return parsed.toISOString().replace('T', ' ').slice(0, 16);
  }
};

export const formatReadableDeliveryMode = (rawMode: any): string => {
  const clean = cleanText(rawMode);
  if (!clean) return NOT_SPECIFIED;
  const low = clean.toLowerCase();
  if (low.includes('online') && (low.includes('in-person') || low.includes('home') || low.includes('physical'))) {
    return 'Home 1-on-1 & Online';
  }
  if (low.includes('online')) return 'Online Tutoring';
  if (low.includes('in-person') || low.includes('physical') || low.includes('home')) {
    return 'Home 1-on-1 (In-Person)';
  }
  return clean.replace(/\([^)]*[\u1200-\u137F][^)]*\)/g, '').trim() || clean;
};

export const formatReadableStatus = (rawStatus: any): { label: string; isApproved: boolean; isDeclined: boolean } => {
  const low = cleanText(rawStatus).toLowerCase();
  if (low === 'verified' || low === 'approved' || low === 'assigned') {
    return { label: 'Approved / Verified', isApproved: true, isDeclined: false };
  }
  if (low === 'declined' || low === 'rejected') {
    return { label: 'Declined', isApproved: false, isDeclined: true };
  }
  if (low === 'contacted') {
    return { label: 'Contacted', isApproved: false, isDeclined: false };
  }
  if (low === 'locked') {
    return { label: 'Locked', isApproved: false, isDeclined: false };
  }
  return { label: 'Pending Verification', isApproved: false, isDeclined: false };
};

export const normalizeParentExportRecord = (raw: any, index?: number): NormalizedParentExportRecord => {
  const p = raw && typeof raw === 'object' ? raw : {};
  const rawId = cleanText(p.id || p.parentId);
  const shortId = rawId ? formatShortParentId(rawId, index) : NOT_SPECIFIED;

  const parentFullName = cleanText(p.parentFullName || p.parentName || p.fullName || p.name) || NOT_SPECIFIED;
  const studentFullName = cleanText(p.studentFullName || p.studentName) || NOT_SPECIFIED;
  const email = cleanText(p.email || p.parentEmail) || NOT_SPECIFIED;
  const phoneNumber1 = cleanText(p.phoneNumber1 || p.phone || p.parentPhone) || NOT_SPECIFIED;
  const phoneNumber2 = cleanText(p.phoneNumber2 || p.secondaryPhone) || NOT_SPECIFIED;
  const rawTg = cleanText(p.telegramUsername);
  const telegramUsername = rawTg ? `@${rawTg.replace(/^@+/, '')}` : NOT_SPECIFIED;

  const city = cleanText(p.city);
  const subcity = cleanText(p.subcity);
  const specificArea = cleanText(p.specificArea);
  const landmark = cleanText(p.landmark);
  const locParts = [city, subcity, specificArea].filter((part, idx, arr) => Boolean(part) && arr.indexOf(part) === idx);
  let fullLocation = locParts.join(', ');
  if (!fullLocation) fullLocation = cleanText(p.location);
  if (landmark && fullLocation && !fullLocation.toLowerCase().includes(landmark.toLowerCase())) {
    fullLocation = `${fullLocation} (Near ${landmark})`;
  } else if (landmark && !fullLocation) {
    fullLocation = `Near ${landmark}`;
  }

  const deliveryMode = formatReadableDeliveryMode(p.deliveryMode || p.tutoringMode || p.preferredMode || p.mode);

  const gradeLevel =
    cleanText(p.studentGradeLevel || p.gradeLevel || p.grade) || NOT_SPECIFIED;
  const currentSchool =
    cleanText(p.studentCurrentSchool || p.currentSchool || p.school) || NOT_SPECIFIED;
  const requestedSubjects =
    cleanText(p.requestedSubjects || p.subjects) || NOT_SPECIFIED;

  const programsList = toStringList(
    p.tutorProgramSubscription || p.selectedServices || p.curriculum || p.curriculumTrack
  );
  const programsSubscribed = programsList.length > 0 ? programsList.join(', ') : NOT_SPECIFIED;

  const currDetailsParts: string[] = [];
  if (cleanText(p.nationalCurriculumGrade)) {
    currDetailsParts.push(`National Curriculum: ${cleanText(p.nationalCurriculumGrade)}`);
  }
  const intlName = cleanText(p.intlCurriculumName || p.internationalCurriculum);
  const intlGrade = cleanText(p.intlCurriculumGradeText || p.internationalGrades);
  if (intlName || intlGrade) {
    currDetailsParts.push(`International: ${intlName || 'Track'}${intlGrade ? ` (${intlGrade})` : ''}`);
  }
  if (cleanText(p.nationalExamGrade)) {
    currDetailsParts.push(`National Exam Prep: ${cleanText(p.nationalExamGrade)}`);
  }
  const chkName = cleanText(p.checkpointIntlName);
  const chkGrade = cleanText(p.checkpointGradeText || p.internationalExamGrade);
  if (chkName || chkGrade) {
    currDetailsParts.push(`Checkpoint Prep: ${chkName || 'Cambridge / International'}${chkGrade ? ` (${chkGrade})` : ''}`);
  }
  const curriculumDetails =
    currDetailsParts.length > 0
      ? currDetailsParts.join(' | ')
      : programsSubscribed !== NOT_SPECIFIED
      ? programsSubscribed
      : NOT_SPECIFIED;

  const snTypes = toStringList(p.specialNeedsTypes);
  const snCustom = cleanText(p.specialNeedsCustomText);
  const specialNeeds =
    [snTypes.join(', '), snCustom].filter(Boolean).join(' — ') || NOT_SPECIFIED;

  const customParts: string[] = [];
  if (cleanText(p.customLanguageText)) customParts.push(`Language: ${cleanText(p.customLanguageText)}`);
  if (cleanText(p.customUnlistedServiceText)) customParts.push(`Other Service: ${cleanText(p.customUnlistedServiceText)}`);
  const customLanguageOrService = customParts.length > 0 ? customParts.join(' | ') : NOT_SPECIFIED;

  const daysList = toStringList(p.tutorDaysPerWeek || p.preferredDays || p.daysPerWeek || p.availableDays);
  const timeBlocksList = toStringList(
    p.tutorPreferredTimeBlock || p.preferredTime || p.timeBlock || p.preferredTimeBlock || p.timeSlots
  ).map(formatReadableTimeRange);
  const commTimesList = toStringList(
    p.availableCommunicationTime || p.communicationTime || p.preferredCommTime || p.bestTimeToCall
  ).map(formatReadableTimeRange);

  const fallbackSched = cleanText(p.preferredSchedule || p.schedule);
  const preferredDays = daysList.length > 0 ? daysList.join(', ') : fallbackSched || NOT_SPECIFIED;
  const preferredTimeSlots = timeBlocksList.length > 0 ? timeBlocksList.join(', ') : NOT_SPECIFIED;
  const availableCommunicationTime = commTimesList.length > 0 ? commTimesList.join(', ') : NOT_SPECIFIED;

  const sessionHours =
    cleanText(p.hourlySubscriptionTier || p.sessionHours || p.dailyDuration || p.hoursPerDay) || NOT_SPECIFIED;
  const yearlyCommitment =
    cleanText(p.yearlyPlanCommitment || p.commitmentTerm || p.planCommitment) || NOT_SPECIFIED;
  const rawStartDate = p.startDate || p.preferredStartDate || p.startingDate || p.tutoringStartDate;
  const startDateClean = cleanText(rawStartDate);
  const startDate = startDateClean
    ? /^\d{4}-\d{2}-\d{2}/.test(startDateClean)
      ? formatReadableTimestamp(startDateClean)
      : startDateClean
    : NOT_SPECIFIED;

  const schedSummaryParts: string[] = [];
  if (preferredDays !== NOT_SPECIFIED) schedSummaryParts.push(preferredDays);
  if (preferredTimeSlots !== NOT_SPECIFIED) schedSummaryParts.push(preferredTimeSlots);
  if (sessionHours !== NOT_SPECIFIED) schedSummaryParts.push(sessionHours);
  if (startDate !== NOT_SPECIFIED) schedSummaryParts.push(`Starts: ${startDate}`);
  const preferredScheduleSummary =
    schedSummaryParts.length > 0 ? schedSummaryParts.join(' • ') : fallbackSched || NOT_SPECIFIED;

  const preferredContactMethods = extractPreferredContactMethods(p);
  const preferredContactMethodsDisplay =
    preferredContactMethods.length > 0 ? preferredContactMethods.join(', ') : NOT_SPECIFIED;

  const paymentMethod = cleanText(p.paymentMethod) || NOT_SPECIFIED;
  const transactionReference = cleanText(p.transactionReference) || NOT_SPECIFIED;
  const additionalNotes = cleanText(p.additionalNotes || p.notes) || NOT_SPECIFIED;

  const registrationTimestamp = formatReadableTimestamp(
    p.registrationDate || p.submittedAt || p.createdAt || p.updatedAt
  );
  const statusInfo = formatReadableStatus(p.status);

  return {
    id: shortId,
    rawId: rawId || shortId,
    parentFullName,
    studentFullName,
    email,
    phoneNumber1,
    phoneNumber2,
    telegramUsername,
    city: city || NOT_SPECIFIED,
    subcity: subcity || NOT_SPECIFIED,
    specificArea: specificArea || NOT_SPECIFIED,
    landmark: landmark || NOT_SPECIFIED,
    fullLocation: fullLocation || NOT_SPECIFIED,
    deliveryMode,
    gradeLevel,
    currentSchool,
    requestedSubjects,
    programsSubscribed,
    curriculumDetails,
    specialNeeds,
    customLanguageOrService,
    preferredDays,
    preferredTimeSlots,
    availableCommunicationTime,
    sessionHours,
    yearlyCommitment,
    startDate,
    preferredScheduleSummary,
    preferredContactMethods,
    preferredContactMethodsDisplay,
    paymentMethod,
    transactionReference,
    additionalNotes,
    registrationTimestamp,
    statusRaw: cleanText(p.status) || 'PENDING',
    statusLabel: statusInfo.label,
    isApproved: statusInfo.isApproved,
    isDeclined: statusInfo.isDeclined,
  };
};
