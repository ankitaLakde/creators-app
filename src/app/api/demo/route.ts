import { NextResponse } from "next/server";
import { demoUser } from "@/lib/accounts";
import { startSession } from "@/lib/session";

/**
 * Review helper used by /screens: signs in the demo creator with fresh data and
 * opens one design state. Set DEMO_MODE=off to remove it.
 */
export async function GET(req: Request) {
  if (process.env.DEMO_MODE === "off") return new NextResponse(null, { status: 404 });
  const to = new URL(req.url).searchParams.get("to") ?? "/bookings";
  await startSession(demoUser());
  return new NextResponse(null, { status: 307, headers: { Location: /^\/(?![/\\])/.test(to) ? to : "/bookings" } });
}
