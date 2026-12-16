import { NextResponse } from "next/server";
import { body, fail, withUser, writeUser } from "@/lib/session";

type Ctx = { params: Promise<{ id: string }> };
type Action = { action: "accept" | "decline" | "undo"; reason?: string; message?: string; sendLink?: boolean };

export const PATCH = withUser<Ctx>(async (user, req, { params }) => {
  const { id } = await params;
  const booking = user.bookings.find((b) => b.id === id);
  if (!booking) return fail("We couldn't find that request.", 404);
  const { action, message = "" } = await body<Action>(req);

  if (action === "undo" && booking.status === "declined") booking.status = "pending";
  else if (booking.status !== "pending") return fail("This request was already answered.", 409);
  else if (action === "accept") booking.status = "upcoming";
  else if (action === "decline") {
    if (String(message).length > 300) return fail("Keep the message under 300 characters.");
    // Refund and notify the fan here once payments and messaging are connected
    booking.status = "declined";
  } else return fail("Unknown action.");

  await writeUser(user);
  return NextResponse.json({ bookings: user.bookings });
});
