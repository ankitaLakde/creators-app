import type { Metadata } from "next";
import AuthFlow, { type AuthPreset } from "@/components/auth/AuthFlow";

export const metadata: Metadata = {
  title: "Sign in or sign up",
  description: "Sign in to Creators.app or create your creator account with email or mobile number.",
  alternates: { canonical: "/signin" },
};

const aanya = "aanya@example.com";
const fresh = "new.creator@example.com";
const phone = "+91 98765 43210";
/** Every state drawn in Figma, reachable with ?show=<name> (see /screens). */
const PRESETS: Record<string, AuthPreset> = {
  "email-filled": { step: "email", email: aanya },
  "bad-email": { step: "email", email: "aanya.kapoor", error: "Please enter a valid email address." },
  password: { step: "password", email: aanya },
  "password-filled": { step: "password", email: aanya, password: "password" },
  "wrong-password": { step: "password", email: aanya, password: "password", error: "Incorrect password. Try again or reset it." },
  create: { step: "create", email: fresh },
  "create-filled": { step: "create", email: fresh, password: "Pass@123" },
  weak: { step: "create", email: fresh, password: "weak123", error: "Password must be 8+ characters and include a letter, a number, and a symbol." },
  reset: { step: "reset", email: aanya },
  inbox: { step: "inbox", email: aanya },
  phone: { step: "phone" },
  "phone-filled": { step: "phone", phone },
  otp: { step: "otp", phone },
  "otp-filled": { step: "otp", phone, code: "482916" },
  "otp-error": { step: "otp", phone, code: "482916", error: "That code didn't match. Try again." },
};

export default async function Page({ searchParams }: PageProps<"/signin">) {
  const { show } = await searchParams;
  const key = typeof show === "string" ? show : "";
  return <AuthFlow key={key} preset={PRESETS[key] ?? { step: "email" }} />;
}
