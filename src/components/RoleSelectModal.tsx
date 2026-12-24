import React, { useState } from 'react';
import { GraduationCap, LogIn, UserPlus, Users, X } from 'lucide-react';
import { AdorLogo } from './AdorLogo';
import { TranslationDictionary } from '../data/translations';
import { SupportedLanguage } from '../types';
import { getSectionTranslations } from '../data/multilingualSections';
import { getGatewayTranslations } from '../data/gatewayTranslations';

interface RoleSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectParent: () => void;
  onSelectTutor: () => void;
  onOpenSignIn: (role?: 'parent' | 'tutor') => void;
  t?: TranslationDictionary;
  language?: SupportedLanguage;
}

export const RoleSelectModal: React.FC<RoleSelectModalProps> = ({
  isOpen,
  onClose,
  onSelectParent,
  onSelectTutor,
  onOpenSignIn,
  t,
  language = 'en',
}) => {
  const [mode, setMode] = useState<'registration' | 'portal'>('registration');

  if (!isOpen) return null;

  const sec = getSectionTranslations(language);
  const gw = getGatewayTranslations(language);
  const parentMeta =
    mode === 'registration'
      ? gw.routes['parent-registration']
      : gw.routes['parent-portal'];
  const tutorMeta =
    mode === 'registration'
      ? gw.routes['tutor-registration']
      : gw.routes['tutor-portal'];

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 overflow-hidden overscroll-contain bg-[#004AAD]/80 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 animate-fade-in"
    >
      <div className="app-modal-container relative w-full max-w-lg max-h-[90vh] h-fit flex flex-col bg-white rounded-2xl shadow-2xl border-2 border-[#004AAD] overflow-hidden text-[#004AAD] my-auto">
        
        {/* Header - Strictly #004AAD Brand Blue and Solid White with Far Top-Right Snapped 'X' */}
        <div className="bg-[#004AAD] text-white px-5 py-3.5 text-center relative shrink-0 border-b-2 border-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Role Selection modal"
            className="monthly-report-exit-btn absolute top-3 right-3 z-50 w-8 h-8 rounded-full bg-[#004AAD] hover:bg-[#004AAD] text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4 text-white" />
          </button>

          <div className="flex flex-col items-center justify-center gap-1.5 mb-1.5">
            <AdorLogo variant="badge" textColor="text-[#004AAD]" />
          </div>

          <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
            {mode === 'registration'
              ? t?.registerNowHeading || sec.roleSelectTitle
              : gw.roleSelectSignInTitle}
          </h2>
          <p className="text-xs text-white/95 font-medium mt-0.5 max-w-sm mx-auto leading-snug">
            {mode === 'registration'
              ? gw.roleSelectRegDesc
              : gw.roleSelectPortalDesc}
          </p>
        </div>

        {/* Pathway Selection - Crisp White Background in Light Mode; Royal Blue in Dark Mode */}
        <div className="app-modal-body p-4 sm:p-5 space-y-3.5 bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white custom-scrollbar">

          {/* Crisp Mode Switcher: Registration (New Account) vs Portal (Sign In) */}
          <div
            role="tablist"
            aria-label={gw.chooseDestinationTitle}
            className="flex flex-wrap rounded-xl bg-white dark:bg-[#003b8c] border-2 border-[#004AAD] dark:border-white p-1 text-[11px] sm:text-xs font-extrabold gap-1 max-w-full min-w-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'registration'}
              onClick={() => setMode('registration')}
              className={`flex-1 min-w-0 py-2 px-2 rounded-lg transition-colors flex items-center justify-center text-center gap-1.5 cursor-pointer leading-tight ${
                mode === 'registration'
                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]'
                  : 'text-[#004AAD] dark:text-white hover:bg-[#004AAD]/10 dark:hover:bg-white/15'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{gw.modeRegistrationTab}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'portal'}
              onClick={() => setMode('portal')}
              className={`flex-1 min-w-0 py-2 px-2 rounded-lg transition-colors flex items-center justify-center text-center gap-1.5 cursor-pointer leading-tight ${
                mode === 'portal'
                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]'
                  : 'text-[#004AAD] dark:text-white hover:bg-[#004AAD]/10 dark:hover:bg-white/15'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{gw.modePortalTab}</span>
            </button>
          </div>
          
          {/* Option 1: Parent (Always First) */}
          <div 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
              if (mode === 'registration') {
                onSelectParent();
              } else {
                onOpenSignIn('parent');
              }
            }}
            className="p-5 rounded-2xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#003b8c] text-[#004AAD] dark:text-white hover:text-white transition-all cursor-pointer group shadow-xs space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#004AAD] dark:text-white group-hover:text-white transition-colors flex items-center gap-2">
                <Users className="w-4 h-4 shrink-0" />
                <span>{parentMeta.title}</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#004AAD] text-white text-[10px] font-bold uppercase border border-white shrink-0">
                {parentMeta.roleLabel}
              </span>
            </div>
            <p className="text-xs text-[#004AAD] dark:text-white group-hover:text-white font-medium leading-relaxed">
              {parentMeta.description}
            </p>
            <div className="pt-2">
              <span className="w-full py-2.5 px-4 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] group-hover:bg-white group-hover:text-[#004AAD] text-xs font-extrabold flex items-center justify-center border border-white transition-colors">
                {parentMeta.primaryCtaLabel}
              </span>
            </div>
          </div>

          {/* Option 2: Tutor (Always Second) */}
          <div 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
              if (mode === 'registration') {
                onSelectTutor();
              } else {
                onOpenSignIn('tutor');
              }
            }}
            className="p-5 rounded-2xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] hover:bg-[#004AAD] dark:hover:bg-[#003b8c] text-[#004AAD] dark:text-white hover:text-white transition-all cursor-pointer group shadow-xs space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#004AAD] dark:text-white group-hover:text-white transition-colors flex items-center gap-2">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>{tutorMeta.title}</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#004AAD] text-white text-[10px] font-bold uppercase border border-white shrink-0">
                {tutorMeta.roleLabel}
              </span>
            </div>
            <p className="text-xs text-[#004AAD] dark:text-white group-hover:text-white font-medium leading-relaxed">
              {tutorMeta.description}
            </p>
            <div className="pt-2">
              <span className="w-full py-2.5 px-4 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] group-hover:bg-white group-hover:text-[#004AAD] text-xs font-extrabold flex items-center justify-center border border-white transition-colors">
                {tutorMeta.primaryCtaLabel}
              </span>
            </div>
          </div>

          {/* Footer with quick mode switch */}
          <div className="pt-3 text-center text-xs text-[#004AAD] dark:text-white font-semibold border-t border-[#004AAD] dark:border-white">
            <span>
              {mode === 'registration'
                ? sec.roleSelectAlreadyHaveAccount
                : gw.roleSelectNeedNewAccount}{' '}
            </span>
            <button
              type="button"
              onClick={() => setMode(mode === 'registration' ? 'portal' : 'registration')}
              className="px-3 py-1 ml-1 rounded-lg bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border border-white font-extrabold cursor-pointer"
            >
              {mode === 'registration' ? sec.roleSelectSignInLink : gw.roleSelectSwitchToReg}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
