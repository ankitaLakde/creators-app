import type { Metadata } from "next";
import { ArrowUpRight, Calendar, Handshake } from "@phosphor-icons/react/ssr";
import { NavLink } from "@/components/dashboard/Shell";
import s from "./setup.module.css";

export const metadata: Metadata = { title: "Set up bookings" };

export default function Page() {
  return (
    <div className={s.page}>
      <header className={s.header}><h1>Bookings</h1><p>Get booked for 1:1 calls by fans and brands.</p></header>
      <section className={s.hero}>
        <div className={s.copy}>
          <p className={s.eyebrow}>Bookings · 1:1 calls</p>
          <h2>Get paid for your time, <br />and let brands come to you</h2>
          <p className={s.text}>Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
          <NavLink href="/bookings/availability" className={s.start}>Set up bookings <ArrowUpRight size={16} /></NavLink>
          <p className={s.foot}>Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>
        <div className={s.art} aria-hidden>
          <i /><i /><i />
          <div className={s.ticket}>
            <div><span>P</span><p><b>Priya Sharma</b>Video · 30 min · Thu 4:00 PM</p><strong>₹1,500</strong></div>
            <div><em>Decline</em><em>Accept</em></div>
          </div>
          <p className={s.nudge}><Handshake size={14} />Nike wants a collab call</p>
        </div>
      </section>
      <section className={s.steps} aria-labelledby="steps">
        <header><h2 id="steps">Get started · 2 steps + 2 <span>s</span> optional</h2><p><i /><i />0 of 2 done</p></header>
        <ol>
          <li><b>1</b><h3>Set your hours &amp; prices</h3><p>Pick when people can book you and what each call costs — all on one page.</p>
            <NavLink href="/bookings/availability" className={s.set}><Calendar size={14} />Set hours &amp; prices</NavLink></li>
          <li><b>2</b><h3>Let AI take brand calls <small>Optional</small></h3><p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p></li>
        </ol>
      </section>
    </div>
  );
}
