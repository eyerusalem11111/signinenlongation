import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, Check, Copy, Link2, Navigation, Share2, X } from 'lucide-react';
import {
  buildCanonicalDeskShareUrl,
  copyTextToClipboard,
  getDeskDisplayLabel,
  getDeskSlugForRole,
  pushDeepLinkState,
  scrollToDashboardDesk,
} from '../utils/seoAndRouting';

export type DashboardRoleType = 'admin' | 'parent' | 'tutor';

interface DeskCopyLinkButtonProps {
  isCopied?: boolean;
  onCopy: () => void;
  variant?: 'light' | 'dark-surface';
  deskLabel?: string;
  className?: string;
}

export const DeskCopyLinkButton: React.FC<DeskCopyLinkButtonProps> = ({
  isCopied = false,
  onCopy,
  variant = 'light',
  deskLabel,
  className = '',
}) => {
  const baseStyle =
    variant === 'dark-surface'
      ? isCopied
        ? 'bg-[#004AAD] text-white border-2 border-white'
        : 'bg-white text-[#004AAD] border-2 border-white hover:bg-[#004AAD] hover:text-white'
      : isCopied
        ? 'bg-white text-[#004AAD] border-2 border-[#004AAD]'
        : 'bg-[#004AAD] text-white border-2 border-[#004AAD] hover:bg-white hover:text-[#004AAD]';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onCopy();
      }}
      title={deskLabel ? `Copy direct link to ${deskLabel}` : 'Copy shareable link to this desk'}
      aria-label={deskLabel ? `Copy link for ${deskLabel}` : 'Copy Desk Link'}
      className={`ador-context-ignore px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 shadow-2xs transition-colors ${baseStyle} ${className}`}
    >
      {isCopied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
      <span>{isCopied ? 'Desk Link Copied' : 'Copy Desk Link'}</span>
    </button>
  );
};

interface DrawerDeskCopyButtonProps {
  isActiveRow?: boolean;
  isCopied?: boolean;
  onCopy: () => void;
  deskLabel: string;
}

export const DrawerDeskCopyButton: React.FC<DrawerDeskCopyButtonProps> = ({
  isActiveRow = false,
  isCopied = false,
  onCopy,
  deskLabel,
}) => {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onCopy();
      }}
      title={`Copy "${deskLabel}" link`}
      aria-label={`Copy link for ${deskLabel}`}
      className={`ador-context-ignore w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
        isActiveRow
          ? 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white hover:border-white'
          : 'bg-white text-[#004AAD] border-[#004AAD] hover:bg-[#004AAD] hover:text-white'
      }`}
    >
      {isCopied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
    </button>
  );
};

export interface DeskContextMenuState {
  role: DashboardRoleType;
  slug: string;
  label: string;
  x: number;
  y: number;
}

interface UseDeskContextMenuOptions {
  role: DashboardRoleType;
  showToast?: (type: 'success' | 'error' | 'info', message: string, title?: string) => void;
  onDeskCopied?: (slug: string) => void;
}

