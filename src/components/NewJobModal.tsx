import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TutoringJob, SupportedLanguage } from '../types';
import { X, Plus } from 'lucide-react';

interface NewJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddJob: (job: Omit<TutoringJob, 'id' | 'postedDate' | 'status'>) => void;
  language?: SupportedLanguage;
}

const CURRICULUM_OPTIONS = [
  'Ethiopian National Curriculum',
  'Cambridge IGCSE',
  'International Baccalaureate (IB)',
  'American Curriculum / AP / SAT',
  'General / Other Curriculum',
];

const DELIVERY_MODE_OPTIONS = [
  'Home-to-Home (In-Person)',
  'In-Person',
  'Online',
  'Hybrid (In-Person & Online)',
];

export const NewJobModal: React.FC<NewJobModalProps> = ({ isOpen, onClose, onAddJob, language = 'en' }) => {
  const isAm = language === 'am';
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('');
  const [subject, setSubject] = useState('');
  const [curriculum, setCurriculum] = useState('');
  const [deliveryMode, setDeliveryMode] = useState('Home-to-Home (In-Person)');
  const [location, setLocation] = useState('');
  const [rateType, setRateType] = useState<'scale' | 'hourly' | 'monthly' | 'custom'>('scale');
  const [hourlyMoney, setHourlyMoney] = useState('');
  const [monthlyMoney, setMonthlyMoney] = useState('');
  const [customRateText, setCustomRateText] = useState('');
  const [paymentModel, setPaymentModel] = useState('');
  const [monthlyEstimate, setMonthlyEstimate] = useState('');
  const [schedule, setSchedule] = useState('');
  const [genderPreference, setGenderPreference] = useState<string>('');
  const [experience, setExperience] = useState('');
  const [statusBadge, setStatusBadge] = useState('');
  const [capacity, setCapacity] = useState<number>(1);
  const [requirements, setRequirements] = useState('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');

  const safeTrim = (val: unknown): string => (val === null || val === undefined ? '' : String(val).trim());

  const resetForm = () => {
    setTitle('');
    setGrade('');
    setSubject('');
    setCurriculum('');
    setDeliveryMode('Home-to-Home (In-Person)');
    setLocation('');
    setRateType('scale');
    setHourlyMoney('');
    setMonthlyMoney('');
    setCustomRateText('');
    setPaymentModel('');
    setMonthlyEstimate('');
    setSchedule('');
    setGenderPreference('');
    setExperience('');
    setStatusBadge('');
    setCapacity(1);
    setRequirements('');
    setDeadline('');
    setDescription('');
  };

  useEffect(() => {
    if (!isOpen) return;
    resetForm();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && typeof onClose === 'function') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = safeTrim(title);
    const trimmedGrade = safeTrim(grade);
    const trimmedSubject = safeTrim(subject);
    const resolvedLocation = safeTrim(location);
    const trimmedSchedule = safeTrim(schedule);
    if (!trimmedTitle || !trimmedGrade || !trimmedSubject || !resolvedLocation || !trimmedSchedule) return;

    let resolvedRate = 'Per Company Scale';
    let defaultPaymentModel = '';
    if (rateType === 'hourly') {
      const hourlyClean = safeTrim(hourlyMoney);
      resolvedRate = hourlyClean ? `${hourlyClean} ETB/hour` : '';
      defaultPaymentModel = 'Hourly';
    } else if (rateType === 'monthly') {
      const monthlyClean = safeTrim(monthlyMoney);
      const parsedMonthlyNum = Number(monthlyClean);
      resolvedRate = monthlyClean
        ? Number.isFinite(parsedMonthlyNum)
          ? `${parsedMonthlyNum.toLocaleString()} ETB/month`
          : `${monthlyClean} ETB/month`
        : '';
      defaultPaymentModel = 'Monthly';
    } else if (rateType === 'custom') {
      resolvedRate = safeTrim(customRateText);
      defaultPaymentModel = '';
    } else {
      resolvedRate = 'Per Company Scale';
      defaultPaymentModel = 'Company Scale';
    }

    const resolvedPaymentModel = safeTrim(paymentModel) || defaultPaymentModel;

    const monthlyEstClean = safeTrim(monthlyEstimate);
    const monthlyMoneyClean = safeTrim(monthlyMoney);
    const rawParsedMonthly =
      monthlyEstClean !== ''
        ? parseFloat(monthlyEstClean)
        : rateType === 'monthly' && monthlyMoneyClean !== ''
          ? parseFloat(monthlyMoneyClean)
          : 0;
    const parsedMonthlyEst = Number.isFinite(rawParsedMonthly) ? Math.max(0, rawParsedMonthly) : 0;

    const trimmedRequirements = safeTrim(requirements);
    const trimmedExperience = safeTrim(experience);
    const trimmedStatusBadge = safeTrim(statusBadge);
    const trimmedDeadline = safeTrim(deadline);
    const trimmedDescription = safeTrim(description);
    const countNeeded = Math.max(1, Number(capacity) || 1);

    if (typeof onAddJob === 'function') {
      onAddJob({
        title: trimmedTitle,
        grade: trimmedGrade,
        subject: trimmedSubject,
        curriculum: safeTrim(curriculum),
        deliveryMode: safeTrim(deliveryMode),
        location: resolvedLocation,
        rate: resolvedRate,
        paymentModel: resolvedPaymentModel,
        monthlyEstimate: parsedMonthlyEst,
        schedule: trimmedSchedule,
        genderPreference: safeTrim(genderPreference),
        experience: trimmedExperience,
        statusBadge: trimmedStatusBadge,
        capacity: countNeeded,
        tutorsNeeded: countNeeded,
        filledCount: 0,
        isClosed: false,
        requirements: trimmedRequirements,
        deadline: trimmedDeadline,
        description: trimmedDescription,
      });
    }

    resetForm();
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  const parsedMonthlyPreview = parseFloat(safeTrim(monthlyEstimate));
  const safeMonthlyPreview = Number.isFinite(parsedMonthlyPreview) && parsedMonthlyPreview > 0 ? parsedMonthlyPreview : 0;

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#004AAD]/80 backdrop-blur-sm overflow-hidden overscroll-contain animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={isAm ? 'አዲስ የአስጠኚ የሥራ ማስታወቂያ ይለጥፉ' : 'Post New Tutoring Job Opening'}
      onClick={() => {
        if (typeof onClose === 'function') onClose();
      }}
    >
      <div
        className="app-modal-container relative max-w-[95vw] w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#004AAD] overflow-hidden flex flex-col max-h-[90dvh] text-[#004AAD]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between px-4 sm:px-5 py-3 border-b border-white bg-[#004AAD] text-white shrink-0 relative">
          <div className="min-w-0 pr-2">
            <h3 className="text-sm sm:text-base font-bold text-white truncate">
              {isAm ? 'አዲስ የአስጠኚ የሥራ ማስታወቂያ ይለጥፉ' : 'Post New Tutoring Job Opening'}
            </h3>
            <p className="text-[11px] text-white truncate">
              {isAm
                ? 'ሁሉም የሚገቡ ዝርዝሮች በቀጥታ በድረ-ገጹ ላይ በትክክል ይታያሉ።'
                : 'Every detail entered below is published identically on the live public job board.'}
            </p>
          </div>
          <div className="flex items-center gap-2 ml-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                if (typeof onClose === 'function') onClose();
              }}
              aria-label={isAm ? 'ዝጋ' : 'Close'}
              className="monthly-report-exit-btn w-8 h-8 rounded-full bg-[#004AAD] hover:bg-[#004AAD] text-white flex items-center justify-center transition shrink-0 ml-1 cursor-pointer"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="app-modal-body p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የሥራ ርዕስ (Job Title)' : 'Job Title'} <span className="text-[#004AAD] font-bold ml-1">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ የ12ኛ ክፍል ብሔራዊ ፈተና ፊዚክስ ዝግጅት' : 'e.g. Grade 12 National University Exam Physics Prep'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'ልዩ ባጅ / ሁኔታ (አማራጭ)' : 'Highlight Badge (Optional)'}
              </label>
              <input
                type="text"
                value={statusBadge}
                onChange={(e) => setStatusBadge(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ አስቸኳይ ቅጥር' : 'e.g. Urgent Hiring'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የክፍል / የትምህርት ደረጃ' : 'Student Grade / Academic Level'} <span className="text-[#004AAD] font-bold ml-1">*</span>
              </label>
              <input
                type="text"
                required
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ 12ኛ ክፍል (ተፈጥሮ ሳይንስ)' : 'e.g. Grade 12 (Natural Science)'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የትምህርት ዓይነቶች (Subjects)' : 'Subject(s)'} <span className="text-[#004AAD] font-bold ml-1">*</span>
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ ሂሳብ እና ፊዚክስ' : 'e.g. Mathematics & Physics'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'ሥርዓተ-ትምህርት (አማራጭ)' : 'Curriculum (Optional)'}
              </label>
              <input
                type="text"
                list="ador-new-job-curriculum-list"
                value={curriculum}
                onChange={(e) => setCurriculum(e.target.value)}
                placeholder={isAm ? 'ባዶ ይተዉ ወይም ይምረጡ / ይጻፉ' : 'Leave blank or select / type curriculum'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
              <datalist id="ador-new-job-curriculum-list">
                {CURRICULUM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የማስተማሪያ ሁኔታ (Tutoring Mode)' : 'Tutoring Mode'}
              </label>
              <input
                type="text"
                list="ador-new-job-delivery-list"
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ የቤት ለቤት፣ ኦንላይን፣ ቅይጥ' : 'e.g. Home-to-Home (In-Person), Online, Hybrid'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
              <datalist id="ador-new-job-delivery-list">
                {DELIVERY_MODE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Mandatory Blank Location Input (No Pre-filled Default) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'አድራሻ / ከተማ / ክፍለ ከተማ / ሰፈር' : 'Location (City / Sub-City / Neighborhood)'} <span className="text-[#004AAD] font-bold ml-1">*</span>
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ ቦሌ ቡልቡላ፣ ሲኤምሲ ወይም ኦንላይን' : 'e.g. Addis Ababa, Bole Bulbula / CMC / Online'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] bg-white font-semibold text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የፕሮግራም / ቀናት እና ሰዓት (Schedule)' : 'Schedule / Days, Hours & Session Times'} <span className="text-[#004AAD] font-bold ml-1">*</span>
              </label>
              <input
                type="text"
                required
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ ሰኞ፣ ረቡዕ፣ ዓርብ • 2 ሰዓት/ቀን (4:30 - 6:30 PM)' : 'e.g. Mon, Wed, Fri • 2 hrs/day (4:30–6:30 PM)'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>
          </div>

          {/* Gender Preference, Tutors Needed & Application Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የአስጠኚ ፆታ ምርጫ (አማራጭ)' : 'Gender Preference (Optional)'}
              </label>
              <select
                value={genderPreference}
                onChange={(e) => setGenderPreference(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] bg-white text-[#004AAD] font-semibold focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              >
                <option value="">{isAm ? '— አልተገለጸም (አይታይም) —' : '— Not Specified (Omit) —'}</option>
                <option value="Both / No Preference">{isAm ? 'ሁለቱም / ምርጫ የለም' : 'Both / No Preference'}</option>
                <option value="Female">{isAm ? 'ሴት አስጠኚ ይፈለጋል' : 'Female'}</option>
                <option value="Male">{isAm ? 'ወንድ አስጠኚ ይፈለጋል' : 'Male'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የሚፈለጉ አስጠኚዎች ብዛት' : 'Tutors Needed'} <span className="text-[#004AAD] font-bold ml-1">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="20"
                required
                value={capacity}
                onChange={(e) => setCapacity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] font-semibold text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የማመልከቻ መጨረሻ ቀን (አማራጭ)' : 'Application Deadline (Optional)'}
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] font-semibold text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>
          </div>

          {/* Salary / Rate / Payment Model */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1 flex-wrap gap-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD]">
                  {isAm ? 'ደመወዝ / የክፍያ መጠን' : 'Salary / Rate'} <span className="text-[#004AAD] font-bold ml-1">*</span>
                </label>
                <div className="flex items-center gap-1 text-[10px] flex-wrap">
                  {(
                    [
                      ['scale', isAm ? 'ስኬል' : 'Scale'],
                      ['hourly', isAm ? 'በሰዓት' : 'Hourly'],
                      ['monthly', isAm ? 'በወር' : 'Monthly'],
                      ['custom', isAm ? 'ሌላ' : 'Custom'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRateType(key)}
                      className={`px-2 py-0.5 rounded font-semibold border border-[#004AAD] transition-colors cursor-pointer ${
                        rateType === key
                          ? 'bg-[#004AAD] text-white font-bold'
                          : 'bg-white text-[#004AAD]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {rateType === 'scale' && (
                <div className="p-2.5 rounded-xl border border-[#004AAD] bg-white text-[#004AAD] text-xs font-semibold flex items-center justify-between">
                  <span>{isAm ? 'በድርጅቱ የክፍያ ስኬል መሠረት' : 'Per Company Scale'}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded border border-[#004AAD] bg-white text-[#004AAD] font-bold">
                    {isAm ? 'መደበኛ ስኬል' : 'Standard Scale'}
                  </span>
                </div>
              )}

              {rateType === 'hourly' && (
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="1"
                    step="any"
                    value={hourlyMoney}
                    onChange={(e) => setHourlyMoney(e.target.value)}
                    placeholder="e.g. 450"
                    className="w-full px-3.5 py-2 pr-24 text-sm rounded-xl border border-[#004AAD] bg-white font-semibold text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#004AAD] pointer-events-none">
                    {isAm ? 'ብር / ሰዓት' : 'ETB / hour'}
                  </span>
                </div>
              )}

              {rateType === 'monthly' && (
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="1"
                    step="any"
                    value={monthlyMoney}
                    onChange={(e) => setMonthlyMoney(e.target.value)}
                    placeholder="e.g. 9000"
                    className="w-full px-3.5 py-2 pr-24 text-sm rounded-xl border border-[#004AAD] bg-white font-semibold text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#004AAD] pointer-events-none">
                    {isAm ? 'ብር / ወር' : 'ETB / month'}
                  </span>
                </div>
              )}

              {rateType === 'custom' && (
                <input
                  type="text"
                  required
                  value={customRateText}
                  onChange={(e) => setCustomRateText(e.target.value)}
                  placeholder={isAm ? 'ለምሳሌ፦ 600 ብር/ሰዓት ወይም ድርድር' : 'e.g. 600 ETB/session or Negotiable'}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] bg-white font-semibold text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የሚገመት ወርሃዊ ጠቅላላ ክፍያ (ብር — አማራጭ)' : 'Estimated Monthly Total (ETB — Optional)'}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={monthlyEstimate}
                onChange={(e) => setMonthlyEstimate(e.target.value)}
                placeholder="e.g. 8000"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] font-semibold text-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
              {safeMonthlyPreview > 0 && (
                <p className="text-[10px] text-[#004AAD] mt-1 font-medium">
                  {isAm ? '60% የመጀመሪያ ወር፦' : '60% First Month:'}{' '}
                  <strong>{Math.round(safeMonthlyPreview * 0.6).toLocaleString()} {isAm ? 'ብር' : 'ETB'}</strong> •{' '}
                  {isAm ? '23% ወርሃዊ፦' : '23% Monthly:'}{' '}
                  <strong>{Math.round(safeMonthlyPreview * 0.23).toLocaleString()} {isAm ? 'ብር/ወር' : 'ETB/mo'}</strong>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የክፍያ ሞዴል ዝርዝር (አማራጭ)' : 'Payment Model Details (Optional)'}
              </label>
              <input
                type="text"
                value={paymentModel}
                onChange={(e) => setPaymentModel(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ በወር መጨረሻ / 60% ወይም 23%' : 'e.g. Monthly Payout • 60% First Month or 23% Monthly'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
                {isAm ? 'የሚፈለግ የሥራ ልምድ (አማራጭ)' : 'Preferred Experience (Optional)'}
              </label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder={isAm ? 'ለምሳሌ፦ 2+ ዓመት የቤት ለቤት ማስጠናት ልምድ' : 'e.g. 2+ years home tutoring or exam prep experience'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
              {isAm ? 'የትምህርት እና የሙያ መስፈርቶች (አማራጭ)' : 'Tutor Qualifications & Requirements (Optional)'}
            </label>
            <input
              type="text"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder={isAm ? 'ለምሳሌ፦ በፊዚክስ ወይም ኢንጂነሪንግ ቢኤስሲ ዲግሪ እና ጥሩ ተግባቦት' : 'e.g. BSc/MSc in Physics or Engineering, fluent English'}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#004AAD] mb-1">
              {isAm ? 'ሙሉ የሥራ ዝርዝር መግለጫ' : 'Full Job Description'} <span className="text-[#004AAD] font-bold ml-1">*</span>
            </label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder={
                isAm
                  ? 'የተማሪውን የትምህርት ግቦች፣ የሥርዓተ ትምህርት ትኩረት እና ከአስጠኚው የሚጠበቁ መስፈርቶችን ይግለጹ...'
                  : 'Describe student goals, syllabus focus, teaching approach, and tutor expectations...'
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#004AAD] focus:ring-2 focus:ring-[#004AAD] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#004AAD] hover:bg-white rounded-xl cursor-pointer"
            >
              {isAm ? 'ይቅር' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-bold text-white bg-[#004AAD] hover:bg-[#004AAD] rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {isAm ? 'የሥራ ማስታወቂያውን ይለጥፉ' : 'Publish Job Opening'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined' && document.body
    ? createPortal(modalContent, document.body)
    : modalContent;
};
