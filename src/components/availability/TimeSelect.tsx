"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { CaretDown, Check } from "@phosphor-icons/react";
import { clock } from "@/lib/time";
import type { TimeOption } from "./hours";
import s from "./availability.module.css";

interface Props { label: string; value: number; options: TimeOption[]; onChange: (v: number) => void; startOpen?: boolean }

export default function TimeSelect({ label, value, options, onChange, startOpen }: Props) {
  const [open, setOpen] = useState(!!startOpen);
  const [active, setActive] = useState(value);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    // Two options above the current time stay visible, as in the design
    const i = options.findIndex((o) => o.value === value);
    if (list.current) list.current.scrollTop = Math.max(0, i - 2) * 33;
    return () => document.removeEventListener("pointerdown", away);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const choose = (v: number) => { onChange(v); setOpen(false); };
  const step = (dir: 1 | -1) => {
    const free = options.filter((o) => !o.used);
    const i = free.findIndex((o) => o.value === active);
    const next = free[Math.min(Math.max(i + dir, 0), free.length - 1)];
    if (!next) return;
    setActive(next.value);
    document.getElementById(`${id}-${next.value}`)?.scrollIntoView({ block: "nearest" });
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (open) step(e.key === "ArrowDown" ? 1 : -1);
      else { setActive(value); setOpen(true); }
    } else if (open && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); choose(active); }
    else if (open && e.key === "Escape") { e.stopPropagation(); setOpen(false); }
  };
  return (
    <div ref={root} className={s.time} onKeyDown={key}>
      <button type="button" role="combobox" aria-label={label} aria-expanded={open} aria-controls={`${id}-list`} aria-haspopup="listbox"
        aria-activedescendant={open ? `${id}-${active}` : undefined} onClick={() => { setActive(value); setOpen(!open); }}>
        {clock(value)}<CaretDown size={12} />
      </button>
      {open && (
        <div className={s.timeMenu}>
          <ul ref={list} role="listbox" id={`${id}-list`} aria-label={label}>
            {options.map((o) => (
              <li key={o.value} id={`${id}-${o.value}`} role="option" aria-selected={o.value === value} aria-disabled={o.used || undefined}
                data-active={o.value === active || undefined} onClick={() => !o.used && choose(o.value)}>
                {clock(o.value)}{o.used ? <small>In use</small> : o.value === value && <Check size={14} />}
              </li>
            ))}
          </ul>
          <p>Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  );
}
