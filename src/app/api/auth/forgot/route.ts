import { NextResponse } from "next/server";
import { body, fail } from "@/lib/session";
import { isEmail } from "@/lib/validate";

/** Connect an email provider here. The reply never reveals whether the account exists. */
export async function POST(req: Request) {
  const { email = "" } = await body<{ email: string }>(req);
  if (!isEmail(email)) return fail("Please enter a valid email address.");
  return NextResponse.json({ ok: true });
}
