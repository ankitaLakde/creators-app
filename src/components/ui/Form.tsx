"use client";
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, Warning } from "@phosphor-icons/react";
import s from "./form.module.css";

export function ErrorText({ id, children, red }: { id?: string; children: ReactNode; red?: boolean }) {
  return (
    <p id={id} role="alert" className={`${s.error} ${red ? s.redIcon : ""}`}>
      <Warning size={16} aria-hidden />
      <span>{children}</span>
    </p>
  );
}

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & { invalid?: boolean; onChange: (v: string) => void };

export function TextInput({ invalid, onChange, className = "", ...rest }: Props) {
  return (
    <input {...rest} className={`${s.input} ${invalid ? s.invalid : ""} ${className}`} aria-invalid={invalid || undefined}
      onChange={(e) => onChange(e.target.value)} />
  );
}

export function PasswordInput({ startVisible = false, ...props }: Props & { startVisible?: boolean }) {
  const [show, setShow] = useState(startVisible);
  const id = useId();
  return (
    <div className={s.password}>
      <TextInput id={id} {...props} type={show ? "text" : "password"} />
      <button type="button" onClick={() => setShow(!show)} aria-label="Show password" aria-pressed={show} aria-controls={props.id ?? id}>
        <Eye size={20} />
      </button>
    </div>
  );
}

export function Submit({ busy, children, ...rest }: { busy?: boolean; children: ReactNode; disabled?: boolean; className?: string }) {
  return (
    <button type="submit" {...rest} disabled={rest.disabled || busy} data-busy={busy || undefined}
      className={`${s.submit} ${rest.className ?? ""}`}>{children}</button>
  );
}
