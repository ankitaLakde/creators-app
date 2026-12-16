"use client";
import { useEffect, useRef, type ReactNode } from "react";
import s from "./modal.module.css";

interface Props { label: string; onClose: () => void; width?: number; side?: boolean; children: ReactNode }

/** Native <dialog>: focus trap, Escape and background inertness come from the browser. */
export default function Modal({ label, onClose, width = 560, side, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // Start on the dialog itself unless a field asked for focus
    if (d && document.activeElement?.tagName !== "TEXTAREA") d.focus();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);
  return (
    <dialog ref={ref} aria-label={label} className={`${s.dialog} ${side ? s.side : ""}`} style={{ maxWidth: width }} tabIndex={-1}
      onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={s.body}>{children}</div>
    </dialog>
  );
}
