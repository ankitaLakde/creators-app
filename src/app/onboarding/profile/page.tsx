import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ProfileForm, { type ProfilePreset } from "@/components/onboarding/ProfileForm";
import { toPublic } from "@/lib/accounts";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Complete your profile" };

const PRESETS: Record<string, ProfilePreset> = {
  filled: { filled: true },
  "photo-required": { filled: true, photoError: "A profile photo is required" },
  "too-large": { filled: true, photoError: "This file is too large. Please use a PNG or JPG under 5MB." },
  taken: { filled: true, taken: ["aanya.kapoor", "aanya_k", "itsaanya"] },
  crop: { filled: true, crop: "/images/profile-cover.jpg" },
  "upload-failed": { filled: true, failed: true },
  photo: { filled: true, photo: "/images/maya.jpg" },
};

export default async function Page({ searchParams }: PageProps<"/onboarding/profile">) {
  const user = await currentUser();
  if (!user) redirect("/signin");
  const { show } = await searchParams;
  const key = typeof show === "string" ? show : "";
  const view = key === "empty" ? { ...toPublic(user), firstName: "", lastName: "", username: "" } : toPublic(user);
  return <ProfileForm key={key} user={view} preset={PRESETS[key]} />;
}
