import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  GraduationCap,
  Link2,
  LogIn,
  Share2,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { ActiveView, CurrentUser, SupportedLanguage } from '../types';
import {
  DedicatedGatewayRoute,
  GATEWAY_ROUTE_META,
  buildGatewayRelativePath,
  buildGatewayShareUrl,
  buildGatewayWelcomeShareMessage,
  copyTextToClipboard,
  resolveSitePath,
} from '../utils/seoAndRouting';
import { getGatewayTranslations } from '../data/gatewayTranslations';
import { getAuthTranslations } from '../data/authTranslations';
import { ExpiredAccountNotice } from '../utils/syncManager';

interface PortalGatewayPageProps {
  route: DedicatedGatewayRoute;
  currentUser: CurrentUser;
  language: SupportedLanguage;
  expiredAccountNotice?: ExpiredAccountNotice | null;
  onClearExpiredNotice?: () => void;
  onNavigateHome: () => void;
  onNavigateGateway: (route: DedicatedGatewayRoute) => void;
  onStartTutorRegistration: () => void;
  onStartParentRegistration: () => void;
  onOpenRoleSignIn: (role: 'parent' | 'tutor') => void;
  onOpenActiveDashboard: (view: ActiveView) => void;
  onSignOut: () => void;
}

const ROUTE_NAVIGATION: Record<
  DedicatedGatewayRoute,
  {
    counterpartRoute: DedicatedGatewayRoute;
    alternateRoleRoute: DedicatedGatewayRoute;
  }
> = {
  'tutor-registration': {
    counterpartRoute: 'tutor-portal',
    alternateRoleRoute: 'parent-registration',
  },
  'parent-registration': {
    counterpartRoute: 'parent-portal',
    alternateRoleRoute: 'tutor-registration',
  },
  'tutor-portal': {
    counterpartRoute: 'tutor-registration',
    alternateRoleRoute: 'parent-portal',
  },
  'parent-portal': {
    counterpartRoute: 'parent-registration',
    alternateRoleRoute: 'tutor-portal',
  },
};

