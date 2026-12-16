"use client";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import s from "./leave.module.css";

interface Props { target: "page" | "pricing"; busy: boolean; onStay: () => void; onDiscard: () => void; onSave: () => void }

export default function LeaveModal({ target, busy, onStay, onDiscard, onSave }: Props) {
  const page = target === "page";
  return (
    <Modal label="Save changes to availability?" onClose={onStay} width={440}>
      <div className={s.box}>
        <h2>Save changes to availability?</h2>
        <p>{page ? "You changed your weekly hours. If you leave now, these changes won’t be saved." : "You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost."}</p>
        <div>
          <Button onClick={onDiscard}>Discard</Button>
          <Button tone="dark" onClick={onSave} disabled={busy}>{busy ? "Saving…" : page ? "Save and leave" : "Save availability"}</Button>
        </div>
        <button type="button" onClick={onStay}>{page ? "Keep editing" : "Stay on Availability"}</button>
      </div>
    </Modal>
  );
}
