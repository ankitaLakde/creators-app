import { NextResponse } from "next/server";
import { checkPassword, DEMO_EMAIL, demoUser } from "@/lib/accounts";
import { body, fail, readUser, startSession } from "@/lib/session";

export async function POST(req: Request) {
  const { email = "", password = "" } = await body<{ email: string; password: string }>(req);
  const value = email.trim().toLowerCase();
  const saved = await readUser();
  const user = saved?.email === value ? saved : value === DEMO_EMAIL ? demoUser() : null;
  if (!user || !checkPassword(password, user.passwordHash)) return fail("Incorrect password. Try again or reset it.", 401);
  await startSession(user);
  return NextResponse.json({ next: user.username ? "/bookings" : "/onboarding/profile" });
}
