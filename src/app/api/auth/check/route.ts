import { NextResponse } from "next/server";
import { DEMO_EMAIL } from "@/lib/accounts";
import { body, fail, readUser } from "@/lib/session";
import { isEmail } from "@/lib/validate";

/** Decides between "Enter your password" and "Create a password". */
export async function POST(req: Request) {
  const { email = "" } = await body<{ email: string }>(req);
  if (!isEmail(email)) return fail("Please enter a valid email address.");
  const value = email.trim().toLowerCase();
  return NextResponse.json({ exists: value === DEMO_EMAIL || (await readUser())?.email === value });
}