export const PortalGatewayPage: React.FC<PortalGatewayPageProps> = ({
  route,
  currentUser,
  language,
  expiredAccountNotice = null,
  onClearExpiredNotice,
  onNavigateHome,
  onNavigateGateway,
  onStartTutorRegistration,
  onStartParentRegistration,
  onOpenRoleSignIn,
  onOpenActiveDashboard,
  onSignOut,
}) => {
  const meta = GATEWAY_ROUTE_META[route];
  const nav = ROUTE_NAVIGATION[route];
  const gw = getGatewayTranslations(language);
  const authTr = getAuthTranslations(language);
  const details = gw.routes[route];
  const [copiedShareKey, setCopiedShareKey] = useState<string | null>(null);

  const handleCopyShareValue = async (key: string, value: string) => {
    await copyTextToClipboard(value);
    setCopiedShareKey(key);
    setTimeout(() => {
      setCopiedShareKey((prev) => (prev === key ? null : prev));
    }, 2200);
  };

  const buildShareOriginUrl = (r: DedicatedGatewayRoute): string => {
    return buildGatewayShareUrl(r);
  };
  const heroShareKey = `hero-msg:${route}`;
  const heroFullInvite = buildGatewayWelcomeShareMessage(route, details.shareDescription);
  const isRegistration = meta.kind === 'registration';
  const isTutor = meta.role === 'tutor';

  const isSignedInAsMatchingRole =
    currentUser.role !== 'guest' && currentUser.role === meta.role;
  const isSignedInAsDifferentRole =
    currentUser.role !== 'guest' && currentUser.role !== meta.role;

  const localizedCurrentUserRole =
    currentUser.role === 'parent'
      ? gw.roleParent
      : currentUser.role === 'tutor'
      ? gw.roleTutor
      : currentUser.role === 'admin'
      ? gw.roleAdmin
      : currentUser.role;

  const handlePrimaryAction = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (isRegistration) {
      if (isTutor) {
        onStartTutorRegistration();
      } else {
        onStartParentRegistration();
      }
      return;
    }

    if (isSignedInAsMatchingRole) {
      onOpenActiveDashboard(meta.role);
      return;
    }
    onOpenRoleSignIn(meta.role);
  };

  // Parent is ALWAYS placed first (on top) and Tutor second (below it) in both groups
  const registrationRoutes: DedicatedGatewayRoute[] = [
    'parent-registration',
    'tutor-registration',
  ];
  const portalRoutes: DedicatedGatewayRoute[] = [
    'parent-portal',
    'tutor-portal',
  ];

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="w-full max-w-6xl mx-auto min-w-0 space-y-6 sm:space-y-8 py-2 sm:py-4"
    >
      {/* Top Breadcrumb & Clear Registration vs. Portal Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#004AAD]/20 dark:border-white/25 min-w-0 max-w-full">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 max-w-full">
          <a
            href={resolveSitePath('/')}
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white hover:bg-[#004AAD] hover:text-white dark:hover:bg-white dark:hover:text-[#004AAD] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{gw.backToHome}</span>
          </a>
          <div className="text-xs font-semibold text-[#004AAD]/75 dark:text-white/80 min-w-0 truncate">
            <span>{gw.brandName}</span>
            <span className="mx-1.5" aria-hidden="true">/</span>
            <span className="font-bold text-[#004AAD] dark:text-white">{details.title}</span>
          </div>
        </div>

        {/* Crisp Two-Axis Switcher: Mode (Registration vs. Portal Sign-In) + Role (Parent vs. Tutor) */}
        <nav
          aria-label={gw.chooseDestinationTitle}
          className="flex flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto min-w-0 max-w-full"
        >
          {/* Mode Toggle: Registration (New Account) vs Portal (Sign In) */}
          <div
            role="tablist"
            aria-label={gw.groupRegistrationHeading}
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#003b8c] w-full sm:w-auto max-w-full min-w-0"
          >
            <a
              id="gateway-mode-registration-tab"
              href={buildGatewayRelativePath(isRegistration ? route : isTutor ? 'tutor-registration' : 'parent-registration')}
              role="tab"
              aria-selected={isRegistration}
              onClick={(e) => {
                e.preventDefault();
                if (!isRegistration) {
                  if (isTutor) {
                    onStartTutorRegistration();
                  } else {
                    onStartParentRegistration();
                  }
                } else {
                  onNavigateGateway(route);
                }
              }}
              className={`flex-1 sm:flex-initial min-w-0 inline-flex items-center justify-center text-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold transition-colors leading-tight ${
                isRegistration
                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]'
                  : 'text-[#004AAD] dark:text-white hover:bg-[#004AAD]/10 dark:hover:bg-white/15'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{gw.modeRegistrationTab}</span>
            </a>
            <a
              href={buildGatewayRelativePath(isTutor ? 'tutor-portal' : 'parent-portal')}
              role="tab"
              aria-selected={!isRegistration}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onNavigateGateway(isTutor ? 'tutor-portal' : 'parent-portal');
              }}
              className={`flex-1 sm:flex-initial min-w-0 inline-flex items-center justify-center text-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold transition-colors leading-tight ${
                !isRegistration
                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]'
                  : 'text-[#004AAD] dark:text-white hover:bg-[#004AAD]/10 dark:hover:bg-white/15'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{gw.modePortalTab}</span>
            </a>
          </div>

          {/* Role Toggle: Parent Portal vs Tutor Portal (keeps active mode & active language, switches URL + welcoming text immediately) */}
          <div
            role="tablist"
            aria-label={`${gw.routes['parent-portal'].title} / ${gw.routes['tutor-portal'].title}`}
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-[#003b8c] w-full sm:w-auto max-w-full min-w-0"
          >
            <a
              id="gateway-parent-portal-tab"
              href={buildGatewayRelativePath(isRegistration ? 'parent-registration' : 'parent-portal')}
              role="tab"
              aria-selected={!isTutor}
              onClick={(e) => {
                e.preventDefault();
                onNavigateGateway(isRegistration ? 'parent-registration' : 'parent-portal');
              }}
              className={`flex-1 sm:flex-initial min-w-0 inline-flex items-center justify-center text-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold transition-colors leading-tight ${
                !isTutor
                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]'
                  : 'text-[#004AAD] dark:text-white hover:bg-[#004AAD]/10 dark:hover:bg-white/15'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{isRegistration ? gw.roleParent : gw.routes['parent-portal'].title}</span>
            </a>
            <a
              id="gateway-tutor-portal-tab"
              href={buildGatewayRelativePath(isRegistration ? 'tutor-registration' : 'tutor-portal')}
              role="tab"
              aria-selected={isTutor}
              onClick={(e) => {
                e.preventDefault();
                onNavigateGateway(isRegistration ? 'tutor-registration' : 'tutor-portal');
              }}
              className={`flex-1 sm:flex-initial min-w-0 inline-flex items-center justify-center text-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold transition-colors leading-tight ${
                isTutor
                  ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]'
                  : 'text-[#004AAD] dark:text-white hover:bg-[#004AAD]/10 dark:hover:bg-white/15'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{isRegistration ? gw.roleTutor : gw.routes['tutor-portal'].title}</span>
            </a>
          </div>
        </nav>
      </div>

      {expiredAccountNotice && (
        <div
          role="alert"
          className="rounded-2xl bg-white border-2 border-[#004AAD] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
        >
          <div className="flex items-start gap-3 min-w-0">
            <AlertCircle className="w-5 h-5 text-[#004AAD] shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm sm:text-base font-black text-[#004AAD] leading-snug">
                {authTr.accountExpiredTitle}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#004AAD]/90 leading-relaxed">
                {expiredAccountNotice.role === 'tutor'
                  ? authTr.accountExpiredTutorMessage
                  : authTr.accountExpiredParentMessage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const targetRole = expiredAccountNotice.role;
              onClearExpiredNotice?.();
              if (targetRole === 'tutor') {
                onStartTutorRegistration();
              } else {
                onStartParentRegistration();
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#004AAD] hover:bg-[#003a8c] text-white text-xs sm:text-sm font-black transition-colors cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>
              {expiredAccountNotice.role === 'tutor'
                ? authTr.registerAgainTutorBtn
                : authTr.registerAgainParentBtn}
            </span>
          </button>
        </div>
      )}

      {/* Distinct Visual Polarity Hero Banner:
          - Registration pages: Solid Royal Blue (#004AAD) panel with white text (New Account Onboarding)
          - Portal pages: Crisp White (#FFFFFF) panel framed in #004AAD with royal-blue top bar (Existing Account Sign-In) */}
      {isRegistration ? (
        <section className="rounded-3xl bg-[#004AAD] text-white border-2 border-[#004AAD] dark:border-white overflow-hidden shadow-sm max-w-full">
          <div className="px-5 sm:px-8 py-3 border-b border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-white/95">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
              <UserPlus className="w-4 h-4 shrink-0" />
              <span className="break-words [overflow-wrap:anywhere]">{details.kicker}</span>
              <span aria-hidden="true">·</span>
              <span className="break-words [overflow-wrap:anywhere]">{details.roleLabel}</span>
            </div>
          </div>

          <div className="px-5 sm:px-10 py-8 sm:py-11 flex flex-col items-center text-center">
            <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center space-y-4 sm:space-y-5 min-w-0">
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight [text-wrap:balance] break-words [overflow-wrap:anywhere] max-w-full">
                {details.title}
              </h1>

              <p className="text-sm sm:text-lg text-white/95 font-medium leading-relaxed max-w-2xl mx-auto break-words [overflow-wrap:anywhere]">
                {details.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3 w-full max-w-full min-w-0">
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl bg-white text-[#004AAD] hover:bg-white/90 font-black text-sm sm:text-base transition-colors cursor-pointer text-center max-w-full shadow-xs"
                >
                  {isTutor ? (
                    <GraduationCap className="w-5 h-5 shrink-0" />
                  ) : (
                    <Users className="w-5 h-5 shrink-0" />
                  )}
                  <span className="break-words [overflow-wrap:anywhere]">{details.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <a
                  href={buildGatewayRelativePath(nav.counterpartRoute)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateGateway(nav.counterpartRoute);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-transparent hover:bg-white/10 text-white border-2 border-white font-bold text-sm transition-colors text-center max-w-full"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span className="break-words [overflow-wrap:anywhere]">{details.counterpartLabel}</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => handleCopyShareValue(heroShareKey, heroFullInvite)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/60 text-xs font-extrabold transition-colors cursor-pointer"
              >
                {copiedShareKey === heroShareKey ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{copiedShareKey === heroShareKey ? gw.copiedLabel : gw.copyRegistrationLinkLabel}</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl bg-white dark:bg-[#003b8c] text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border-white overflow-hidden shadow-sm max-w-full">
          <div className="px-5 sm:px-8 py-3 bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
              <LogIn className="w-4 h-4 shrink-0" />
              <span className="break-words [overflow-wrap:anywhere]">{details.kicker}</span>
              <span aria-hidden="true">·</span>
              <span className="break-words [overflow-wrap:anywhere]">{details.roleLabel}</span>
            </div>
          </div>

          <div className="px-5 sm:px-10 py-8 sm:py-11 flex flex-col items-center text-center">
            <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center space-y-4 sm:space-y-5 min-w-0">
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#004AAD] dark:text-white leading-tight [text-wrap:balance] break-words [overflow-wrap:anywhere] max-w-full">
                {details.title}
              </h1>

              <p className="text-sm sm:text-lg text-[#004AAD]/90 dark:text-white/95 font-medium leading-relaxed max-w-2xl mx-auto break-words [overflow-wrap:anywhere]">
                {details.description}
              </p>

              {isSignedInAsDifferentRole && (
                <div className="w-full max-w-xl mx-auto p-4 rounded-2xl border-2 border-[#004AAD] dark:border-white bg-[#004AAD]/5 dark:bg-white/10 space-y-2.5 text-center">
                  <p className="text-sm font-bold text-[#004AAD] dark:text-white">
                    {gw.signedInAsPrefix}{' '}
                    <span className="underline">
                      {currentUser.name} ({localizedCurrentUserRole})
                    </span>
                    . {gw.signedInToEnterPrefix} {details.title}, {gw.signedInSignOutSuffix}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenActiveDashboard(currentUser.role as ActiveView)}
                      className="px-4 py-2 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] text-xs font-extrabold cursor-pointer"
                    >
                      {gw.openMyDashboardLabel} ({localizedCurrentUserRole})
                    </button>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="px-4 py-2 rounded-xl border-2 border-[#004AAD] dark:border-white bg-white dark:bg-transparent text-[#004AAD] dark:text-white text-xs font-extrabold cursor-pointer"
                    >
                      {gw.signOutSwitchBtn}
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3 w-full">
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] hover:bg-[#003882] dark:hover:bg-white/90 font-black text-sm sm:text-base transition-colors cursor-pointer text-center sm:whitespace-nowrap shadow-xs"
                >
                  <LogIn className="w-5 h-5 shrink-0" />
                  <span>
                    {isSignedInAsMatchingRole
                      ? `${gw.openMyPortalLabel} (${details.title})`
                      : details.primaryCtaLabel}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <a
                  id="gateway-portal-register-cta"
                  href={buildGatewayRelativePath(nav.counterpartRoute)}
                  onClick={(e) => {
                    e.preventDefault();
                    if (isTutor) {
                      onStartTutorRegistration();
                    } else {
                      onStartParentRegistration();
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white dark:bg-transparent text-[#004AAD] dark:text-white border-2 border-[#004AAD] dark:border-white hover:bg-[#004AAD]/5 dark:hover:bg-white/10 font-bold text-sm transition-colors text-center sm:whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span>{details.counterpartLabel}</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => handleCopyShareValue(heroShareKey, heroFullInvite)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-transparent hover:bg-[#004AAD]/10 dark:hover:bg-white/15 text-[#004AAD] dark:text-white border border-[#004AAD] dark:border-white/70 text-xs font-extrabold transition-colors cursor-pointer"
              >
                {copiedShareKey === heroShareKey ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{copiedShareKey === heroShareKey ? gw.copiedLabel : gw.copyLinkLabel}</span>
              </button>

              {/* Permanent Direct Portal Buttons (Parent Portal Above Tutor Portal on Mobile, First Before Tutor Portal on Desktop) */}
              <div className="pt-3 mt-1 border-t border-[#004AAD]/20 dark:border-white/25 w-full max-w-lg mx-auto flex flex-col gap-2.5 text-left min-w-0">
                <a
                  id="gateway-hero-parent-portal-link"
                  href={buildGatewayRelativePath('parent-portal')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateGateway('parent-portal');
                  }}
                  className={`w-full flex flex-col gap-1 px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-colors min-w-0 ${
                    route === 'parent-portal'
                      ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-[#004AAD] dark:border-white'
                      : 'bg-white dark:bg-transparent text-[#004AAD] dark:text-white border-[#004AAD] dark:border-white hover:bg-[#004AAD] hover:text-white dark:hover:bg-white dark:hover:text-[#004AAD]'
                  }`}
                >
                  <span className="w-full flex items-center justify-between gap-2 min-w-0">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Users className="w-4 h-4 shrink-0" />
                      <span className="break-words [overflow-wrap:anywhere]">{gw.routes['parent-portal'].title}</span>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </span>
                  <span className="text-[11px] font-medium opacity-85 leading-snug break-words [overflow-wrap:anywhere]">
                    {gw.routes['parent-portal'].destinationSummary}
                  </span>
                </a>
                <a
                  id="gateway-hero-tutor-portal-link"
                  href={buildGatewayRelativePath('tutor-portal')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateGateway('tutor-portal');
                  }}
                  className={`w-full flex flex-col gap-1 px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-colors min-w-0 ${
                    route === 'tutor-portal'
                      ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-[#004AAD] dark:border-white'
                      : 'bg-white dark:bg-transparent text-[#004AAD] dark:text-white border-[#004AAD] dark:border-white hover:bg-[#004AAD] hover:text-white dark:hover:bg-white dark:hover:text-[#004AAD]'
                  }`}
                >
                  <span className="w-full flex items-center justify-between gap-2 min-w-0">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <GraduationCap className="w-4 h-4 shrink-0" />
                      <span className="break-words [overflow-wrap:anywhere]">{gw.routes['tutor-portal'].title}</span>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </span>
                  <span className="text-[11px] font-medium opacity-85 leading-snug break-words [overflow-wrap:anywhere]">
                    {gw.routes['tutor-portal'].destinationSummary}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Balanced 2-Column Details + Role Clarification Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Editorial Steps / Workspace Capabilities */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#003b8c] text-[#004AAD] dark:text-white border border-[#004AAD]/25 dark:border-white/30 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#004AAD]/15 dark:border-white/20">
              <h2 className="text-xl sm:text-2xl font-black text-[#004AAD] dark:text-white">
                {details.sectionHeading}
              </h2>
              <span className="text-xs font-bold text-[#004AAD]/70 dark:text-white/75 whitespace-nowrap">
                {isRegistration ? gw.newAccountFlowBadge : gw.registeredMemberAccessBadge}
              </span>
            </div>

            <ol className="divide-y divide-[#004AAD]/15 dark:divide-white/20">
              {details.steps.map((step) => (
                <li key={step.num} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                  <span className="text-base font-black text-[#004AAD] dark:text-white tabular-nums shrink-0 pt-0.5">
                    {step.num}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-base font-extrabold text-[#004AAD] dark:text-white">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#004AAD]/80 dark:text-white/85 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="pt-4 border-t border-[#004AAD]/15 dark:border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#004AAD]/80 dark:text-white/85">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{details.alternateRolePrompt}</span>
            </div>
            <a
              href={buildGatewayRelativePath(nav.alternateRoleRoute)}
              onClick={(e) => {
                e.preventDefault();
                onNavigateGateway(nav.alternateRoleRoute);
              }}
              className="text-xs sm:text-sm font-black text-[#004AAD] dark:text-white underline underline-offset-4 hover:opacity-80 whitespace-nowrap"
            >
              {details.alternateRoleLabel} →
            </a>
          </div>
        </div>

        {/* Right: Clear 4-Destination Role & Action Directory (Parent Always on Top of Tutor) */}
        <aside className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#003b8c] text-[#004AAD] dark:text-white border border-[#004AAD]/25 dark:border-white/30 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="pb-3 border-b border-[#004AAD]/15 dark:border-white/20 space-y-1">
              <h2 className="text-lg sm:text-xl font-black text-[#004AAD] dark:text-white">
                {gw.chooseDestinationTitle}
              </h2>
              <p className="text-xs text-[#004AAD]/75 dark:text-white/80 font-medium">
                {gw.chooseDestinationSubtitle}
              </p>
            </div>

            {/* Group 1: Registration (New Accounts) — Parent First, Tutor Second */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-black text-[#004AAD] dark:text-white">
                <ClipboardCheck className="w-4 h-4 shrink-0" />
                <span>{gw.groupRegistrationHeading}</span>
              </div>
              <div className="space-y-2">
                {registrationRoutes.map((r) => {
                  const item = gw.routes[r];
                  const isCurrent = r === route;
                  return (
                    <a
                      key={r}
                      href={buildGatewayRelativePath(r)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateGateway(r);
                      }}
                      className={`block p-3.5 rounded-2xl border-2 transition-colors ${
                        isCurrent
                          ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-[#004AAD] dark:border-white'
                          : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-[#004AAD]/25 dark:border-white/30 hover:border-[#004AAD] dark:hover:border-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black">{item.title}</span>
                        <span className="text-[11px] font-bold opacity-85 whitespace-nowrap">
                          {isCurrent ? gw.currentPageBadge : gw.openActionLabel}
                        </span>
                      </div>
                      <p className="text-xs mt-1 opacity-85">{item.destinationSummary}</p>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Group 2: Portals (Existing Accounts) — Parent First, Tutor Second */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-2 text-xs font-black text-[#004AAD] dark:text-white">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{gw.groupPortalsHeading}</span>
              </div>
              <div className="space-y-2">
                {portalRoutes.map((r) => {
                  const item = gw.routes[r];
                  const isCurrent = r === route;
                  return (
                    <a
                      key={r}
                      href={buildGatewayRelativePath(r)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateGateway(r);
                      }}
                      className={`block p-3.5 rounded-2xl border-2 transition-colors ${
                        isCurrent
                          ? 'bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border-[#004AAD] dark:border-white'
                          : 'bg-white dark:bg-[#004AAD] text-[#004AAD] dark:text-white border-[#004AAD]/25 dark:border-white/30 hover:border-[#004AAD] dark:hover:border-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black">{item.title}</span>
                        <span className="text-[11px] font-bold opacity-85 whitespace-nowrap">
                          {isCurrent ? gw.currentPageBadge : gw.openActionLabel}
                        </span>
                      </div>
                      <p className="text-xs mt-1 opacity-85">{item.destinationSummary}</p>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#004AAD]/15 dark:border-white/20 text-xs text-[#004AAD]/75 dark:text-white/80 font-medium">
            {details.counterpartPrompt}{' '}
            <a
              href={buildGatewayRelativePath(nav.counterpartRoute)}
              onClick={(e) => {
                e.preventDefault();
                onNavigateGateway(nav.counterpartRoute);
              }}
              className="font-black text-[#004AAD] dark:text-white underline underline-offset-4"
            >
              {details.counterpartLabel}
            </a>
          </div>
        </aside>
      </div>

      {/* Dedicated Shareable Links & Companion Invite Descriptions (WhatsApp / Telegram Ready) */}
      <section className="rounded-3xl bg-white dark:bg-[#003b8c] text-[#004AAD] dark:text-white border-2 border-[#004AAD]/25 dark:border-white/30 p-5 sm:p-8 space-y-5 max-w-full overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#004AAD]/15 dark:border-white/20 pb-4">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#004AAD] dark:text-white">
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Shareable Direct Links & Invite Descriptions</span>
            </div>
            <p className="text-xs sm:text-sm text-[#004AAD]/80 dark:text-white/85 font-medium break-words [overflow-wrap:anywhere]">
              Copy a direct link or full WhatsApp / Telegram invitation text with its companion description.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {([...registrationRoutes, ...portalRoutes] as DedicatedGatewayRoute[]).map((shareRoute) => {
            const rItem = gw.routes[shareRoute];
            const shareUrl = buildShareOriginUrl(shareRoute);
            const fullInvite = buildGatewayWelcomeShareMessage(shareRoute, rItem.shareDescription);
            const linkKey = `link:${shareRoute}`;
            const msgKey = `msg:${shareRoute}`;
            return (
              <div
                key={shareRoute}
                className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 min-w-0 max-w-full ${
                  shareRoute === route
                    ? 'border-[#004AAD] dark:border-white bg-[#004AAD]/5 dark:bg-white/10'
                    : 'border-[#004AAD]/20 dark:border-white/25 bg-white dark:bg-[#004AAD]/40'
                }`}
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-black text-[#004AAD] dark:text-white break-words [overflow-wrap:anywhere]">
                      {rItem.title}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD]">
                      {rItem.roleLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#004AAD]/90 dark:text-white/90 font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
                    {rItem.shareDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#004AAD]/15 dark:border-white/20">
                  <button
                    type="button"
                    onClick={() => handleCopyShareValue(linkKey, shareUrl)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#004AAD] dark:border-white bg-white dark:bg-transparent text-[#004AAD] dark:text-white hover:bg-[#004AAD] hover:text-white dark:hover:bg-white dark:hover:text-[#004AAD] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    {copiedShareKey === linkKey ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Link2 className="w-3.5 h-3.5 shrink-0" />}
                    <span>{copiedShareKey === linkKey ? 'URL Copied' : 'Copy URL'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyShareValue(msgKey, fullInvite)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#004AAD] dark:bg-white text-white dark:text-[#004AAD] border border-[#004AAD] dark:border-white hover:opacity-90 text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    {copiedShareKey === msgKey ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                    <span>
                      {copiedShareKey === msgKey
                        ? gw.copiedLabel
                        : GATEWAY_ROUTE_META[shareRoute].kind === 'registration'
                        ? gw.copyRegistrationLinkLabel
                        : gw.copyLinkLabel}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
