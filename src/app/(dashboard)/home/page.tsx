import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Skeleton from "@/components/dashboard/Skeleton";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Home" };

export default async function Page() {
  const user = await currentUser();
  if (!user) redirect("/signin");
  return <Skeleton title={`Good afternoon, ${user.firstName}`} text="Here’s what’s happening with your page today." />;
}
