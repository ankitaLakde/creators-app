import Image from "next/image";
import { CaretDown, CaretRight, Image as ImageIcon, PaperPlaneTilt, PushPin, SealCheck } from "@phosphor-icons/react";
import s from "./preview.module.css";

const Tile = ({ className = "" }: { className?: string }) => <div className={`${s.tile} ${className}`}><ImageIcon size={12} /></div>;

/** Static mock of the creator's public page; accent colour and font come from the builder. */
export default function SitePreview({ username, accent, font }: { username: string; accent: string; font: string }) {
  return (
    <div className={s.browser} role="img" aria-label={`Preview of creators.app/${username}`} style={{ "--accent": accent, "--face": font } as React.CSSProperties}>
      <div className={s.bar}><i /><i /><i /><span>creators.app/{username}</span></div>
      <div className={s.site} inert>
        <div className={s.nav}>
          <b>Home</b><span>Exclusive</span>
          <em>Log In</em><strong>Join</strong><PaperPlaneTilt size={10} />
        </div>
        <div className={s.columns}>
          <div className={s.left}>
            <div className={s.profile}>
              <Image src="/images/profile-cover.jpg" alt="" width={656} height={684} sizes="(max-width: 700px) 90vw, 420px" className={s.cover} priority />
              <Image src="/images/maya.jpg" alt="" width={120} height={120} className={s.face} />
              <h3>Maya Chen <SealCheck size={10} /></h3>
              <p>Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that feels good, one mindful step at a time <b>see more</b></p>
              <div className={s.duo}><strong>Send Enquiry</strong><span>Connect <CaretDown size={8} /></span></div>
            </div>
            <div className={s.highlights}>
              <h4>Highlights</h4>
              <div>{["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map((h) => <span key={h}><i />{h}</span>)}</div>
            </div>
          </div>
          <div className={s.feed}>
            <div className={s.chips}><b>All</b><span>Members Only</span><span>Public</span></div>
            <h4>Recent</h4>
            <p className={s.when}><PushPin size={9} /><b>Pinned</b> 1h ago</p>
            <div className={`${s.mosaic} ${s.five}`}><Tile className={s.big} /><Tile /><Tile /><Tile /><div className={`${s.tile} ${s.more}`}>+3</div></div>
            <p className={s.post}>Sunday market haul + what&apos;s in my studio bag this week</p>
            <hr />
            <p className={s.when}>2h ago</p>
            <p className={s.post}>Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students&apos; bodies, rest is a practice not a reward, and the…</p>
            <p className={s.see}>see more</p>
            <hr />
            <p className={s.when}>5h ago</p>
            <div className={`${s.mosaic} ${s.three}`}><Tile className={s.big} /><Tile /><Tile /></div>
            <p className={s.post}>Studio shoot</p>
            <hr />
            <p className={s.when}>18h ago</p>
          </div>
          <div className={s.right}>
            <div className={s.event}>
              <span>✦ UPCOMING EVENT</span>
              <h3>Live Q&amp;A: Building a Slow Morning Routine</h3>
              <p>Sun, Aug 24 · 7:00 PM</p>
              <strong>Set Reminder</strong>
            </div>
            <div className={s.dots}><i /><i /><i /></div>
            <div className={s.subsHead}><b>Subscriptions</b><span>View all <CaretRight size={6} weight="bold" /></span></div>
            {[["Community", "₹199", "Community posts & Lives"], ["Inner Circle", "₹599", "Everything + 1:1 access"]].map(([n, p, d]) => (
              <div key={n} className={s.plan}><b>{n}</b><h3>{p} <small>/mo</small></h3><p>{d}</p><strong>Subscribe</strong></div>
            ))}
          </div>
        </div>
      </div>
      <div className={s.scroll} aria-hidden><i /></div>
    </div>
  );
}
