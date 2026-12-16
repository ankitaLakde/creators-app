import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AvailabilityEditor, { type AvailabilityShow } from "@/components/availability/AvailabilityEditor";
import { currentUser } from "@/lib/session";
import type { Availability } from "@/lib/types";

export const metadata: Metadata = { title: "Availability" };
const SHOWS: AvailabilityShow[] = ["add-hours", "copy", "copy-again", "unavailable", "saving", "saved", "leave", "leave-pricing"];
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Two frames in Figma show hours that differ from the default ones. */
function hoursFor(show: AvailabilityShow | undefined, a: Availability): Availability {
  if (show === "copy-again") return { ...a, days: a.days.map((d, i) => (i < 5 ? a.days[0] : d)) };
  if (show === "saving" || show === "saved")
    return { ...a, days: a.days.map((d, i) => (i === 2 ? { enabled: true, slots: [{ start: 600, end: 840 }] } : i === 3 ? { enabled: true, slots: [{ start: 660, end: 780 }] } : d)) };
  return a;
}

export default async function Page({ searchParams }: Props) {
  const user = await currentUser();
  if (!user) redirect("/signin");
  const key = (await searchParams).show;
  const show = SHOWS.find((v) => v === key);
  return <AvailabilityEditor key={show ?? "edit"} initial={hoursFor(show, user.availability)} bookings={user.bookings} show={show} />;
}
