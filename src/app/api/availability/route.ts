import { NextResponse } from "next/server";
import { body, fail, withUser, writeUser } from "@/lib/session";
import type { Availability, DayHours } from "@/lib/types";

export const GET = withUser((user) => NextResponse.json(user.availability));

function validDay(d: DayHours) {
  if (typeof d?.enabled !== "boolean" || !Array.isArray(d.slots) || d.slots.length > 8) return false;
  const s = [...d.slots].sort((a, b) => a.start - b.start);
  return s.every((x, i) =>
    Number.isInteger(x.start) && Number.isInteger(x.end) && x.start >= 0 && x.end <= 1440 && x.start < x.end && (!i || s[i - 1].end <= x.start));
}

export const PUT = withUser(async (user, req) => {
  const b = await body<Availability>(req);
  if (!Array.isArray(b.days) || b.days.length !== 7 || !b.days.every(validDay)) return fail("Some hours overlap or end before they start.");
  const r = b.rules;
  if (!r || ![r.breakMinutes, r.noticeHours, r.aheadDays].every((n) => Number.isInteger(n) && n >= 0 && n <= 365)) return fail("Check your booking rules.");
  user.availability = {
    ...user.availability,
    timezone: String(b.timezone ?? user.availability.timezone).slice(0, 60),
    days: b.days.map((d) => ({ enabled: d.enabled, slots: d.slots.map(({ start, end }) => ({ start, end })) })),
    rules: { breakMinutes: r.breakMinutes, noticeHours: r.noticeHours, aheadDays: r.aheadDays },
  };
  await writeUser(user);
  return NextResponse.json(user.availability);
});
