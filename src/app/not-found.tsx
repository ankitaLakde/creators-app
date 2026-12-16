import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ display: "grid", placeContent: "center", gap: 12, minHeight: "100dvh", padding: 24, textAlign: "center" }}>
      <h1 style={{ fontSize: 24, lineHeight: "32px", fontWeight: 600 }}>We couldn’t find that page</h1>
      <Link href="/" style={{ textDecoration: "underline" }}>Go to the home page</Link>
    </main>
  );
}
