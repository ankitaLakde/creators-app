import type { Metadata } from "next";
import Skeleton from "@/components/dashboard/Skeleton";

export const metadata: Metadata = { title: "Past calls" };

export default function Page() {
  return <Skeleton title="Past calls" text="Your booking history will appear here." />;
}
