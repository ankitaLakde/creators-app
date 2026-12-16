import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "@fontsource-variable/figtree";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/urbanist";
import WebsiteBuilder from "@/components/onboarding/WebsiteBuilder";
import { toPublic } from "@/lib/accounts";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your website" };

export default async function Page() {
  const user = await currentUser();
  if (!user) redirect("/signin");
  if (!user.username) redirect("/onboarding/profile");
  return <WebsiteBuilder username={user.username} website={toPublic(user).website} />;
}
