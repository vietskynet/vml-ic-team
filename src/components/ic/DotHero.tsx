import { useEffect, useRef, useState } from "react";
import { fmt, prefersReducedMotion } from "./util";
import { tilt } from "./motion";

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; gold: boolean };

/** One glowing pixel (an idea) in a field of dots. It follows the pointer or a finger, and wanders on its own when nobody touches it. */
export function DotHero() {
  const ref = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<(x?: number, y?: number) => void>(() => {});
  const [count, setCount] = useState(1);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const rm = prefersReducedMotion();
    let W = 0, H = 0, raf = 0, GAP = 24, lastInput = -1e9;
    let dots: Dot[] = [];
    const sparks: Spark[] = [];
    const m = { x: 0, y: 0 };
    const core = { x: 0, y: 0 };
    const home = () => (W < 720 ? { x: W * 0.5, y: H * 0.3 } : { x: W * 0.68, y: H * 0.42 });

    const resize = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      GAP = W < 720 ? 26 : 24;
      dots = [];
      for (let y = GAP / 2; y < H; y += GAP) for (let x = GAP / 2; x < W; x += GAP) dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
      const h = home(); core.x = h.x; core.y = h.y;
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H);
      const h = home();
      let tx = h.x, ty = h.y;
      if (now - lastInput < 2500) { tx = m.x; ty = m.y; }
      else if (tilt.active) {
        tx = h.x + tilt.x * W * 0.42;
        ty = h.y + tilt.y * H * 0.28;
      }
      else if (!rm) {
        const t = now / 1000;
        tx = h.x + Math.sin(t * 0.7) * Math.min(W * 0.22, 160);
        ty = h.y + Math.sin(t * 1.1) * Math.min(H * 0.12, 70);
      }
      core.x += (tx - core.x) * 0.07;
      core.y += (ty - core.y) * 0.07;
      const R = W < 720 ? 120 : 160;
      for (const d of dots) {
        const dx = d.x - core.x, dy = d.y - core.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < R) { const f = (1 - dist / R) * 2.4; d.vx += (dx / dist) * f; d.vy += (dy / dist) * f; }
        d.vx += (d.hx - d.x) * 0.045; d.vy += (d.hy - d.y) * 0.045;
        d.vx *= 0.82; d.vy *= 0.82; d.x += d.vx; d.y += d.vy;
        const near = Math.max(0, 1 - dist / (R * 1.7));
        const s = 2 + near * 3;
        ctx.fillStyle = near > 0.55 ? `rgba(255,216,77,${0.35 + near * 0.6})` : `rgba(185,163,255,${0.16 + near * 0.7})`;
        ctx.fillRect(Math.round(d.x - s / 2), Math.round(d.y - s / 2), s, s);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx; p.y += p.vy; p.vx *= 0.955; p.vy *= 0.955; p.life -= 0.011;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = p.gold ? `rgba(255,216,77,${p.life})` : `rgba(239,233,255,${p.life})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 6, 6);
      }
      const S = 22 * (1 + Math.sin(now / 380) * 0.08);
      ctx.fillStyle = "rgba(255,216,77,0.10)"; ctx.fillRect(core.x - S * 2, core.y - S * 2, S * 4, S * 4);
      ctx.fillStyle = "rgba(255,216,77,0.22)"; ctx.fillRect(core.x - S, core.y - S, S * 2, S * 2);
      ctx.fillStyle = "#ffd84d"; ctx.fillRect(Math.round(core.x - S / 2), Math.round(core.y - S / 2), Math.round(S), Math.round(S));
      ctx.fillStyle = "#fff6cc"; ctx.fillRect(Math.round(core.x - S / 2), Math.round(core.y - S / 2), Math.round(S / 3), Math.round(S / 3));
    };

    const loop = (now: number) => {
      const r = c.getBoundingClientRect();
      if (r.bottom > 0) draw(now);
      raf = requestAnimationFrame(loop);
    };
    const toLocal = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientY >= r.top && e.clientY <= r.bottom };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      if (!p.inside) return;
      m.x = p.x; m.y = p.y; lastInput = performance.now();
    };
    burstRef.current = (x?: number, y?: number) => {
      if (x !== undefined && y !== undefined) { m.x = x; m.y = y; core.x = x; core.y = y; lastInput = performance.now(); }
      for (let i = 0; i < 56; i++) {
        const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 8;
        sparks.push({ x: core.x, y: core.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, gold: Math.random() < 0.5 });
      }
      setCount((n) => n + 1);
      if (rm) draw(performance.now());
    };
    const onDown = (e: PointerEvent) => { const p = toLocal(e); burstRef.current(p.x, p.y); };

    const onShake = () => {
      const r = c.getBoundingClientRect();
      if (r.bottom > window.innerHeight * 0.3 && r.top < window.innerHeight * 0.5) burstRef.current();
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("ic:shake", onShake);
    c.addEventListener("pointerdown", onDown);
    if (rm) draw(0);
    else { window.addEventListener("pointermove", onMove, { passive: true }); raf = requestAnimationFrame(loop); }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("ic:shake", onShake);
      c.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <canvas ref={ref} className="hero-canvas" aria-hidden="true" />
      <div className="hero-copy">
        <p className="hero-kicker pxl">VML Việt Nam · Team Innovation Content</p>
        <h1 id="hero-title" className="hero-title">
          Mọi thế giới bắt đầu từ <span className="hero-one">một ý tưởng.</span>
        </h1>
        <p className="hero-sub">
          Chấm sáng kia là một ý tưởng. Còn nhỏ, chưa ai hiểu nó là gì. Tụi mình ở đây để biến nó thành cả một thế giới.
        </p>
        <div className="hero-actions">
          <button type="button" className="hero-dup" onClick={() => burstRef.current()}>
            <span className="hero-dup-key pxl" aria-hidden="true">+1</span>
            <span>Thả một ý tưởng</span>
          </button>
          <p className="hero-count pxl" aria-live="polite">
            Ý tưởng đã thả: <strong>{fmt(count)}</strong>
          </p>
        </div>
      </div>
      <p className="hero-hint pxl" aria-hidden="true">chạm hoặc di chuột để dẫn ý tưởng</p>
      <p className="hero-hint-m pxl" aria-hidden="true">Chạm, nghiêng hoặc lắc máy thử xem</p>
    </section>
  );
}
