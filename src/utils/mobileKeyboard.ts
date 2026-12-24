import React, { useCallback, useEffect, useRef, useState } from 'react';

const NON_TEXT_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'file',
  'hidden',
  'button',
  'submit',
  'reset',
  'range',
  'color',
  'image',
]);

export function isKeyboardInputElement(target: EventTarget | null): target is HTMLElement {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = ((target as HTMLInputElement).type || 'text').toLowerCase();
    return !NON_TEXT_INPUT_TYPES.has(type);
  }
  return target.isContentEditable;
}

function scrollFieldIntoVisibleCenter(el: HTMLElement | null) {
  if (!el || !el.isConnected) return;
  try {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  } catch {
    el.scrollIntoView(false);
  }
}

export function useKeyboardSafeScroll(containerRef: React.RefObject<HTMLElement | null>) {
  const [isFieldFocused, setIsFieldFocused] = useState(false);
  const focusedElRef = useRef<HTMLElement | null>(null);
  const blurTimerRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (blurTimerRef.current !== null) {
      window.clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!vv) return undefined;
    const handleViewportResize = () => {
      const el = focusedElRef.current;
      const container = containerRef.current;
      if (el && container && container.contains(el)) {
        scrollFieldIntoVisibleCenter(el);
      }
    };
    vv.addEventListener('resize', handleViewportResize);
    return () => {
      vv.removeEventListener('resize', handleViewportResize);
    };
  }, [containerRef]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const onFocusCapture = useCallback((e: React.FocusEvent<HTMLElement>) => {
    if (!isKeyboardInputElement(e.target)) return;
    clearTimers();
    focusedElRef.current = e.target;
    setIsFieldFocused(true);
    const el = e.target;
    scrollFieldIntoVisibleCenter(el);
    scrollTimerRef.current = window.setTimeout(() => {
      scrollFieldIntoVisibleCenter(el);
      scrollTimerRef.current = null;
    }, 260);
  }, [clearTimers]);

  const onBlurCapture = useCallback((e: React.FocusEvent<HTMLElement>) => {
    if (!isKeyboardInputElement(e.target)) return;
    if (blurTimerRef.current !== null) {
      window.clearTimeout(blurTimerRef.current);
    }
    blurTimerRef.current = window.setTimeout(() => {
      const active = document.activeElement;
      const container = containerRef.current;
      if (!active || !container || !container.contains(active) || !isKeyboardInputElement(active)) {
        focusedElRef.current = null;
        setIsFieldFocused(false);
      }
      blurTimerRef.current = null;
    }, 120);
  }, [containerRef]);

  return {
    isFieldFocused,
    onFocusCapture,
    onBlurCapture,
  };
}
