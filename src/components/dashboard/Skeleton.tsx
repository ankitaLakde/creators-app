import s from "./skeleton.module.css";

/** The "any page" placeholder drawn in Figma for dashboard pages outside this flow. */
export default function Skeleton({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h1 className={s.title}>{title}</h1>
      <p className={s.text}>{text}</p>
      <div className={s.small} aria-hidden>{[1, 2, 3, 4].map((n) => <div key={n}><i /><b /></div>)}</div>
      <div className={s.large} aria-hidden>{[1, 2].map((n) => <div key={n}>{[1, 2, 3, 4, 5, 6].map((l) => <i key={l} />)}</div>)}</div>
    </>
  );
}
