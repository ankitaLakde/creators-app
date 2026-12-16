"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen, Calendar, CaretDown, CaretRight, CaretUp, ChartBar, ChatCircleDots, Check, Handshake, House, Images, Lightning, List, SignOut, Wallet, X, type Icon,
} from "@phosphor-icons/react";
import { api } from "@/lib/client";
import { usePhoto } from "@/lib/photo";
import { demoNow, isCallState, type CallState } from "@/lib/time";
import type { Booking, PublicUser } from "@/lib/types";
import CallNotification from "./CallNotification";
import s from "./shell.module.css";

interface Toast { text: string; tone?: "deep"; action?: { label: string; run: () => void }; sticky?: boolean }
interface ShellValue {
  user: PublicUser;
  /** Current time on the demo clock; keeps ticking while the page is open */
  now: number;
  callState: CallState;
  toast: (t: Toast | null) => void;
  toastOpen: boolean;
  /** Return false from the guard to stop navigation (unsaved changes) */
  setGuard: (g: ((href: string) => boolean) | null) => void;
  go: (href: string) => void;
}
const Ctx = createContext<ShellValue | null>(null);
export const useShell = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useShell must be used inside <Shell>");
  return v;
};

const NAV: { title: string; items: { href: string; label: string; icon: Icon; badge?: number }[] }[] = [
  { title: "Overview", items: [
    { href: "/home", label: "Home", icon: House },
    { href: "/bookings", label: "Bookings", icon: Calendar },
    { href: "/messages", label: "Messages", icon: ChatCircleDots },
    { href: "/analytics", label: "Analytics", icon: ChartBar },
  ] },
  { title: "Main", items: [
    { href: "/brands", label: "Brands & Work", icon: Handshake, badge: 3 },
    { href: "/automation", label: "DM Automation", icon: Lightning },
    { href: "/scheduling", label: "Scheduling Posts", icon: Images },
  ] },
  { title: "More", items: [
    { href: "/wallet", label: "Wallet & Earnings", icon: Wallet },
    { href: "/learn", label: "Learn & Earn", icon: BookOpen },
  ] },
];
const initials = (...words: string[]) => words.map((w) => w[0] ?? "").join("").toUpperCase() || "C";

/** Link that respects the unsaved-changes guard. */
export function NavLink({ href, ...rest }: { href: string; className?: string; children: ReactNode; "aria-current"?: "page"; "aria-label"?: string }) {
  const { go, callState } = useShell();
  const full = callState === "default" ? href : `${href}?state=${callState}`;
  const click = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    go(full);
  };
  return <Link href={full} onClick={click} {...rest} />;
}

export default function Shell({ user, bookings, children }: { user: PublicUser; bookings: Booking[]; children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const param = useSearchParams().get("state");
  const callState: CallState = isCallState(param) ? param : "default";
  const photo = usePhoto();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toastState, setToast] = useState<Toast | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const guard = useRef<((href: string) => boolean) | null>(null);

  useEffect(() => {
    const began = Date.now();
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - began) / 60_000) * 60_000), 15_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!toastState || toastState.sticky) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toastState]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const go = useCallback((href: string) => {
    setOpen(false);
    if (guard.current && !guard.current(href)) return;
    setToast(null);
    router.push(href);
  }, [router]);
  const setGuard = useCallback((g: ((href: string) => boolean) | null) => { guard.current = g; }, []);
  const value = useMemo<ShellValue>(
    () => ({ user, now: demoNow(callState) + elapsed, callState, toast: setToast, toastOpen: !!toastState, setGuard, go }),
    [user, callState, elapsed, toastState, setGuard, go],
  );
  const logout = async () => {
    await api("auth/logout", "POST").catch(() => null);
    router.push("/signin");
    router.refresh();
  };
  const you = initials(user.firstName, user.lastName);

  return (
    <Ctx.Provider value={value}>
      <div className={s.shell}>
        <header className={s.topbar}>
          <span className={s.brand}><i />Creators.app</span>
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><List size={22} /></button>
        </header>
        {open && <div className={s.scrim} onClick={() => setOpen(false)} />}
        <aside className={s.sidebar} data-open={open || undefined}>
          <div className={s.brandRow}>
            <span className={s.brand}><i />Creators.app</span>
            <button type="button" className={s.close} onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
          </div>
          <div>
            <p className={`${s.label} ${s.flush}`}>Your website</p>
            <NavLink href="/onboarding/website" className={s.site}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className={s.avatar}>{user.hasPhoto && photo ? <img src={photo} alt="" width={32} height={32} /> : you}</span>
              <b>creators.app/{user.username}</b>
              <CaretRight size={16} />
            </NavLink>
          </div>
          <nav aria-label="Dashboard">
            {NAV.map((g) => (
              <div key={g.title} className={s.group}>
                <p className={s.label}>{g.title}</p>
                {g.items.map(({ href, label, icon: I, badge }) => (
                  <NavLink key={href} href={href} className={s.item} aria-current={path === href || path.startsWith(`${href}/`) ? "page" : undefined}>
                    <I size={16} />{label}{badge && <span className={s.badge} aria-label={`${badge} new`}>{badge}</span>}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
          <div className={s.foot}>
            {menu && <button type="button" className={s.logout} onClick={logout}><SignOut size={16} />Log out</button>}
            <button type="button" className={s.account} onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Account menu">
              <span className={s.avatar}>{initials(...user.account.name.split(" ").slice(0, 2))}</span>
              <span className={s.who}><b>{user.account.name}</b><small>{user.account.email}</small></span>
              <span className={s.carets}><CaretUp size={14} /><CaretDown size={14} /></span>
            </button>
          </div>
        </aside>
        <main className={s.main}>{children}</main>
        {path !== "/bookings" && <CallNotification key={callState} bookings={bookings} />}
        {toastState && (
          <div className={`${s.toast} ${toastState.tone === "deep" ? s.deep : ""}`} role="status">
            <Check size={16} /><span>{toastState.text}</span>
            {toastState.action && <button type="button" onClick={toastState.action.run}>{toastState.action.label}</button>}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
