import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

// Track open dialog stacks so nested dialogs delegate Escape and Tab to the topmost instance
const openDialogStack = [];

function isElementVisible(el) {
  if (!el || typeof el.focus !== 'function') return false;
  if (el.closest('[hidden], [aria-hidden="true"], [inert]')) return false;
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
  }
  return true;
}

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(isElementVisible);
}

/**
 * Custom hook to enforce WCAG 2.1 Criteria 2.1.2 (No Keyboard Trap)
 * and WCAG 2.4.3 (Focus Order) on accessible dialogs, drawers, and popovers:
 * 1. Closes the dialog when pressing the 'Escape' key.
 * 2. Traps focus within the topmost open dialog container on 'Tab' / 'Shift + Tab'.
 * 3. Restores focus to the triggering element when the dialog closes.
 *
 * @param {boolean} isOpen - Whether the dialog/drawer is currently open
 * @param {Function} onClose - Callback invoked when the user dismisses the dialog via Escape
 * @param {Object} [options]
 * @param {boolean} [options.trapFocus=true] - Whether to cycle keyboard focus inside container
 * @param {boolean} [options.restoreFocus=true] - Whether to return focus on close
 * @returns {React.RefObject} containerRef - Attach this ref to the dialog/drawer container element
 */
export function useDialogA11y(isOpen, onClose, options = {}) {
  const { trapFocus = true, restoreFocus = true } = options;
  const containerRef = useRef(null);
  const previouslyFocusedElementRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      const idx = openDialogStack.lastIndexOf(containerRef);
      if (idx !== -1) openDialogStack.splice(idx, 1);

      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const trigger = previouslyFocusedElementRef.current;
        previouslyFocusedElementRef.current = null;
        if (restoreFocus && trigger && typeof trigger.focus === 'function') {
          trigger.focus();
        }
      }
      return undefined;
    }

    wasOpenRef.current = true;
    openDialogStack.push(containerRef);

    if (restoreFocus && typeof document !== 'undefined') {
      previouslyFocusedElementRef.current = document.activeElement;
    }

    const container = containerRef.current;
    let initialFocusTimer;
    if (container) {
      const focusables = getFocusableElements(container);
      if (focusables.length > 0) {
        initialFocusTimer = setTimeout(() => {
          const liveFocusables = getFocusableElements(container);
          liveFocusables[0]?.focus();
        }, 20);
      } else {
        if (!container.hasAttribute('tabindex')) {
          container.setAttribute('tabindex', '-1');
        }
        initialFocusTimer = setTimeout(() => {
          container.focus();
        }, 20);
      }
    }

    const handleKeyDown = (e) => {
      const topDialog = openDialogStack[openDialogStack.length - 1];
      if (topDialog && topDialog !== containerRef) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (trapFocus && e.key === 'Tab') {
        const currentContainer = containerRef.current;
        if (!currentContainer) return;

        const focusables = getFocusableElements(currentContainer);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !currentContainer.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !currentContainer.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(initialFocusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      const idx = openDialogStack.lastIndexOf(containerRef);
      if (idx !== -1) openDialogStack.splice(idx, 1);
    };
  }, [isOpen, trapFocus, restoreFocus]);

  // Restore focus on unmount while open
  useEffect(() => {
    return () => {
      if (wasOpenRef.current && restoreFocus) {
        const trigger = previouslyFocusedElementRef.current;
        if (trigger && typeof trigger.focus === 'function') {
          trigger.focus();
        }
      }
    };
  }, [restoreFocus]);

  return containerRef;
}

export default useDialogA11y;
