import type { Metadata } from "next";
import { notFound } from "next/navigation";
import s from "./screens.module.css";

export const metadata: Metadata = { title: "All screens", robots: { index: false } };

const demo = (to: string) => `/api/demo?to=${encodeURIComponent(to)}`;
const signin = (v: string) => `/signin?show=${v}`;
const profile = (v: string) => demo(`/onboarding/profile?show=${v}`);
const avail = (v: string) => demo(`/bookings/availability?show=${v}`);

const GROUPS: [string, [string, string][]][] = [
  ["Creator registration & login", [
    ["Landing page", "/"], ["Sign in or sign up", "/signin"], ["Sign in, email filled", signin("email-filled")],
    ["Existing account, password", signin("password")], ["Existing account, filled", signin("password-filled")],
    ["New account, create password", signin("create")], ["New account, filled", signin("create-filled")],
    ["Forgot password", signin("reset")], ["Check your inbox", signin("inbox")],
    ["Sign in via phone", signin("phone")], ["Phone, filled", signin("phone-filled")],
    ["OTP verification", signin("otp")], ["OTP, filled", signin("otp-filled")],
    ["Complete your profile", profile("empty")], ["Profile, filled", profile("filled")], ["Crop photo", profile("crop")],
    ["Profile with photo", profile("photo")], ["Your website", demo("/onboarding/website")],
  ]],
  ["Fallback states", [
    ["No profile photo", profile("photo-required")], ["Image too large", profile("too-large")], ["Upload failed", profile("upload-failed")],
    ["Weak password", signin("weak")], ["Incorrect password", signin("wrong-password")], ["Incorrect code", signin("otp-error")],
    ["Username taken", profile("taken")], ["Invalid email", signin("bad-email")],
  ]],
  ["Availability", [
    ["First-time intro", demo("/bookings/setup")], ["Availability", demo("/bookings/availability")], ["Add hours", avail("add-hours")],
    ["Copy hours", avail("copy")], ["Copy again", avail("copy-again")], ["Add unavailable days", avail("unavailable")],
    ["Saving", avail("saving")], ["Saved", avail("saved")], ["Leave without saving", avail("leave")], ["Switch to Pricing", avail("leave-pricing")],
  ]],
  ["Bookings", [
    ["Bookings", demo("/bookings")], ["Join window open", demo("/bookings?state=soon")], ["Call has started", demo("/bookings?state=live")],
    ["View details", demo("/bookings?show=details")], ["Decline request", demo("/bookings?show=decline")], ["After decline", demo("/bookings?show=declined")],
    ["Cancel all calls", demo("/bookings?show=cancel-all")], ["Upcoming call notification", demo("/home?state=reminder")], ["Call started notification", demo("/home?state=live")],
  ]],
];

export default function Page() {
  if (process.env.DEMO_MODE === "off") notFound();
  return (
    <main className={s.page}>
      <h1>All screens</h1>
      <p>Each link opens one frame from the Figma file. Dashboard links sign in the demo creator and reset its data.</p>
      {GROUPS.map(([title, links]) => (
        <section key={title}><h2>{title}</h2>
          {/* Plain anchors: these routes set cookies, so they must not be prefetched */}
          <ul>{links.map(([name, href]) => <li key={name}><a href={href}>{name}</a></li>)}</ul></section>
      ))}
    </main>
  );
}
