import { NextResponse } from "next/server";
import { withUser, writeUser } from "@/lib/session";

export const GET = withUser((user) => NextResponse.json({ bookings: user.bookings }));

/** "Cancel all upcoming calls" */
export const DELETE = withUser(async (user) => {
  for (const b of user.bookings) if (b.status === "upcoming") b.status = "cancelled";
  await writeUser(user);
  return NextResponse.json({ bookings: user.bookings });
});
