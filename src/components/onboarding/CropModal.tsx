"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Image as ImageIcon, Warning } from "@phosphor-icons/react";
import { api } from "@/lib/client";
import s from "./profile.module.css";

const OUTPUT = 320;
const RING = 0.74; // circle diameter as a share of the stage

interface Props { source: string; startFailed?: boolean; onClose: () => void; onSaved: (dataUrl: string) => void }

export default function CropModal({ source, startFailed, onClose, onSaved }: Props) {
  const img = useRef<HTMLImageElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState({ w: 1, h: 1 });
  const [zoom, setZoom] = useState(1.27);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // offset as a share of the stage
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(!!startFailed);

  useEffect(() => {
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  // Image size relative to the stage: the short side covers it at zoom 1
  const short = Math.min(size.w, size.h);
  const w = (size.w / short) * zoom;
  const h = (size.h / short) * zoom;
  const clamp = (p: { x: number; y: number }, iw = w, ih = h) => ({
    x: Math.max(-(iw - RING) / 2, Math.min((iw - RING) / 2, p.x)),
    y: Math.max(-(ih - RING) / 2, Math.min((ih - RING) / 2, p.y)),
  });
  const changeZoom = (z: number) => { setZoom(z); setPos((p) => clamp(p, (size.w / short) * z, (size.h / short) * z)); };
  const move = (e: PointerEvent) => {
    if (!drag.current || !stage.current) return;
    const px = stage.current.clientWidth;
    const dx = (e.clientX - drag.current.x) / px, dy = (e.clientY - drag.current.y) / px;
    drag.current = { x: e.clientX, y: e.clientY };
    setPos((p) => clamp({ x: p.x + dx, y: p.y + dy }));
  };
  const nudge = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key];
    if (d) { e.preventDefault(); setPos((p) => clamp({ x: p.x + d[0], y: p.y + d[1] })); }
  };

  async function upload() {
    if (!img.current) return onClose();
    setBusy(true);
    try {
      const c = document.createElement("canvas");
      c.width = c.height = OUTPUT;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, OUTPUT, OUTPUT);
      const k = OUTPUT / RING;
      ctx.drawImage(img.current, OUTPUT / 2 + (pos.x - w / 2) * k, OUTPUT / 2 + (pos.y - h / 2) * k, w * k, h * k);
      const photo = c.toDataURL("image/jpeg", 0.85);
      await api("profile/photo", "PUT", { photo });
      onSaved(photo);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <div className={s.overlay}>
      <div className={s.crop} role="dialog" aria-modal="true" aria-labelledby="crop-title">
        <h2 id="crop-title">{failed ? "Upload failed" : "Crop your photo"}</h2>
        <p>{failed ? "Check your connection and try again." : "For best results, use a PNG or JPG image at least 300 × 300px."}</p>
        {failed && <div className={s.failed}><span><Warning size={28} /></span>Upload failed</div>}
        {source && (
          <div hidden={failed}>
            <div ref={stage} className={s.stage} tabIndex={0} role="group" aria-label="Drag or use arrow keys to position your photo"
              onKeyDown={nudge} onPointerMove={move}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY }; }}
              onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={img} src={source} alt="" draggable={false} onError={() => setFailed(true)}
                onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                style={{ width: `${w * 100}%`, height: `${h * 100}%`, transform: `translate(-50%, -50%)`, marginLeft: `${pos.x * 100}%`, marginTop: `${pos.y * 100}%` }} />
              <div className={s.ring} />
            </div>
            <div className={s.zoom}>
              <ImageIcon size={15} aria-hidden />
              <input type="range" min={1} max={2} step={0.01} value={zoom} onChange={(e) => changeZoom(+e.target.value)} aria-label="Zoom" />
              <ImageIcon size={20} aria-hidden />
            </div>
          </div>
        )}
        <div className={s.buttons}>
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="button" onClick={upload} disabled={busy}>{busy ? "Saving…" : failed ? "Try Again" : "Save Photo"}</button>
        </div>
      </div>
    </div>
  );
}
