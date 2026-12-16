import { NextResponse } from "next/server";
import { DEMO_PHONE, demoUser, newUser } from "@/lib/accounts";
import { body, fail, readUser, startSession } from "@/lib/session";
import { isPhone, phoneDigits } from "@/lib/validate";

/** Demo code from the design. Connect an SMS provider before real use. */
const DEMO_CODE = "482916";

/** Send a code */
export async function POST(req: Request) {
  const { phone = "" } = await body<{ phone: string }>(req);
  if (!isPhone(phone)) return fail("Please enter a valid mobile number.");
  return NextResponse.json({ ok: true, resendIn: 30 });
}
/** Verify a code */
export async function PUT(req: Request) {
  const { phone = "", code = "" } = await body<{ phone: string; code: string }>(req);
  if (!isPhone(phone)) return fail("Please enter a valid mobile number.");
  if (code !== DEMO_CODE) return fail("That code didn't match. Try again.", 401);
  const digits = phoneDigits(phone);
  const saved = await readUser();
  const user = saved?.phone === digits ? saved : digits === DEMO_PHONE ? demoUser() : newUser({ phone: digits });
  await startSession(user);
  return NextResponse.json({ next: user.username ? "/bookings" : "/onboarding/profile" });
}
