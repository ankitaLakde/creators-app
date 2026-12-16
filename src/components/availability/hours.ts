import type { DayHours, Slot } from "@/lib/types";

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const STEP = 30;
const LAST = 23 * 60 + 30;

export const sortSlots = (slots: Slot[]) => [...slots].sort((a, b) => a.start - b.start);
export const sameHours = (a: DayHours, b: DayHours) =>
  a.enabled === b.enabled && JSON.stringify(sortSlots(a.slots)) === JSON.stringify(sortSlots(b.slots));

export interface TimeOption { value: number; used: boolean }
const steps = (from: number) => Array.from({ length: Math.max(0, (LAST - from) / STEP + 1) }, (_, i) => from + i * STEP);

/** Start times; anything touching existing hours is greyed out. */
export const startOptions = (others: Slot[]): TimeOption[] =>
  steps(0).slice(0, -1).map((value) => ({ value, used: others.some((s) => value >= s.start && value <= s.end) }));

/** End times after `start`, up to the next block of hours. */
export function endOptions(start: number, others: Slot[]): TimeOption[] {
  const next = Math.min(...others.filter((s) => s.start > start).map((s) => s.start), LAST + STEP);
  return steps(start + STEP).map((value) => ({ value, used: value >= next }));
}
/** Suggests two hours, starting an hour after the last block (or the first free gap). */
export function suggest(others: Slot[]): Slot | null {
  const lastEnd = Math.max(...others.map((s) => s.end), 9 * 60);
  const options = startOptions(others);
  const start = (options.find((o) => !o.used && o.value >= lastEnd + 60) ?? options.find((o) => !o.used))?.value;
  if (start === undefined) return null;
  const ends = endOptions(start, others).filter((o) => !o.used);
  const end = (ends.find((o) => o.value === start + 120) ?? ends.at(-1))?.value;
  return end === undefined ? null : { start, end };
}
export const listDays = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
