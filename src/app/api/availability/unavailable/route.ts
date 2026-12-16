import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { body, fail, withUser, writeUser } from "@/lib/session";
import type { UnavailableRange } from "@/lib/types";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const POST = withUser(async (user, req) => {
  const { from = "", to = "", note = "" } = await body<UnavailableRange>(req);
  if (!DATE.test(from) || !DATE.test(to) || from > to) return fail("Pick a start and end day.");
  const list = user.availability.unavailable;
  if (list.some((r) => from <= r.to && to >= r.from)) return fail("Some of these days are already unavailable.", 409);
  if (list.length >= 12) return fail("You can block up to 12 date ranges.");
  list.push({ id: randomUUID().slice(0, 8), from, to, note: String(note).trim().slice(0, 60) || "Unavailable" });
  list.sort((a, b) => a.from.localeCompare(b.from));
  await writeUser(user);
  return NextResponse.json({ unavailable: list }, { status: 201 });
});

export const DELETE = withUser(async (user, req) => {
  const id = new URL(req.url).searchParams.get("id");
  user.availability.unavailable = user.availability.unavailable.filter((r) => r.id !== id);
  await writeUser(user);
  return NextResponse.json({ unavailable: user.availability.unavailable });
});
