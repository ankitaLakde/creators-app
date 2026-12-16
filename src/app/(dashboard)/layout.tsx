import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Shell from "@/components/dashboard/Shell";
import { toPublic } from "@/lib/accounts";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/signin");
  if (!user.username) redirect("/onboarding/profile");
  return <Shell user={toPublic(user)} bookings={user.bookings}>{children}</Shell>;
}
