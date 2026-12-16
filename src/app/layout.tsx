import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/inter";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Creators.app — Your website, bookings and fans in one place", template: "%s · Creators.app" },
  description: "Build your creator website, sell memberships and get booked for paid 1:1 calls by fans and brands.",
  openGraph: { type: "website", siteName: "Creators.app", title: "Creators.app", description: "Your website, bookings and fans in one place.", url: "/" },
  twitter: { card: "summary" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
