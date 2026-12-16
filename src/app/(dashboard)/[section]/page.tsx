import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Skeleton from "@/components/dashboard/Skeleton";

/** Sidebar pages with no design in the file; they reuse the drawn placeholder. */
const SECTIONS: Record<string, string> = {
  messages: "Messages",
  analytics: "Analytics",
  brands: "Brands & Work",
  automation: "DM Automation",
  scheduling: "Scheduling Posts",
  wallet: "Wallet & Earnings",
  learn: "Learn & Earn",
};
type Props = { params: Promise<{ section: string }> };
const title = (key: string) => (Object.hasOwn(SECTIONS, key) ? SECTIONS[key] : undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: title((await params).section) ?? "Not found" };
}
export default async function Page({ params }: Props) {
  const name = title((await params).section);
  if (!name) notFound();
  return <Skeleton title={name} text="This section is coming soon." />;
}
