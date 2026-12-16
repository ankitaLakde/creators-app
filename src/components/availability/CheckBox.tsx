import { Check } from "@phosphor-icons/react";
import s from "./availability.module.css";

interface Props { checked: boolean; disabled?: boolean; small?: boolean; label: string; onChange: () => void }

export default function CheckBox({ checked, disabled, small, label, onChange }: Props) {
  return (
    <label className={`${s.check} ${small ? s.checkSmall : ""}`}>
      <input type="checkbox" className="sr-only" checked={checked} disabled={disabled} onChange={onChange} />
      <i><Check size={small ? 12 : 14} /></i>{label}
    </label>
  );
}
