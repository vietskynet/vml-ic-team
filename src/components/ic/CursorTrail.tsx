import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./util";

type P = { x: number; y: number; vy: number; life: number; s: number; gold: boolean };

/** Pixels shed behind the pointer, like a sprite leaving bits of itself behind. */
export function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let W = 0, H = 0, raf = 0, lx = 0, ly = 0;
    const ps: P[] = [];
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const move = (e: PointerEvent) => {
      const d = Math.hypot(e.clientX - lx, e.clientY - ly);
      lx = e.clientX; ly = e.clientY;
      const n = Math.min(4, Math.floor(d / 10));
      for (let i = 0; i < n; i++) {
        ps.push({ x: e.clientX + (Math.random() - 0.5) * 10, y: e.clientY + (Math.random() - 0.5) * 10, vy: 0.4 + Math.random(), life: 1, s: 3 + Math.floor(Math.random() * 4), gold: Math.random() < 0.3 });
      }
      if (ps.length > 220) ps.splice(0, ps.length - 220);
    };
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.y += p.vy; p.life -= 0.025;
        if (p.life <= 0) { ps.splice(i, 1); continue; }
        ctx.fillStyle = p.gold ? `rgba(255,216,77,${p.life})` : `rgba(185,163,255,${p.life})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
      }
      raf = requestAnimationFrame(loop);
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} className="trail" aria-hidden="true" />;
}
