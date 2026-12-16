"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Bell, Broadcast, Calendar, CalendarBlank, CaretRight, Check, Clock, DotsThree, Phone, Sparkle, TrendUp, VideoCamera, Wallet,
} from "@phosphor-icons/react";
import { api, message } from "@/lib/client";
import { at, bookingLabels, callPhase, DAY, demoNow, duration, hoursLeft, iso, rupees } from "@/lib/time";
import type { Booking } from "@/lib/types";
import Button from "@/components/ui/Button";
import { NavLink, useShell } from "@/components/dashboard/Shell";
import { LOBBY_NOTE } from "@/components/dashboard/CallNotification";
import DeclineModal from "./DeclineModal";
import DetailsPanel from "./DetailsPanel";
import s from "./bookings.module.css";

export type BookingsShow = "details" | "decline" | "declined" | "cancel-all";

const STATS = ["Total live streams", "Total video calls", "Total audio calls", "Total bookings"];
export const TypeIcon = ({ type, size = 14 }: { type: Booking["type"]; size?: number }) =>
  type === "Video" ? <VideoCamera size={size} aria-hidden /> : <Phone size={size} aria-hidden />;

function Avatar({ b }: { b: Booking }) {
  return b.avatar
    ? <Image src={b.avatar} alt="" width={24} height={24} className={s.avatar} unoptimized />
    : <span className={s.avatar} aria-hidden>{b.name[0]}</span>;
}

