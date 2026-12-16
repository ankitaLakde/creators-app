"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Image as ImageIcon, LinkSimple } from "@phosphor-icons/react";
import { api, message } from "@/lib/client";
import type { Accent, SiteFont, Website } from "@/lib/types";
import SitePreview from "./SitePreview";
import s from "./website.module.css";

const COLORS: { id: Accent; name: string; hex: string }[] = [
  { id: "purple", name: "Purple", hex: "#5b2eff" },
  { id: "charcoal", name: "Charcoal", hex: "#000000" },
  { id: "orange", name: "Orange", hex: "#ff4d00" },
  { id: "red", name: "Red", hex: "#e9281f" },
];
const FONTS: { id: SiteFont; name: string; css: string }[] = [
  { id: "geist", name: "Geist", css: "var(--geist)" },
  { id: "figtree", name: "Figtree", css: '"Figtree Variable", sans-serif' },
  { id: "dm-sans", name: "DM Sans", css: '"DM Sans Variable", sans-serif' },
  { id: "urbanist", name: "Urbanist", css: '"Urbanist Variable", sans-serif' },
];

export default function WebsiteBuilder({ username, website }: { username: string; website: Website }) {
  const router = useRouter();
  const [accent, setAccent] = useState(website.accent);
  const [font, setFont] = useState(website.font);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const color = COLORS.find((c) => c.id === accent)!;
  const face = FONTS.find((f) => f.id === font)!;

  async function complete() {
    setBusy(true);
    setError("");
    try {
      await api("website", "PUT", { accent, font });
      router.push("/bookings/setup");
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <main className={s.page}>
      <header className={s.header}>
        <h1>Here&apos;s your website</h1>
        <p>Preview and customize the look — you can always change this later.</p>
      </header>
      <div className={s.grid}>
        <SitePreview username={username} accent={color.hex} font={face.css} />
        <div className={s.side}>
          <section className={s.look} aria-labelledby="look">
            <h2 id="look">Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>
            <fieldset>
              <legend>Color</legend>
              <div className={s.colors}>
                {COLORS.map((c) => (
                  <label key={c.id}>
                    <input type="radio" name="color" className="sr-only" checked={accent === c.id} onChange={() => setAccent(c.id)} />
                    <span><i style={{ background: c.hex }} /></span>{c.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Font</legend>
              <div className={s.fonts}>
                {FONTS.map((f) => (
                  <label key={f.id}>
                    <input type="radio" name="font" className="sr-only" checked={font === f.id} onChange={() => setFont(f.id)} />
                    <b style={{ fontFamily: f.css }}>Aa</b>{f.name}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
          <ul className={s.perks}>
            <li><ImageIcon size={18} />Post exclusive content for your subscribers</li>
            <li><CreditCard size={18} />Sell memberships &amp; one-off unlocks</li>
            <li><LinkSimple size={18} />Replace every other bio link with this one</li>
          </ul>
        </div>
      </div>
      <div className={s.actions}>
        <button type="button" className={s.primary} onClick={complete} disabled={busy}>{busy ? "Saving…" : "Complete Building the Website"}</button>
        <button type="button" className={s.skip} onClick={() => router.push("/bookings")}>Skip to Dashboard</button>
        {error && <p role="alert">{error}</p>}
      </div>
    </main>
  );
}
