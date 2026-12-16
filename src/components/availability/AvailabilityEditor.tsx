"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CaretDown, Check, Globe, Plus, Shield, X } from "@phosphor-icons/react";
import { api, message } from "@/lib/client";
import { defaultRules } from "@/lib/seed";
import { at, dayOfMonth, monthShort, slotLabel } from "@/lib/time";
import type { Availability, Booking, DayHours, Slot } from "@/lib/types";
import { NavLink, useShell } from "@/components/dashboard/Shell";
import CheckBox from "./CheckBox";
import CopyPopover from "./CopyPopover";
import { DAYS, endOptions, sortSlots, startOptions, suggest } from "./hours";
import LeaveModal from "./LeaveModal";
import TimeSelect from "./TimeSelect";
import UnavailableModal from "./UnavailableModal";
import s from "./availability.module.css";

export type AvailabilityShow = "add-hours" | "copy" | "copy-again" | "unavailable" | "saving" | "saved" | "leave" | "leave-pricing";

const ZONES = ["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Asia/Singapore (SGT)", "Europe/London (GMT)", "America/New_York (EST)"];
const RULES = [
  { key: "breakMinutes", label: "Break between calls", options: [[0, "None"], [5, "5 min"], [10, "10 min"], [15, "15 min"], [30, "30 min"], [60, "1 hour"]] },
  { key: "noticeHours", label: "Notice before a booking", options: [[2, "2 hours"], [6, "6 hours"], [12, "12 hours"], [24, "24 hours"], [48, "48 hours"]] },
  { key: "aheadDays", label: "Book up to", options: [[7, "7 days ahead"], [14, "14 days ahead"], [30, "30 days ahead"], [60, "60 days ahead"], [90, "90 days ahead"]] },
] as const;

interface Draft extends Slot { day: number; /** Index of the slot being changed; undefined while adding */ index?: number }
const comparable = (a: Availability) => JSON.stringify([a.timezone, a.days, a.rules]);

