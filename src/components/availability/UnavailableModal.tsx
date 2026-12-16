"use client";
import { useState, type FormEvent } from "react";
import { Calendar, CaretLeft, CaretRight, Warning, X } from "@phosphor-icons/react";
import { api, message } from "@/lib/client";
import { at, bookingLabels, DAY, dayOfMonth, daysBetween, iso, MONTHS, monthShort, shortDate } from "@/lib/time";
import type { Booking, UnavailableRange } from "@/lib/types";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import s from "./unavailable.module.css";

interface Props { now: number; existing: UnavailableRange[]; bookings: Booking[]; preset?: boolean; onClose: () => void; onSaved: (list: UnavailableRange[]) => void }

export default function UnavailableModal({ now, existing, bookings, preset, onClose, onSaved }: Props) {
  const today = iso(now);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [from, setFrom] = useState(preset ? "2026-10-20" : "");
  const [to, setTo] = useState(preset ? "2026-10-22" : "");
  const [note, setNote] = useState(preset ? "Goa shoot" : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [y, m] = month.split("-").map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
  const shift = (n: number) => setMonth(iso(Date.UTC(y, m - 1 + n, 1)).slice(0, 7));
  const blocked = (d: string) => existing.some((r) => d >= r.from && d <= r.to);
  const end = to || from;

  function pick(d: string) {
    setError("");
    if (!from || to || d < from) { setFrom(d); setTo(""); return; }
    for (let t = at(from); t <= at(d); t += DAY) if (blocked(iso(t))) { setFrom(d); setTo(""); return; }
    setTo(d);
  }
  const taken = existing.filter((r) => r.from.startsWith(month) || r.to.startsWith(month));
  const clashes = from ? bookings.filter((b) => b.status === "upcoming" && b.start.slice(0, 10) >= from && b.start.slice(0, 10) <= end) : [];
  const count = from ? daysBetween(from, end) : 0;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!from || busy) return;
    setBusy(true);
    try {
      onSaved((await api<{ unavailable: UnavailableRange[] }>("availability/unavailable", "POST", { from, to: end, note })).unavailable);
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }
  return (
    <Modal label="Add unavailable days" onClose={onClose}>
      <form className={s.form} onSubmit={submit}>
        <button type="button" className={s.x} onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h2>Add unavailable days</h2>
        <p className={s.sub}>Pick the days you’re not available. No one can book you on these days.</p>
        <div className={s.calendar}>
          <header>
            <button type="button" onClick={() => shift(-1)} disabled={month <= today.slice(0, 7)} aria-label="Previous month"><CaretLeft size={16} /></button>
            <h3 aria-live="polite">{MONTHS[m - 1]} {y}</h3>
            <button type="button" onClick={() => shift(1)} aria-label="Next month"><CaretRight size={16} /></button>
          </header>
          <div className={s.grid}>
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} className={s.wd}>{d}</span>)}
            {days.map((d, i) => {
              const past = d < today, busyDay = blocked(d);
              const edge = d === from || d === to;
              return (
                <button key={d} type="button" style={i ? undefined : { gridColumnStart: lead + 1 }} disabled={past || busyDay}
                  data-past={past || undefined} data-edge={edge || undefined} data-mid={(!edge && !!from && d > from && d < end) || undefined}
                  data-first={(d === from && count > 1) || undefined} data-last={(d === to && count > 1) || undefined}
                  aria-pressed={!!from && d >= from && d <= end} aria-label={shortDate(d)} onClick={() => pick(d)}>{dayOfMonth(d)}</button>
              );
            })}
          </div>
          <p>{taken.map((r) => `${monthShort(r.from)} ${dayOfMonth(r.from)}${r.to === r.from ? "" : `–${r.from.slice(0, 7) === r.to.slice(0, 7) ? "" : `${monthShort(r.to)} `}${dayOfMonth(r.to)}`} is already unavailable (${r.note})`).join(" · ") || "Pick one day, or a first and last day."}</p>
        </div>
        <p className={s.range} role="status"><Calendar size={16} />{from ? `${shortDate(from)}${count > 1 ? ` – ${shortDate(end)}` : ""} · ${count} day${count > 1 ? "s" : ""} unavailable` : "No days picked yet"}</p>
        <label className={s.note}>Note for yourself (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={60} placeholder="e.g. Travelling" /></label>
        {clashes.length > 0 && (
          <div className={s.warn}>
            <h3><Warning size={16} />{clashes.length} booked call{clashes.length > 1 ? "s fall" : " falls"} on these days</h3>
            <ul>{clashes.map((b) => { const l = bookingLabels(b); return <li key={b.id}><b>{b.name}</b> {l.date} · {l.startTime} · {b.type}</li>; })}</ul>
            <p>These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</p>
          </div>
        )}
        {error && <p className={s.error} role="alert">{error}</p>}
        <footer><Button onClick={onClose}>Cancel</Button><Button type="submit" tone="dark" disabled={!from || busy}>{busy ? "Adding…" : "Add unavailable days"}</Button></footer>
      </form>
    </Modal>
  );
}
