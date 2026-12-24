export const TELEGRAM_URL = 'https://t.me/adortutors';
export const TELEGRAM_APP_DEEPLINK = 'tg://resolve?domain=adortutors';

export interface TelegramRedirectOptions {
  role?: 'tutor' | 'parent';
  purpose?: 'terms' | 'registration_fee' | 'parent_onboarding';
  fullName?: string;
  studentName?: string;
  curriculum?: string;
  customText?: string;
}

export const resolveSafeTutorDisplayName = (fullName?: string): string => {
  const trimmed = String(fullName || '').trim();
  if (!trimmed || /^authenticated\s+tutor$/i.test(trimmed)) {
    return 'a registered tutor';
  }
  return trimmed;
};

export const buildTutorRegistrationFeeTelegramMessage = (fullName?: string): string => {
  const cleanName = resolveSafeTutorDisplayName(fullName);
  return `Hello @adortutors, I am ${cleanName} and I have submitted the 500 registration fee (with screenshot) for Ador Tutorial Center.`;
};

export const sanitizeTelegramUrl = (candidate?: string): string => {
  const raw = String(candidate || '').trim();
  if (!raw) return TELEGRAM_URL;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' && parsed.hostname.toLowerCase() === 't.me') {
      return parsed.toString();
    }
  } catch {
    // Fall back to canonical coordinator URL
  }
  return TELEGRAM_URL;
};

export const buildTelegramCoordinatorUrl = (options?: TelegramRedirectOptions): string => {
  if (!options) return TELEGRAM_URL;
  let message = options.customText || '';
  if (!message && options.purpose === 'registration_fee') {
    message = buildTutorRegistrationFeeTelegramMessage(options.fullName);
  } else {
    const cleanName = (options.fullName || '').trim() || (options.role === 'tutor' ? 'Tutor Applicant' : 'Parent');

    if (!message && options.role === 'tutor') {
      message = `Greeting Ador Tutorial Center Coordinator, I am ${cleanName}. I would like to discuss the Terms and Conditions.`;
    } else if (!message && options.role === 'parent') {
      message = `Greeting Ador Tutorial Center Coordinator, I am ${cleanName}. I have completed parent registration and would like to arrange a tutor.`;
    }
  }

  if (message) {
    return sanitizeTelegramUrl(`${TELEGRAM_URL}?text=${encodeURIComponent(message)}`);
  }
  return TELEGRAM_URL;
};

export const getTutorTelegramTermsUrl = (fullName?: string): string => {
  return buildTelegramCoordinatorUrl({ role: 'tutor', fullName });
};

export const getTutorRegistrationFeeTelegramUrl = (fullName?: string): string => {
  return buildTelegramCoordinatorUrl({ role: 'tutor', purpose: 'registration_fee', fullName });
};

export const getTutorRegistrationFeeTelegramAppUrl = (fullName?: string): string => {
  const message = buildTutorRegistrationFeeTelegramMessage(fullName);
  return `${TELEGRAM_APP_DEEPLINK}&text=${encodeURIComponent(message)}`;
};

export const getParentTelegramApprovalUrl = (fullName?: string): string => {
  return buildTelegramCoordinatorUrl({ role: 'parent', fullName });
};

/**
 * Synchronously opens Telegram in a new tab directly inside a user click/submit gesture
 * with zero awaits, timers, or pre-flight requests. Returns true if a new tab opened.
 */
export const openTelegramTabImmediate = (options?: TelegramRedirectOptions): boolean => {
  const targetUrl = sanitizeTelegramUrl(buildTelegramCoordinatorUrl(options));
  if (typeof window === 'undefined') return false;
  (window as any).__adorExternalHandoffAt = Date.now();
  try {
    const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
    return Boolean(opened);
  } catch {
    return false;
  }
};

/**
 * Opens a blank browser tab SYNCHRONOUSLY inside the user's submit click handler
 * so popup blockers allow navigation after async screenshot upload & backend save finish.
 */
