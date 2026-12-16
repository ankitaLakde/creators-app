import { NextResponse } from "next/server";
import { DEMO_EMAIL, newUser } from "@/lib/accounts";
import { body, fail, readUser, startSession } from "@/lib/session";
import { isEmail, isStrongPassword } from "@/lib/validate";

export async function POST(req: Request) {
  const { email = "", password = "" } = await body<{ email: string; password: string }>(req);
  if (!isEmail(email)) return fail("Please enter a valid email address.");
  if (!isStrongPassword(password)) return fail("Password must be 8+ characters and include a letter, a number, and a symbol.");
  const value = email.trim().toLowerCase();
  if (value === DEMO_EMAIL || (await readUser())?.email === value) return fail("An account with this email already exists.", 409);
  await startSession(newUser({ email, password }));
  return NextResponse.json({ next: "/onboarding/profile" }, { status: 201 });
}
