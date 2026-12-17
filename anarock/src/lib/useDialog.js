"use client";

// Keyboard behaviour for a popup: focus moves in, Tab stays inside, Escape
// closes, the page behind does not scroll, and focus returns to the control
// that opened it.
//
//   const dialogRef = useDialog(isOpen, onClose);
//   <div ref={dialogRef} role="dialog" aria-modal="true" tabIndex={-1}> … </div>
import { useEffect, useEffectEvent, useRef } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

export function useDialog(open, onClose, { lockScroll = true, focusFirstField = true } = {}) {
  const dialogRef = useRef(null);
  const close = useEffectEvent(() => onClose?.());

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const dialog = dialogRef.current;

    const previousOverflow = document.body.style.overflow;
    if (lockScroll) document.body.style.overflow = "hidden";

    const firstField = focusFirstField
      ? dialog?.querySelector("input:not([tabindex='-1']):not([type='hidden'])")
      : null;
    (firstField || dialog)?.focus({ preventScroll: true });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = [...dialog.querySelectorAll(FOCUSABLE)].filter(
        (item) => item.getClientRects().length > 0,
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (lockScroll) document.body.style.overflow = previousOverflow;
      if (opener && typeof opener.focus === "function" && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [open, lockScroll, focusFirstField]);

  return dialogRef;
}
