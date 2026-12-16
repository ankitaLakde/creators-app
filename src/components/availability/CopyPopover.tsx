"use client";
import { useEffect, useRef, useState } from "react";
import { slotLabel } from "@/lib/time";
import type { DayHours } from "@/lib/types";
import Button from "@/components/ui/Button";
import CheckBox from "./CheckBox";
import { DAYS, listDays, sameHours } from "./hours";
import s from "./availability.module.css";

interface Props { from: number; days: DayHours[]; onClose: () => void; onCopy: (targets: number[]) => void }

export default function CopyPopover({ from, days, onClose, onCopy }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const source = days[from];
  const others = DAYS.map((_, i) => i).filter((i) => i !== from);
  const same = others.filter((i) => sameHours(days[i], source));
  const free = others.filter((i) => !same.includes(i));
  const [picked, setPicked] = useState<number[]>(() => {
    const weekdays = free.filter((i) => i < 5);
    return weekdays.length ? weekdays : free.filter((i) => days[i].enabled).slice(0, 1);
  });

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && onClose();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [onClose]);

  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  return (
    <div ref={root} className={s.copy} role="dialog" aria-label={`Copy ${DAYS[from]}'s hours`} tabIndex={-1}>
      <h3>Copy {DAYS[from]}’s hours to</h3>
      <p>{source.enabled && source.slots.length ? source.slots.map(slotLabel).join(", ") : "Unavailable"}</p>
      {same.length > 0 && <p className={s.same}>{listDays(same.map((i) => DAYS[i].slice(0, 3)))} already {same.length > 1 ? "have" : "has"} these hours — nothing to copy there.</p>}
      <ul>
        {others.map((i) => {
          const off = same.includes(i);
          return (
            <li key={i} data-off={off || undefined}>
              <CheckBox small checked={off || picked.includes(i)} disabled={off} onChange={() => toggle(i)} label={DAYS[i]} />
              {off ? <small>Same hours</small> : !days[i].enabled && source.enabled && <small>Turns it on</small>}
            </li>
          );
        })}
      </ul>
      <p className={s.copyNote}>Replaces the hours on the days you pick.</p>
      <footer>
        <Button size="sm" onClick={onClose}>Cancel</Button>
        <Button size="sm" tone="dark" disabled={!picked.length} onClick={() => onCopy(picked)}>
          {picked.length === 1 ? `Copy to ${DAYS[picked[0]]}` : `Copy to ${picked.length} days`}
        </Button>
      </footer>
    </div>
  );
}
