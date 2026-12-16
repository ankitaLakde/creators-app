import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { seedBookings } from "./seed";
import type { BookingStatus, User } from "./types";

/*
 * Storage for the assignment: one creator per browser, kept in an encrypted,
 * httpOnly cookie. It needs no database and behaves the same on every serverless
 * instance. To use a real database, reimplement readUser/writeUser below.
 */
const SESSION = "creators_session";
const DATA = "creators_data";
const DAY = 60 * 60 * 24;

function key() {
  const secret = process.env.SESSION_SECRET ?? process.env.VERCEL_PROJECT_ID ?? "local-development-only";
  return createHash("sha256").update(secret).digest();
}
function seal(value: unknown) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(deflateRawSync(JSON.stringify(value))), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString("base64url");
}
function open<T>(raw?: string): T | null {
  if (!raw) return null;
  try {
    const b = Buffer.from(raw, "base64url");
    const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(inflateRawSync(Buffer.concat([d.update(b.subarray(28)), d.final()])).toString());
  } catch {
    return null; // tampered with, or sealed with an older secret
  }
}
const put = async (name: string, value: string, days: number) =>
  (await cookies()).set(name, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(process.env.VERCEL) || process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: days * DAY,
  });

/** Bookings are seeded, so only their statuses need storing. */
type Stored = Omit<User, "bookings"> & { statuses: Record<string, BookingStatus> };

export async function readUser(): Promise<User | null> {
  const stored = open<Stored>((await cookies()).get(DATA)?.value);
  if (!stored) return null;
  const { statuses, ...user } = stored;
  return { ...user, bookings: seedBookings().map((b) => ({ ...b, status: statuses[b.id] ?? b.status })) };
}
export async function writeUser({ bookings, ...user }: User) {
  const statuses = Object.fromEntries(bookings.map((b) => [b.id, b.status]));
  const value = seal({ ...user, statuses } satisfies Stored);
  if (value.length > 3900) throw new Error("Too much data for a cookie");
  await put(DATA, value, 30);
}
export async function startSession(user: User) {
  await writeUser(user);
  await put(SESSION, seal({ id: user.id, exp: Date.now() + 7 * DAY * 1000 }), 7);
}
export async function endSession() {
  (await cookies()).delete(SESSION);
}
export async function currentUser(): Promise<User | null> {
  const session = open<{ id: string; exp: number }>((await cookies()).get(SESSION)?.value);
  if (!session || session.exp < Date.now()) return null;
  const user = await readUser();
  return user?.id === session.id ? user : null;
}

export const fail = (error: string, status = 400, extra: object = {}) =>
  NextResponse.json({ error, ...extra }, { status });

type Handler<C> = (user: User, req: Request, ctx: C) => Promise<Response> | Response;
/** Wraps a route handler so it only runs for a signed-in creator. */
export const withUser = <C = unknown>(handler: Handler<C>) => async (req: Request, ctx: C) => {
  const user = await currentUser();
  return user ? handler(user, req, ctx) : fail("Please sign in again.", 401);
};
export async function body<T>(req: Request): Promise<Partial<T>> {
  try {
    const v = await req.json();
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}
