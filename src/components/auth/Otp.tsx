"use client";
import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import s from "./auth.module.css";

const LENGTH = 6;

export default function Otp({ value, onChange, invalid }: { value: string; onChange: (v: string) => void; invalid?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const focus = (i: number) => box.current?.querySelectorAll("input")[Math.min(Math.max(i, 0), LENGTH - 1)]?.focus();

  // Focus moves before React re-renders, so handlers read the length from here
  const length = useRef(value.length);
  const set = (v: string) => { length.current = v.length; onChange(v); };

  const type = (i: number, text: string) => {
    const digits = text.replace(/\D/g, "");
    if (!digits) return;
    // One digit replaces this box; autofill or paste fills the rest
    const next = digits.length > 1 && !value[i] ? value.slice(0, i) + digits : value.slice(0, i) + digits.slice(-1) + value.slice(i + 1);
    set(next.slice(0, LENGTH));
    focus(digits.length > 1 && !value[i] ? next.length : i + 1);
  };
  const key = (i: number, e: KeyboardEvent) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const at = value[i] ? i : i - 1;
      if (at >= 0) set(value.slice(0, at) + value.slice(at + 1));
      focus(at);
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  };
  const paste = (e: ClipboardEvent) => {
    e.preventDefault();
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LENGTH);
    if (digits) { set(digits); focus(digits.length); }
  };
  useEffect(() => { length.current = value.length; }, [value]);

  return (
    <div ref={box} className={s.otp} role="group" aria-label="6-digit code" onPaste={paste}>
      {Array.from({ length: LENGTH }, (_, i) => (
        <input key={i} inputMode="numeric" autoComplete={i ? "off" : "one-time-code"} aria-label={`Digit ${i + 1}`} aria-invalid={invalid || undefined}
          value={value[i] ?? ""} onChange={(e) => type(i, e.target.value)} onKeyDown={(e) => key(i, e)}
          onFocus={(e) => { if (i > length.current) focus(length.current); else e.target.select(); }} />
      ))}
    </div>
  );
}
