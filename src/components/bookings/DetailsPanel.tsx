"use client";
import { Calendar, Clock, Wallet, X } from "@phosphor-icons/react";
import { bookingLabels, hoursLeft, rupees } from "@/lib/time";
import type { Booking } from "@/lib/types";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { TypeIcon } from "./BookingsView";
import b$ from "./bookings.module.css";
import s from "./panels.module.css";

interface Props { b: Booking; now: number; busy: boolean; onClose: () => void; onAccept: () => void; onDecline: () => void }

export default function DetailsPanel({ b, now, busy, onClose, onAccept, onDecline }: Props) {
  const l = bookingLabels(b);
  const first = b.name.split(" ")[0];
  const pending = b.status === "pending";
  return (
    <Modal label={`${b.name} booking details`} onClose={onClose} width={500} side>
      <div className={s.panel}>
        <header className={s.panelTop}>
          <span aria-hidden>{b.name[0]}</span>
          <div>
            <h2>{b.name}</h2>
            <p>{b.handle}{b.fanSince && ` · Fan since ${b.fanSince}`}</p>
            {pending && <div><em>{b.history}</em>{b.expiresAt && <span className={b$.orange}><Clock size={12} />Respond in {hoursLeft(b.expiresAt, now)}h</span>}</div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        <dl className={s.facts}>
          <div><i><TypeIcon type={b.type} size={16} /></i><dt>Call</dt><dd>{b.type} call · {b.minutes} min</dd></div>
          <div><i><Calendar size={16} /></i><dt>When</dt><dd>{l.date} · {l.time} IST</dd>
            {pending && !!b.competing && <dd className={s.note}>{b.competing} other request for this time — the first one you accept gets the slot</dd>}</div>
          <div><i><Wallet size={16} /></i><dt>Payment</dt><dd>{rupees(b.price)} paid</dd>
            <dd className={s.note}>{pending ? `Held safely until you accept. Refunded to ${first} automatically if you decline.` : "Added to your wallet after the call."}</dd></div>
        </dl>
        {b.message && <div className={s.message}><p>Message from {first}</p><blockquote>“{b.message}”</blockquote></div>}
        {pending && (
          <footer>
            <Button tone="outline-red" onClick={onDecline} disabled={busy}>Decline</Button>
            <Button tone="dark" onClick={onAccept} disabled={busy}>Accept</Button>
          </footer>
        )}
      </div>
    </Modal>
  );
}