export default function AvailabilityEditor({ initial, bookings, show }: { initial: Availability; bookings: Booking[]; show?: AvailabilityShow }) {
  const router = useRouter();
  const { user, now, toast, toastOpen, setGuard } = useShell();
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [edit, setEdit] = useState<Draft | null>(show === "add-hours" ? { day: 0, start: 19 * 60, end: 21 * 60 } : null);
  const [copy, setCopy] = useState<number | null>(show === "copy" ? 0 : show === "copy-again" ? 1 : null);
  const [adding, setAdding] = useState(show === "unavailable");
  const [leave, setLeave] = useState<{ target: "page" | "pricing"; href: string } | null>(
    show === "leave" ? { target: "page", href: "/bookings" } : show === "leave-pricing" ? { target: "pricing", href: "/bookings/availability" } : null);
  const [saving, setSaving] = useState(show === "saving");
  const [copied, setCopied] = useState(false);

  const preview = show && show !== "saved" && show !== "unavailable";
  const dirty = comparable(draft) !== comparable(saved);
  const canSave = dirty || !!edit || !!preview;

  useEffect(() => {
    if (show === "saved") toast({ text: "Availability saved · Your booked calls stay as they are", tone: "deep", sticky: true });
  }, [show, toast]);
  useEffect(() => {
    setGuard(dirty || edit ? (href) => { setLeave({ target: "page", href }); return false; } : null);
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => { setGuard(null); window.removeEventListener("beforeunload", warn); };
  }, [dirty, edit, setGuard]);

  const setDay = (i: number, d: DayHours) => setDraft((a) => ({ ...a, days: a.days.map((x, n) => (n === i ? d : x)) }));
  const others = (e: Draft) => draft.days[e.day].slots.filter((_, i) => i !== e.index);
  /** Applies the open inline editor to a set of days */
  const withEdit = (days: DayHours[]) => !edit ? days
    : days.map((d, i) => (i === edit.day ? { enabled: true, slots: sortSlots([...others(edit), { start: edit.start, end: edit.end }]) } : d));
  const confirmEdit = () => { setDraft((a) => ({ ...a, days: withEdit(a.days) })); setEdit(null); };
  const toggleDay = (i: number) => {
    const d = draft.days[i];
    if (edit?.day === i) setEdit(null);
    setDay(i, { enabled: !d.enabled, slots: !d.enabled && !d.slots.length ? [{ start: 600, end: 1080 }] : d.slots });
  };
  const startAdd = (day: number) => {
    const next = suggest(draft.days[day].slots);
    if (next) setEdit({ day, ...next });
    else toast({ text: `${DAYS[day]} is already full`, tone: "deep" });
  };
  const changeStart = (start: number) => edit && setEdit(() => {
    const ends = endOptions(start, others(edit)).filter((o) => !o.used);
    return { ...edit, start, end: ends.some((o) => o.value === edit.end) ? edit.end : (ends.find((o) => o.value === start + 60) ?? ends[0]).value };
  });
  const closeCopy = useCallback(() => setCopy(null), []);

  async function save() {
    const next = { ...draft, days: withEdit(draft.days) };
    setDraft(next);
    setEdit(null);
    setSaving(true);
    try {
      const result = await api<Availability>("availability", "PUT", next);
      setSaved(result);
      setDraft(result);
      toast({ text: "Availability saved · Your booked calls stay as they are", tone: "deep" });
      return true;
    } catch (e) {
      toast({ text: message(e), tone: "deep" });
      return false;
    } finally {
      setSaving(false);
    }
  }
  const finishLeave = (href: string) => { setGuard(null); setLeave(null); router.push(href); };
  async function removeRange(id: string) {
    try {
      const { unavailable } = await api<{ unavailable: Availability["unavailable"] }>(`availability/unavailable?id=${id}`, "DELETE");
      setSaved((a) => ({ ...a, unavailable }));
      setDraft((a) => ({ ...a, unavailable }));
    } catch (e) {
      toast({ text: message(e), tone: "deep" });
    }
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`https://${user.bookingLink}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ text: `Copy this link: ${user.bookingLink}`, tone: "deep" });
    }
  }

  return (
    <>
      <NavLink href="/bookings" className={s.back}><ArrowLeft size={14} />Bookings</NavLink>
      <header className={s.header}>
        <div><h1>Availability</h1><p>Set when people can book you, and what your calls cost.</p></div>
        <div className={s.headActions}>
          <span className={s.zone}><Globe size={16} />
            <select aria-label="Time zone" value={draft.timezone} onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}>
              {ZONES.map((z) => <option key={z}>{z}</option>)}
            </select><CaretDown size={12} /></span>
          <button type="button" className={s.save} data-saving={saving || undefined} disabled={!canSave || saving} onClick={save}>{saving ? "Saving…" : "Save availability"}</button>
        </div>
      </header>

      <div className={s.columns}>
        <section className={s.card} aria-labelledby="weekly">
          <h2 id="weekly">Weekly hours</h2>
          <p className={s.lead}>Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
          <ul className={s.days}>
            {draft.days.map((d, i) => (
              <li key={DAYS[i]} data-off={!d.enabled || undefined}>
                <CheckBox checked={d.enabled} onChange={() => toggleDay(i)} label={DAYS[i]} />
                <div className={s.slots}>
                  {!d.enabled ? <span className={s.unavailable}>Unavailable</span> : <>
                    {d.slots.map((slot, n) => edit?.day === i && edit.index === n ? null : (
                      <button type="button" key={slot.start} className={s.slot} onClick={() => setEdit({ day: i, index: n, ...slot })} aria-label={`Change ${DAYS[i]} ${slotLabel(slot)}`}>{slotLabel(slot)}</button>
                    ))}
                    {edit?.day !== i ? <button type="button" className={s.plus} onClick={() => startAdd(i)} aria-label={`Add hours on ${DAYS[i]}`}><Plus size={12} weight="bold" /></button> : (
                      <div className={s.editor} role="group" aria-label={`${edit.index === undefined ? "Add" : "Change"} ${DAYS[i]} hours`}>
                        <TimeSelect label="Start time" value={edit.start} options={startOptions(others(edit))} onChange={changeStart} startOpen={show === "add-hours"} />
                        <span>–</span>
                        <TimeSelect label="End time" value={edit.end} options={endOptions(edit.start, others(edit))} onChange={(end) => setEdit({ ...edit, end })} />
                        <button type="button" className={s.ok} onClick={confirmEdit} aria-label="Confirm hours"><Check size={14} /></button>
                        <button type="button" className={s.no} aria-label={edit.index === undefined ? "Cancel" : "Remove these hours"}
                          onClick={() => {
                            if (edit.index !== undefined) { const left = others(edit); setDay(i, { enabled: left.length > 0, slots: left }); }
                            setEdit(null);
                          }}><X size={14} /></button>
                      </div>
                    )}
                  </>}
                </div>
                <button type="button" className={s.copyButton} data-on={copy === i || undefined} aria-label={`Copy ${DAYS[i]}'s hours`} aria-expanded={copy === i} onClick={() => setCopy(i)}>Copy</button>
                {copy === i && <CopyPopover from={i} days={draft.days} onClose={closeCopy}
                  onCopy={(to) => { setDraft((a) => ({ ...a, days: a.days.map((x, n) => (to.includes(n) ? { enabled: d.enabled, slots: d.slots.map((v) => ({ ...v })) } : x)) })); setCopy(null); }} />}
              </li>
            ))}
          </ul>
          <p className={s.info}><Shield size={16} />Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</p>
        </section>

        <div className={s.rail}>
          <section className={s.side}>
            <h2>Unavailable days</h2>
            <p>No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
            {draft.unavailable.map((r) => (
              <div key={r.id} className={s.range}>
                <div><span>{monthShort(r.from).toUpperCase()}</span><b>{dayOfMonth(r.from)}{r.to !== r.from && `–${dayOfMonth(r.to)}`}</b></div>
                <div><b>{r.note}</b><span>Unavailable all day</span></div>
                <button type="button" onClick={() => removeRange(r.id)} aria-label={`Remove ${r.note}`}><X size={14} /></button>
              </div>
            ))}
            <button type="button" className={s.add} onClick={() => setAdding(true)}>Add unavailable days</button>
          </section>
          <section className={s.side}>
            <h2>Booking rules</h2>
            <p>Recommended settings — most creators keep these.</p>
            {RULES.map(({ key, label, options }) => (
              <label key={key} className={s.rule}>{label}
                <span><b aria-hidden>{options.find(([v]) => v === draft.rules[key])?.[1]}</b><CaretDown size={12} />
                  <select value={draft.rules[key]} onChange={(e) => setDraft({ ...draft, rules: { ...draft.rules, [key]: +e.target.value } })}>
                    {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select></span>
              </label>
            ))}
            <button type="button" className={s.reset} onClick={() => setDraft({ ...draft, rules: { ...defaultRules } })}>Reset to recommended</button>
          </section>
          <section className={s.side}>
            <h2>Barter collaborations</h2>
            <p>Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
            <p className={s.barter}><i />Available to you — under 10,000 Instagram followers</p>
            <p>AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
          </section>
        </div>
      </div>

      {!toastOpen && (
        <div className={s.pill}>
          <Globe size={16} aria-hidden /><p>Your booking page<b>{user.bookingLink}</b></p>
          <button type="button" onClick={copyLink}>{copied ? "Copied" : "Copy"}</button>
          <a href={`https://${user.bookingLink}`} target="_blank" rel="noreferrer"><ArrowUpRight size={14} />Open</a>
        </div>
      )}
      {adding && <UnavailableModal now={show === "unavailable" ? at("2026-10-12") : now} preset={show === "unavailable"} existing={draft.unavailable} bookings={bookings}
        onClose={() => setAdding(false)}
        onSaved={(unavailable) => { setSaved((a) => ({ ...a, unavailable })); setDraft((a) => ({ ...a, unavailable })); setAdding(false); toast({ text: "Unavailable days added", tone: "deep" }); }} />}
      {leave && <LeaveModal target={leave.target} busy={saving} onStay={() => setLeave(null)} onDiscard={() => finishLeave(leave.href)}
        onSave={async () => { if (await save()) finishLeave(leave.href); else setLeave(null); }} />}
    </>
  );
}
