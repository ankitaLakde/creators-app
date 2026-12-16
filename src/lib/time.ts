import type { Booking, Slot } from "./types";

/*
 * The design is set on Mon 5 Oct 2026. Bookings are seeded around that day, so
 * the app runs on a demo clock. Replace `demoNow` with `Date.now()` once real
 * bookings are connected; everything else is derived from it.
 */
export type CallState = "default" | "reminder" | "soon" | "live";
const CLOCK: Record<CallState, string> = {
  default: "2026-10-05T13:45",
  reminder: "2026-10-05T15:50",
  soon: "2026-10-05T15:52",
  live: "2026-10-05T16:02",
};
/** Wall-clock strings are parsed as UTC so server and browser always agree. */
export const at = (s: string) => Date.parse(`${s.length === 10 ? `${s}T00:00` : s}:00Z`);
export const demoNow = (state: CallState = "default") => at(CLOCK[state]);
export const isCallState = (v: unknown): v is CallState => typeof v === "string" && v in CLOCK;

const MIN = 60_000;
export const DAY = 86_400_000;
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const mon = (i: number) => MONTHS[i].slice(0, 3);

export const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

export function clock(mins: number, suffix = true) {
  const h = Math.floor(mins / 60) % 24;
  const label = `${h % 12 || 12}:${String(mins % 60).padStart(2, "0")}`;
  return suffix ? `${label} ${h < 12 ? "AM" : "PM"}` : label;
}
/** "10:00 AM – 1:00 PM" but "3:00 – 6:00 PM" when both halves match */
export function slotLabel({ start, end }: Slot) {
  return `${clock(start, start < 720 !== end < 720)} – ${clock(end)}`;
}
const minsOfDay = (t: number) => Math.floor((t % DAY) / MIN);

export function bookingLabels(b: Booking) {
  const t = at(b.start);
  const d = new Date(t);
  const start = minsOfDay(t);
  return {
    weekday: WD[d.getUTCDay()].toUpperCase(),
    day: d.getUTCDate(),
    date: `${WD[d.getUTCDay()]}, ${mon(d.getUTCMonth())} ${d.getUTCDate()}`,
    time: slotLabel({ start, end: start + b.minutes }),
    startTime: clock(start),
    opensAt: clock(start - 10),
  };
}
export const shortDate = (s: string, weekday = true) => {
  const d = new Date(at(s));
  return `${weekday ? `${WD[d.getUTCDay()]}, ` : ""}${mon(d.getUTCMonth())} ${d.getUTCDate()}`;
};
export const monthShort = (s: string) => mon(new Date(at(s)).getUTCMonth());
export const dayOfMonth = (s: string) => new Date(at(s)).getUTCDate();
export const daysBetween = (a: string, b: string) => Math.round((at(b) - at(a)) / DAY) + 1;

export function duration(ms: number) {
  const m = Math.max(0, Math.round(ms / MIN));
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`;
}
export const hoursLeft = (until: string, now: number) => Math.max(0, Math.round((at(until) - now) / (60 * MIN)));

/** A call can be joined from 10 minutes before it starts until it ends. */
export function callPhase(b: Booking, now: number): "later" | "soon" | "live" | "ended" {
  const s = at(b.start);
  if (now >= s + b.minutes * MIN) return "ended";
  if (now >= s) return "live";
  return s - now <= 10 * MIN ? "soon" : "later";
}
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