export const prepareAdorFeeTelegramWindow = (): Window | null => {
  if (typeof window === 'undefined') return null;
  try {
    const win = window.open('about:blank', '_blank');
    if (win) {
      try {
        win.document.open();
        win.document.write(
          '<!doctype html><html><head><meta charset="utf-8"><title>Opening Telegram (@adortutors)...</title></head>' +
            '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#004AAD;color:#FFFFFF;font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px;">' +
            '<div style="max-width:440px;"><h2 style="margin:0 0 10px;font-size:20px;font-weight:800;">Saving 500 ETB Receipt...</h2>' +
            '<p style="margin:0;font-size:14px;opacity:0.95;">Confirming submission and redirecting automatically to @adortutors on Telegram.</p></div></body></html>'
        );
        win.document.close();
      } catch {
        // Ignore document write restrictions
      }
    }
    return win;
  } catch {
    return null;
  }
};

export const closePreparedTelegramWindow = (win: Window | null | undefined): void => {
  if (!win) return;
  try {
    if (!win.closed) {
      win.close();
    }
  } catch {
    // Ignore close errors
  }
};

/**
 * Automatically redirects the tutor to @adortutors on Telegram AFTER backend persistence completes.
 * Uses the synchronously authorized tab when available (preventing post-await popup blocking),
 * falls back to window.open / top-level navigation / hidden deep link, and always returns the
 * canonical URLs for a small fallback link if all browser auto-redirects are blocked.
 */
export const openAdorTutorsFeeTelegram = (
  fullName?: string,
  preparedWindow?: Window | null
): { url: string; appUrl: string; opened: boolean; redirectedSameTab: boolean } => {
  const url = getTutorRegistrationFeeTelegramUrl(fullName);
  const appUrl = getTutorRegistrationFeeTelegramAppUrl(fullName);
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { url, appUrl, opened: false, redirectedSameTab: false };
  }

  (window as any).__adorExternalHandoffAt = Date.now();

  if (preparedWindow && !preparedWindow.closed) {
    try {
      preparedWindow.location.replace(url);
      try {
        preparedWindow.opener = null;
      } catch {}
      try {
        preparedWindow.focus();
      } catch {}
      return { url, appUrl, opened: true, redirectedSameTab: false };
    } catch {
      closePreparedTelegramWindow(preparedWindow);
    }
  }

  let opened = false;
  try {
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    opened = Boolean(win);
  } catch {
    opened = false;
  }

  if (opened) {
    return { url, appUrl, opened: true, redirectedSameTab: false };
  }

  let isTopLevel = false;
  try {
    isTopLevel = window.self === window.top;
  } catch {
    isTopLevel = false;
  }

  if (isTopLevel) {
    try {
      window.location.assign(url);
      return { url, appUrl, opened: false, redirectedSameTab: true };
    } catch {
      // Fall through to anchor fallback
    }
  }

  try {
    const isMobile =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent || '');
    const anchor = document.createElement('a');
    anchor.href = isMobile ? appUrl : url;
    if (!isMobile) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } catch {
    // Small fallback link remains visible in UI
  }

  return { url, appUrl, opened: false, redirectedSameTab: false };
};

/**
 * Performs an immediate, non-blocking navigation to @adortutors on Telegram.
 * Opens synchronously in a new tab when allowed, falling back immediately to direct navigation.
 */
export const redirectToAdorTutorsTelegram = (options?: TelegramRedirectOptions): string => {
  const targetUrl = sanitizeTelegramUrl(buildTelegramCoordinatorUrl(options));
  if (typeof window === 'undefined' || typeof document === 'undefined') return targetUrl;

  (window as any).__adorExternalHandoffAt = Date.now();

  try {
    const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
    if (opened) {
      return targetUrl;
    }
  } catch {
    // Fall through to synchronous same-tab navigation
  }

  try {
    window.location.href = targetUrl;
  } catch {}

  return targetUrl;
};