export default function BookingsView({ initial, show }: { initial: Booking[]; show?: BookingsShow }) {
  const { now, callState, toast } = useShell();
  const [bookings, setBookings] = useState(initial);
  const [detail, setDetail] = useState<string | null>(show === "details" ? "priya" : null);
  const [declining, setDeclining] = useState<string | null>(show === "decline" ? "priya" : null);
  const [summary, setSummary] = useState(show === "declined");
  const [cancelAll, setCancelAll] = useState(show === "cancel-all");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const pending = bookings.filter((b) => b.status === "pending").sort((a, b) => a.start.localeCompare(b.start));
  const upcoming = bookings
    .filter((b) => b.status === "upcoming" && callPhase(b, now) !== "ended" && at(b.start) < now + 7 * DAY)
    .sort((a, b) => a.start.localeCompare(b.start));
  const next = upcoming[0];
  const find = (id: string | null) => bookings.find((b) => b.id === id);

  // Response deadlines are drawn against the default clock in every frame
  const answerBy = now - demoNow(callState) + demoNow();

  const send = useCallback(async (key: string, path: string, method: string, payload?: object) => {
    setBusy(key);
    try {
      setBookings((await api<{ bookings: Booking[] }>(path, method, payload)).bookings);
      return true;
    } catch (e) {
      toast({ text: message(e), tone: "deep" });
      return false;
    } finally {
      setBusy(null);
    }
  }, [toast]);
  const declinedToast = useCallback((b: Booking, sticky?: boolean) => toast({
    text: `Request declined · ${b.name.split(" ")[0]} is refunded ${rupees(b.price)}`,
    sticky,
    action: { label: "Undo", run: async () => { if (await send(b.id, `bookings/${b.id}`, "PATCH", { action: "undo" })) { setSummary(false); toast(null); } } },
  }), [send, toast]);
  useEffect(() => {
    const b = show === "declined" && initial.find((x) => x.id === "priya");
    if (b) declinedToast(b, true);
  }, [show, initial, declinedToast]);

  async function accept(b: Booking) {
    if (!(await send(b.id, `bookings/${b.id}`, "PATCH", { action: "accept" }))) return;
    setDetail(null);
    toast({ text: `Request accepted · ${b.name.split(" ")[0]} is booked for ${bookingLabels(b).date}` });
  }
  async function decline(b: Booking, payload: object) {
    if (!(await send(b.id, `bookings/${b.id}`, "PATCH", { action: "decline", ...payload }))) return;
    setDeclining(null);
    setDetail(null);
    setSummary(true);
    declinedToast(b);
  }
  async function cancelEvery() {
    if (!confirming) return setConfirming(true);
    if (await send("all", "bookings", "DELETE")) { setCancelAll(false); toast({ text: "All upcoming calls cancelled · Everyone is refunded" }); }
    setConfirming(false);
  }

  return (
    <>
      <header className={s.header}>
        <div><h1>Bookings</h1><p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p></div>
        <NavLink href="/bookings/availability" className={s.manage}><Calendar size={16} />Manage availability &amp; Pricing</NavLink>
      </header>

      {!cancelAll && (
        <ul className={s.stats}>
          {STATS.map((label) => (
            <li key={label}>
              <div><i><Broadcast size={16} /></i><p>{label}<b>1,000</b></p></div>
              <p className={s.trend}><TrendUp size={16} /><b>+12</b> from last week</p>
            </li>
          ))}
        </ul>
      )}

      <div className={s.columns}>
        <div className={s.lists}>
          <NavLink href="/bookings/history" className={s.past}>Past calls <CaretRight size={12} /></NavLink>
          <section aria-labelledby="needs">
            <div className={s.listHead}>
              <h2 id="needs">Needs your response</h2><span>{pending.length}</span>
              <p>Unanswered requests expire after 48h, or 2h before the call</p>
            </div>
            {pending.length ? pending.map((b) => {
              const l = bookingLabels(b);
              return (
                <article key={b.id} className={s.request} data-selected={detail === b.id || undefined}>
                  <div className={s.reqTop}>
                    <Avatar b={b} />
                    <div className={s.who}>
                      <h3>{b.name}</h3><span className={s.type}><TypeIcon type={b.type} />{b.type} · {b.minutes} min</span>
                      <p>{b.handle} · {b.history}</p>
                    </div>
                    <div className={s.price}><b>{rupees(b.price)}</b>{b.expiresAt && <span className={s.orange}><Clock size={12} />Respond in {hoursLeft(b.expiresAt, answerBy)}h</span>}</div>
                  </div>
                  <div className={s.when}>
                    <p><Calendar size={14} />{l.date} · {l.time}</p>
                    {!!b.competing && callState === "default" && <p className={s.competing}><Clock size={12} />{b.competing} other request for this time · the first one you accept gets the slot</p>}
                    {summary && b.message && <p className={s.quote}>“{b.message}”</p>}
                  </div>
                  <div className={s.reqFoot}>
                    <button type="button" onClick={() => setDetail(b.id)}>View details <CaretRight size={12} /></button>
                    <div>
                      <Button size="sm" onClick={() => setDeclining(b.id)} disabled={busy === b.id}>Decline</Button>
                      <Button size="sm" tone="dark" onClick={() => accept(b)} disabled={busy === b.id}>{summary && <Check size={14} />}Accept</Button>
                    </div>
                  </div>
                </article>
              );
            }) : <p className={s.empty}>You&apos;re all caught up. New requests will show up here.</p>}
          </section>

          <section aria-labelledby="upcoming">
            <div className={s.listHead}><h2 id="upcoming">Upcoming</h2><span>{upcoming.length}</span></div>
            {upcoming.length ? (
              <ul className={s.upcoming}>
                {upcoming.map((b) => {
                  const l = bookingLabels(b);
                  const phase = callPhase(b, now);
                  const today = iso(now) === b.start.slice(0, 10);
                  return (
                    <li key={b.id}>
                      <div className={s.date} data-today={today || undefined}>{today ? "TODAY" : l.weekday}<b>{l.day}</b></div>
                      <div className={s.call}>
                        <Avatar b={b} />
                        <div><h3>{b.name}</h3><p><TypeIcon type={b.type} />{l.time} · {b.type} · {b.minutes} min · {rupees(b.price)}</p></div>
                      </div>
                      <div className={s.callEnd}>
                        {phase === "live" ? <>
                          <span className={s.live}><i />Live</span>
                          <Button size="sm" tone="red" onClick={() => toast({ text: LOBBY_NOTE })}><VideoCamera size={16} />Join now</Button>
                        </> : phase === "soon" ? <>
                          <span className={s.green}><Clock size={13} />Starts in {duration(at(b.start) - now)}</span>
                          <Button size="sm" tone="dark" onClick={() => toast({ text: LOBBY_NOTE })}><VideoCamera size={16} />Join</Button>
                        </> : today ? <span className={s.starts}><Clock size={13} />Starts in {duration(at(b.start) - now)}</span>
                          : <Button size="sm" onClick={() => setDetail(b.id)}>Details</Button>}
                        <button type="button" className={s.dots} aria-label={`More options for ${b.name}`} aria-expanded={cancelAll}
                          onClick={() => { setCancelAll(!cancelAll); setConfirming(false); }}><DotsThree size={20} /></button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : <p className={s.empty}>No calls coming up this week.</p>}
          </section>
          {cancelAll && upcoming.length > 0 && (
            <button type="button" className={s.cancelAll} onClick={cancelEvery} disabled={busy === "all"}>
              {confirming ? "Tap again to cancel every call" : "Cancel all upcoming calls"}
            </button>
          )}
        </div>

        <aside className={s.rail}>
          {summary && (
            <div className={s.summary}>
              <div><p><Bell size={16} />Needs your response</p><b>03</b><small>2 from fans · 2 from brands</small></div>
              <div><p><CalendarBlank size={16} />Upcoming this week</p><b>05</b><small>Next: Today, 4:00 PM</small></div>
              <div><p><Wallet size={16} />Earned from calls · Oct</p><b>₹24,300</b><small>+18% vs September</small></div>
            </div>
          )}
          {next && <NextCall b={next} now={now} onJoin={() => toast({ text: LOBBY_NOTE })} />}
          <div className={s.agent}>
            <Sparkle size={18} aria-hidden /><p>Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <NavLink href="/brands">View all <CaretRight size={12} /></NavLink>
          </div>
        </aside>
      </div>

      {find(detail) && <DetailsPanel b={find(detail)!} now={answerBy} busy={busy === detail} onClose={() => setDetail(null)}
        onAccept={() => accept(find(detail)!)} onDecline={() => setDeclining(detail)} />}
      {find(declining) && <DeclineModal b={find(declining)!} busy={busy === declining} onClose={() => setDeclining(null)} onConfirm={(p) => decline(find(declining)!, p)} />}
    </>
  );
}

function NextCall({ b, now, onJoin }: { b: Booking; now: number; onJoin: () => void }) {
  const phase = callPhase(b, now);
  const l = bookingLabels(b);
  const first = b.name.split(" ")[0];
  const today = iso(now) === b.start.slice(0, 10);
  const gap = Math.abs(at(b.start) - now);
  return (
    <section className={s.next} aria-label="Next call">
      <div className={s.nextTop}><span>{phase === "live" ? "Live now" : "Next call"}</span>
        <time>{phase === "live" ? `Started ${duration(gap)} ago` : gap < DAY ? `in ${duration(gap)}` : l.date}</time></div>
      <div className={s.nextWho}><i aria-hidden>{b.name[0]}</i><div><h3>{b.name}</h3><p>{today ? "Today" : l.date} · {l.startTime} · {b.type} · {b.minutes} min</p></div></div>
      {phase === "live" ? <button type="button" data-tone="red" onClick={onJoin}>Join now</button>
        : phase === "soon" ? <button type="button" data-tone="white" onClick={onJoin}>Join call</button>
          : <button type="button" disabled>Opens at {l.opensAt}</button>}
      <small>{phase === "live" ? `${first} is waiting for you.` : phase === "soon" ? `Check your camera and mic in the lobby before ${first} joins.` : "You can join 10 minutes before the call."}</small>
    </section>
  );
}
