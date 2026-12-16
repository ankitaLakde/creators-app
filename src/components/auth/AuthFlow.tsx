"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AppleLogo, ArrowLeft, DeviceMobile, EnvelopeSimple } from "@phosphor-icons/react";
import { api, ApiError, message } from "@/lib/client";
import { formatPhone, isEmail, isPhone, isStrongPassword } from "@/lib/validate";
import { ErrorText, PasswordInput, Submit, TextInput } from "@/components/ui/Form";
import Landing from "./Landing";
import GoogleLogo from "./GoogleLogo";
import Otp from "./Otp";
import s from "./auth.module.css";

export type Step = "email" | "phone" | "password" | "create" | "reset" | "inbox" | "otp";
export interface AuthPreset { step: Step; email?: string; phone?: string; password?: string; code?: string; error?: string }

const WEAK = "Password must be 8+ characters and include a letter, a number, and a symbol.";

export default function AuthFlow({ preset }: { preset: AuthPreset }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(preset.step);
  const [email, setEmail] = useState(preset.email ?? "");
  const [phone, setPhone] = useState(preset.phone ?? "");
  const [password, setPassword] = useState(preset.password ?? "");
  const [code, setCode] = useState(preset.code ?? "");
  const [error, setError] = useState(preset.error ?? "");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [wait, setWait] = useState(30);
  const first = useRef(true);
  const card = useRef<HTMLDivElement>(null);

  // Move focus into each new step (not on first paint, so the page matches the design)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    card.current?.querySelector<HTMLElement>("input")?.focus();
  }, [step]);

  useEffect(() => {
    if (step !== "otp" || wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [step, wait]);

  const go = (next: Step) => { setStep(next); setError(""); setNotice(""); setPassword(""); setCode(""); };
  const edit = <T,>(set: (v: T) => void) => (v: T) => { set(v); setError(""); };

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (e) {
      setError(message(e));
      if (e instanceof ApiError && e.status === 409) go("password");
    } finally {
      setBusy(false);
    }
  }
  const enter = async (path: string, method: string, payload: object) => {
    const { next } = await api<{ next: string }>(path, method, payload);
    router.push(next);
  };
  const sendCode = () => api("auth/otp", "POST", { phone });

  const submit: Record<Step, () => void> = {
    email: () => isEmail(email)
      ? run(async () => go((await api<{ exists: boolean }>("auth/check", "POST", { email })).exists ? "password" : "create"))
      : setError("Please enter a valid email address."),
    phone: () => run(async () => { await sendCode(); setWait(30); go("otp"); }),
    password: () => run(() => enter("auth/login", "POST", { email, password })),
    create: () => isStrongPassword(password) ? run(() => enter("auth/signup", "POST", { email, password })) : setError(WEAK),
    reset: () => run(async () => { await api("auth/forgot", "POST", { email }); go("inbox"); }),
    inbox: () => go("password"),
    otp: () => run(() => enter("auth/otp", "PUT", { phone, code })),
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); if (!busy) submit[step](); };

  const heading = (title: string, text: ReactNode) => (
    <div className={s.heading}><h1>{title}</h1><p>{text}</p></div>
  );
  const back = (to: Step) => (
    <button type="button" className={s.back} onClick={() => go(to)} aria-label="Back"><ArrowLeft size={16} /></button>
  );
  const emailBox = (
    <div className={s.emailBox}>
      <span>{email}</span>
      <button type="button" onClick={() => go("email")}>Edit</button>
    </div>
  );
  const welcome = step === "email" || step === "phone";

  return (
    <>
      <Landing blur={welcome ? "light" : "strong"} />
      <div className={s.wrap}>
        <div ref={card} className={s.card} role="dialog" aria-modal="true" aria-label="Sign in or sign up">
          <form onSubmit={onSubmit} noValidate key={step}>
            {welcome && (
              <>
                <div className={s.mark} aria-hidden />
                <div className={s.welcome}><h1>Welcome to Creators.app</h1><p>Please sign in or sign up below.</p></div>
                <div className={s.labelRow}>
                  <label htmlFor="contact">{step === "email" ? "Email" : "Mobile number"}</label>
                  {step === "email"
                    ? <button type="button" onClick={() => go("phone")}><DeviceMobile size={18} />Use Mobile Number</button>
                    : <button type="button" onClick={() => go("email")}><EnvelopeSimple size={18} />Use Email</button>}
                </div>
                {step === "email"
                  ? <TextInput id="contact" key="email" type="email" autoComplete="email" placeholder="you@email.com" value={email} onChange={edit(setEmail)} invalid={!!error} />
                  : <TextInput id="contact" key="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 00000 00000" value={phone} onChange={edit(setPhone)} invalid={!!error} />}
                {error && <ErrorText>{error}</ErrorText>}
                {step === "email"
                  ? <Submit busy={busy} disabled={!email.trim()}>Continue with Email</Submit>
                  : <Submit busy={busy} disabled={!isPhone(phone)}>Send Code</Submit>}
              </>
            )}

            {(step === "password" || step === "create") && (
              <>
                {back("email")}
                {emailBox}
                {step === "password"
                  ? heading("Enter your password", "Welcome back! Enter your password to continue.")
                  : heading("Create a password", "You're creating a new Creators.app account.")}
                <div>
                  <PasswordInput value={password} onChange={edit(setPassword)} invalid={!!error}
                    startVisible={!!preset.error && step === "create"}
                    autoComplete={step === "password" ? "current-password" : "new-password"}
                    aria-label={step === "password" ? "Password" : "New password"}
                    placeholder={step === "password" ? "Enter your password" : "Create a password"} />
                  {error && <div className={step === "create" ? s.under : s.underTight}><ErrorText>{error}</ErrorText></div>}
                  {step === "create" && !error && <p className={s.hint}>Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
                  {step === "password" && <button type="button" className={s.forgot} onClick={() => go("reset")}>Forgot password?</button>}
                </div>
                <Submit busy={busy} disabled={!password || (step === "create" && !!error)}>{step === "password" ? "Log In" : "Create Account"}</Submit>
              </>
            )}

            {step === "reset" && (
              <>
                {back("password")}
                {emailBox}
                {heading("Reset your password", "We'll send a reset link to the email above.")}
                {error && <ErrorText>{error}</ErrorText>}
                <Submit busy={busy}>Send Reset Link</Submit>
              </>
            )}
            {step === "inbox" && (
              <>
                {back("reset")}
                {emailBox}
                {heading("Check your inbox", <>We&apos;ve sent a password reset link to {email}.</>)}
                <Submit>Back to Log In</Submit>
                <p className={s.resend}>Didn&apos;t get it?{" "}
                  <button type="button" onClick={() => run(async () => { await api("auth/forgot", "POST", { email }); setNotice("Link sent again."); })}>Resend link</button>
                  {notice && <span role="status"> {notice}</span>}
                </p>
              </>
            )}
            {step === "otp" && (
              <>
                {back("phone")}
                {heading("Enter verification code", <>We sent a 6-digit code to {formatPhone(phone)}.</>)}
                <Otp value={code} onChange={edit(setCode)} invalid={!!error} />
                {error && <ErrorText>{error}</ErrorText>}
                <p className={`${s.resend} ${s.center}`}>Didn&apos;t get a code?{" "}
                  {wait > 0 ? <b>Resend in 00:{String(wait).padStart(2, "0")}</b>
                    : <button type="button" onClick={() => run(async () => { await sendCode(); setWait(30); setCode(""); })}><b>Resend code</b></button>}
                </p>
                <Submit busy={busy} disabled={code.length < 6}>Verify</Submit>
              </>
            )}
          </form>
          {step === "email" && (
            <div className={s.social}>
              <button type="button" onClick={() => setNotice("Google")}><GoogleLogo />Sign in with Google</button>
              <button type="button" onClick={() => setNotice("Apple")}><AppleLogo size={22} weight="fill" />Sign in with Apple</button>
              {notice && <p role="status">{notice} sign-in needs OAuth keys. Please continue with email for now.</p>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
