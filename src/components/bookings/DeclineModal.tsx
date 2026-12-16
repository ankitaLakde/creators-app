"use client";
import { useState, type FormEvent } from "react";
import { Check, Wallet, X } from "@phosphor-icons/react";
import { bookingLabels, rupees } from "@/lib/time";
import type { Booking } from "@/lib/types";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import s from "./panels.module.css";

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
const LIMIT = 300;

interface Props { b: Booking; busy: boolean; onClose: () => void; onConfirm: (p: { reason: string; message: string; sendLink: boolean }) => void }

export default function DeclineModal({ b, busy, onClose, onConfirm }: Props) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const first = b.name.split(" ")[0];
  const l = bookingLabels(b);
  const submit = (e: FormEvent) => { e.preventDefault(); onConfirm({ reason, message, sendLink }); };
  return (
    <Modal label={`Decline ${first}'s request`} onClose={onClose}>
      <form className={s.decline} onSubmit={submit}>
        <button type="button" className={s.x} onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h2>Decline {first}’s request?</h2>
        <p className={s.sub}>{l.date} · {l.startTime} · {b.type} · {b.minutes} min · {rupees(b.price)}</p>
        <fieldset>
          <legend>Reason</legend>
          <div className={s.pills}>
            {REASONS.map((r) => <label key={r}><input type="radio" name="reason" className="sr-only" checked={reason === r} onChange={() => setReason(r)} />{r}</label>)}
          </div>
        </fieldset>
        <label className={s.msgLabel} htmlFor="note">Message for {first} <span>(optional)</span></label>
        <p className={s.help} id="note-help">{first} will see this. A short note on why helps.</p>
        <div className={s.area}>
          <textarea id="note" aria-describedby="note-help" autoFocus maxLength={LIMIT} value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`} />
          <span>{message.length} / {LIMIT}</span>
        </div>
        <label className={s.check}>
          <input type="checkbox" className="sr-only" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
          <i><Check size={13} /></i>
          <span>Send my booking link so {first} can pick another time<small>They’ll see your open times for the next 30 days.</small></span>
        </label>
        <p className={s.refund}><Wallet size={16} />{first} gets {b.id === "priya" ? "her" : "their"} {rupees(b.price)} back automatically. The slot opens up for others.</p>
        <footer><Button onClick={onClose}>Cancel</Button><Button type="submit" tone="red" disabled={busy}>{busy ? "Declining…" : "Decline request"}</Button></footer>
      </form>
    </Modal>
  );
}