export function useDeskContextMenu({ role, showToast, onDeskCopied }: UseDeskContextMenuOptions) {
  const [deskContextMenu, setDeskContextMenu] = useState<DeskContextMenuState | null>(null);
  const [menuCoords, setMenuCoords] = useState<{ left: number; top: number }>({ left: 16, top: 16 });
  const menuRef = useRef<HTMLDivElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef<boolean>(false);
  const dismissedByOutsideDownRef = useRef<boolean>(false);
  const lastTouchOpenTimestampRef = useRef<number>(0);

  const openDeskContextMenuAt = useCallback(
    (deskEl: HTMLElement, clientX: number, clientY: number, viaTouch = false) => {
      const rawSlug = deskEl.getAttribute('data-desk-panel') || '';
      if (!rawSlug) return;
      const slug = getDeskSlugForRole(role, rawSlug);
      const label = deskEl.getAttribute('data-desk-label') || getDeskDisplayLabel(role, slug);
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
      const initialLeft = Math.max(12, Math.min(clientX, vw - 276));
      const initialTop = Math.max(12, Math.min(clientY, vh - 236));
      dismissedByOutsideDownRef.current = false;
      if (viaTouch) {
        lastTouchOpenTimestampRef.current = Date.now();
      }
      setMenuCoords({ left: initialLeft, top: initialTop });
      setDeskContextMenu({ role, slug, label, x: clientX, y: clientY });
    },
    [role]
  );

  useLayoutEffect(() => {
    if (!deskContextMenu || !menuRef.current || typeof window === 'undefined') return;
    const rect = menuRef.current.getBoundingClientRect();
    const margin = 12;
    const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
    const clampedLeft = Math.max(margin, Math.min(deskContextMenu.x, maxLeft));
    const clampedTop = Math.max(margin, Math.min(deskContextMenu.y, maxTop));
    setMenuCoords({ left: clampedLeft, top: clampedTop });
  }, [deskContextMenu]);

  useEffect(() => {
    if (!deskContextMenu || typeof window === 'undefined') return;

    const handleOutsidePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (menuRef.current && target && menuRef.current.contains(target)) {
        return;
      }
      if (e.type === 'mousedown' && Date.now() - lastTouchOpenTimestampRef.current < 450) {
        return;
      }
      dismissedByOutsideDownRef.current = true;
      setDeskContextMenu(null);
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDeskContextMenu(null);
      }
    };

    const handleViewportResize = () => {
      if (!menuRef.current) return;
      const rect = menuRef.current.getBoundingClientRect();
      const margin = 12;
      const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
      const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
      setMenuCoords((prev) => ({
        left: Math.max(margin, Math.min(prev.left, maxLeft)),
        top: Math.max(margin, Math.min(prev.top, maxTop)),
      }));
    };

    document.addEventListener('mousedown', handleOutsidePointerDown, true);
    document.addEventListener('touchstart', handleOutsidePointerDown, { capture: true, passive: true });
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', handleViewportResize);

    return () => {
      document.removeEventListener('mousedown', handleOutsidePointerDown, true);
      document.removeEventListener('touchstart', handleOutsidePointerDown, true);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', handleViewportResize);
    };
  }, [deskContextMenu]);

  const cancelLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressOriginRef.current = null;
  }, []);

  const handleDeskContextMenu = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }
      const deskEl = target.closest('[data-desk-panel]') as HTMLElement | null;
      if (!deskEl) return;
      e.preventDefault();
      openDeskContextMenuAt(deskEl, e.clientX, e.clientY);
    },
    [openDeskContextMenuAt]
  );

  const handleDeskEmptyClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (dismissedByOutsideDownRef.current) {
        dismissedByOutsideDownRef.current = false;
        return;
      }
      if (longPressTriggeredRef.current) {
        longPressTriggeredRef.current = false;
        return;
      }
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const selectedText = typeof window !== 'undefined' ? window.getSelection()?.toString()?.trim() : '';
      if (selectedText) return;
      const interactiveEl = target.closest(
        'button, a, input, textarea, select, option, label, summary, details, [role="button"], [role="link"], [role="menuitem"], [role="switch"], [contenteditable="true"], td.cursor-pointer, .cursor-pointer, .ador-context-ignore'
      );
      if (interactiveEl) return;
      const deskEl = target.closest('[data-desk-panel]') as HTMLElement | null;
      if (!deskEl) return;
      openDeskContextMenuAt(deskEl, e.clientX, e.clientY);
    },
    [openDeskContextMenuAt]
  );

  const handleDeskTouchStart = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      cancelLongPressTimer();
      longPressTriggeredRef.current = false;
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(
          'button, a, input, textarea, select, label, [role="button"], [role="link"], [role="switch"], [contenteditable="true"], .ador-context-ignore'
        )
      ) {
        return;
      }
      const deskEl = target.closest('[data-desk-panel]') as HTMLElement | null;
      if (!deskEl) return;
      const touch = e.touches[0];
      longPressOriginRef.current = { x: touch.clientX, y: touch.clientY };
      if (typeof window !== 'undefined') {
        longPressTimerRef.current = window.setTimeout(() => {
          longPressTriggeredRef.current = true;
          openDeskContextMenuAt(deskEl, touch.clientX, touch.clientY, true);
        }, 520);
      }
    },
    [cancelLongPressTimer, openDeskContextMenuAt]
  );

  const handleDeskTouchMove = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!longPressOriginRef.current || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = Math.abs(touch.clientX - longPressOriginRef.current.x);
      const dy = Math.abs(touch.clientY - longPressOriginRef.current.y);
      if (dx > 10 || dy > 10) {
        cancelLongPressTimer();
      }
    },
    [cancelLongPressTimer]
  );

  const handleCopyDeskLinkFromMenu = useCallback(async () => {
    if (!deskContextMenu) return;
    const { slug } = deskContextMenu;
    const shareUrl = buildCanonicalDeskShareUrl(deskContextMenu.role, slug);
    await copyTextToClipboard(shareUrl);
    pushDeepLinkState({ dashboard: deskContextMenu.role, desk: slug }, true);
    onDeskCopied?.(slug);
    showToast?.('success', 'Desk link copied', 'Desk Link Copied');
    setDeskContextMenu(null);
  }, [deskContextMenu, onDeskCopied, showToast]);

  const handleJumpToDeskHeader = useCallback(() => {
    if (!deskContextMenu) return;
    const { slug } = deskContextMenu;
    pushDeepLinkState({ dashboard: deskContextMenu.role, desk: slug }, true);
    setDeskContextMenu(null);
    scrollToDashboardDesk(slug, { highlight: true });
  }, [deskContextMenu]);

  const handleShareDeskLinkFromMenu = useCallback(async () => {
    if (!deskContextMenu) return;
    const { slug, label } = deskContextMenu;
    const shareUrl = buildCanonicalDeskShareUrl(deskContextMenu.role, slug);
    pushDeepLinkState({ dashboard: deskContextMenu.role, desk: slug }, true);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${label} — Ador Tutorial Center`,
          url: shareUrl,
        });
        setDeskContextMenu(null);
        return;
      } catch (err: any) {
        if (err && err.name === 'AbortError') {
          setDeskContextMenu(null);
          return;
        }
      }
    }
    await copyTextToClipboard(shareUrl);
    onDeskCopied?.(slug);
    showToast?.('success', 'Desk link copied', 'Desk Link Copied');
    setDeskContextMenu(null);
  }, [deskContextMenu, onDeskCopied, showToast]);

  const handleJumpToTopFromMenu = useCallback(() => {
    setDeskContextMenu(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const deskContextHandlers = {
    onContextMenu: handleDeskContextMenu,
    onClick: handleDeskEmptyClick,
    onTouchStart: handleDeskTouchStart,
    onTouchMove: handleDeskTouchMove,
    onTouchEnd: cancelLongPressTimer,
    onTouchCancel: cancelLongPressTimer,
  };

  return {
    deskContextMenu,
    menuCoords,
    menuRef,
    closeMenu: () => setDeskContextMenu(null),
    handleCopyDeskLinkFromMenu,
    handleJumpToDeskHeader,
    handleShareDeskLinkFromMenu,
    handleJumpToTopFromMenu,
    deskContextHandlers,
  };
}

interface DeskContextPopupProps {
  menu: DeskContextMenuState | null;
  coords: { left: number; top: number };
  menuRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onCopyLink: () => void;
  onJumpToDeskHeader: () => void;
  onShareLink: () => void;
  onJumpToTop: () => void;
}

export const DeskContextPopup: React.FC<DeskContextPopupProps> = ({
  menu,
  coords,
  menuRef,
  onClose,
  onCopyLink,
  onJumpToDeskHeader,
  onShareLink,
  onJumpToTop,
}) => {
  if (!menu) return null;

  const popup = (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`${menu.label} desk actions`}
      style={{
        left: `${coords.left}px`,
        top: `${coords.top}px`,
      }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed z-[9999] w-64 rounded-xl bg-white text-[#004AAD] border border-[#004AAD] shadow-[0_12px_32px_rgba(0,74,173,0.18)] overflow-hidden select-none animate-fade-in"
    >
      <div className="px-3.5 py-2 bg-white border-b border-[#004AAD] flex items-center justify-between gap-2">
        <span className="text-[11px] font-black uppercase tracking-wider text-[#004AAD] truncate">
          {menu.label}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close desk menu"
          className="w-6 h-6 rounded-md bg-white text-[#004AAD] hover:bg-[#004AAD] hover:text-white border border-[#004AAD] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5 text-current" />
        </button>
      </div>

      <div className="p-1.5 flex flex-col gap-0.5 bg-white">
        <button
          type="button"
          role="menuitem"
          onClick={onCopyLink}
          className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#004AAD] bg-white hover:bg-[#004AAD] hover:text-white focus:bg-[#004AAD] focus:text-white focus:outline-none flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <Link2 className="w-3.5 h-3.5 shrink-0 text-current" />
          <span className="truncate">{`Copy "${menu.label}" Link`}</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={onJumpToDeskHeader}
          className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#004AAD] bg-white hover:bg-[#004AAD] hover:text-white focus:bg-[#004AAD] focus:text-white focus:outline-none flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5 shrink-0 text-current" />
          <span className="truncate">Jump to Desk Header</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={onShareLink}
          className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#004AAD] bg-white hover:bg-[#004AAD] hover:text-white focus:bg-[#004AAD] focus:text-white focus:outline-none flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5 shrink-0 text-current" />
          <span className="truncate">Share Link</span>
        </button>

        <div className="my-0.5 border-t border-[#004AAD]" />

        <button
          type="button"
          role="menuitem"
          onClick={onJumpToTop}
          className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#004AAD] bg-white hover:bg-[#004AAD] hover:text-white focus:bg-[#004AAD] focus:text-white focus:outline-none flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5 shrink-0 text-current" />
          <span className="truncate">Jump to Top</span>
        </button>
      </div>
    </div>
  );

  return typeof document !== 'undefined' && document.body
    ? createPortal(popup, document.body)
    : popup;
};
