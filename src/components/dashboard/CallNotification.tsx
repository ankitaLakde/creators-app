"use client";
import { useEffect, useState } from "react";
import { VideoCamera, X } from "@phosphor-icons/react";
import { at, callPhase, duration } from "@/lib/time";
import type { Booking } from "@/lib/types";
import { useShell } from "./Shell";
import s from "./notification.module.css";

export const LOBBY_NOTE = "The call lobby opens here once a video provider is connected";

/** Follows the creator to every dashboard page from 30 minutes before a call. */
export default function CallNotification({ bookings }: { bookings: Booking[] }) {
  const { now, toast } = useShell();
  const [hidden, setHidden] = useState<string | null>(null);
  const [snoozed, setSnoozed] = useState(false);

  useEffect(() => {
    if (!snoozed) return;
    const t = setTimeout(() => setSnoozed(false), 5 * 60_000);
    return () => clearTimeout(t);
  }, [snoozed]);

  const call = bookings.find((b) => b.status === "upcoming" && callPhase(b, now) !== "ended" && at(b.start) - now <= 30 * 60_000);
  if (!call) return null;
  const live = callPhase(call, now) === "live";
  const id = `${call.id}-${live}`;
  if (hidden === id || (snoozed && !live)) return null;
  const first = call.name.split(" ")[0];

  return (
    <aside className={s.card} role="alert">
      <div className={s.top}>
        <span className={s.avatar} aria-hidden>{call.name[0]}</span>
        <div>
          {live ? <p className={s.live}><i />Live now</p> : <p className={s.soon}>Starts in {duration(at(call.start) - now)}</p>}
          <h2>{live ? `${first} is waiting — your call has started` : `Your call with ${first} is coming up`}</h2>
          <p className={s.meta}>{call.name} · {call.type} · {call.minutes} min</p>
        </div>
        <button type="button" className={s.close} onClick={() => setHidden(id)} aria-label="Close"><X size={16} /></button>
      </div>
      <div className={s.actions}>
        <button type="button" onClick={() => (live ? setHidden(id) : setSnoozed(true))}>{live ? "Dismiss" : "Remind me in 5 min"}</button>
        <button type="button" className={live ? s.red : s.dark} onClick={() => toast({ text: LOBBY_NOTE })}>
          <VideoCamera size={16} />{live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </aside>
  );
}
