import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./util";

const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

/** ↑ ↑ ↓ ↓ ← → ← → B A turns on chaos mode: pixel rain plus glitching headlines. */
export function Konami() {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let i = 0;
    const key = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === CODE[i] ? i + 1 : k === CODE[0] ? 1 : 0;
      if (i === CODE.length) { i = 0; setOn(true); }
    };
    const evt = () => setOn(true);
    window.addEventListener("keydown", key);
    window.addEventListener("ic:chaos", evt);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("ic:chaos", evt); };
  }, []);

  useEffect(() => {
    if (!on) return;
    document.documentElement.classList.add("chaos");
    const t = window.setTimeout(() => setOn(false), 7000);
    const c = ref.current;
    const ctx = c?.getContext("2d");
    let raf = 0;
    if (c && ctx && !prefersReducedMotion()) {
      const W = (c.width = window.innerWidth), H = (c.height = window.innerHeight);
      const cols = ["#ffd84d", "#b9a3ff", "#efe9ff", "#5b34b0"];
      const drops = Array.from({ length: 160 }, () => ({ x: Math.random() * W, y: -Math.random() * H, v: 3 + Math.random() * 7, s: 6 + Math.floor(Math.random() * 3) * 6, c: cols[Math.floor(Math.random() * 4)] }));
      const loop = () => {
        ctx.clearRect(0, 0, W, H);
        for (const d of drops) {
          d.y += d.v;
          if (d.y > H) { d.y = -20; d.x = Math.random() * W; }
          ctx.fillStyle = d.c;
          ctx.fillRect(Math.round(d.x / 6) * 6, Math.round(d.y / 6) * 6, d.s, d.s);
        }
        raf = requestAnimationFrame(loop);
      };
      loop();
    }
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(raf);
      ctx?.clearRect(0, 0, c!.width, c!.height);
      document.documentElement.classList.remove("chaos");
    };
  }, [on]);

  return (
    <>
      <canvas ref={ref} className="rain" aria-hidden="true" />
      {on && (
        <div className="toast" role="status">
          Chế độ hỗn loạn: BẬT. Đây là team A.I lúc 6 giờ chiều thứ Sáu.
        </div>
      )}
    </>
  );
}
