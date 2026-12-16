import type { Metadata } from "next";
import { redirect } from "next/navigation";
import BookingsView, { type BookingsShow } from "@/components/bookings/BookingsView";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Bookings" };
const SHOWS: BookingsShow[] = ["details", "decline", "declined", "cancel-all"];
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const user = await currentUser();
  if (!user) redirect("/signin");
  const key = (await searchParams).show;
  const show = SHOWS.find((v) => v === key);
  const bookings = show === "declined" ? user.bookings.map((b) => (b.id === "priya" ? { ...b, status: "declined" as const } : b)) : user.bookings;
  return <BookingsView key={show ?? "all"} initial={bookings} show={show} />;
}
