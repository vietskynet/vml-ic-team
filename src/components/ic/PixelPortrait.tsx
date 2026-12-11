import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./util";

/** A real photo that resolves out of big pixels when its card is active. */
export function PixelPortrait({ src, alt, sharp }: { src: string; alt: string; sharp: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ img: null as HTMLImageElement | null, block: 28, target: 28, raf: 0 });

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const s = state.current;
    const draw = () => {
      const img = s.img;
      if (!img) return;
      const W = c.width, H = c.height;
      const b = Math.max(1, Math.round(s.block));
      const sw = Math.max(1, Math.round(W / b)), sh = Math.max(1, Math.round(H / b));
      const o = document.createElement("canvas");
      o.width = sw; o.height = sh;
      const oc = o.getContext("2d");
      if (!oc) return;
      const ir = img.width / img.height, cr = W / H;
      let sx = 0, sy = 0, sWd = img.width, sHt = img.height;
      if (ir > cr) { sWd = img.height * cr; sx = (img.width - sWd) / 2; } else { sHt = img.width / cr; sy = 0; }
      oc.drawImage(img, sx, sy, sWd, sHt, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = b <= 1;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(o, 0, 0, sw, sh, 0, 0, W, H);
    };
    const img = new Image();
    img.onload = () => { s.img = img; draw(); };
    img.src = src;
    (c as HTMLCanvasElement & { _draw?: () => void })._draw = draw;
    return () => { cancelAnimationFrame(s.raf); img.onload = null; };
  }, [src]);

  useEffect(() => {
    const c = ref.current as (HTMLCanvasElement & { _draw?: () => void }) | null;
    const s = state.current;
    s.target = sharp ? 1 : 12;
    if (prefersReducedMotion()) { s.block = s.target; c?._draw?.(); return; }
    cancelAnimationFrame(s.raf);
    const step = () => {
      const diff = s.target - s.block;
      if (Math.abs(diff) < 0.6) { s.block = s.target; c?._draw?.(); return; }
      s.block += diff * 0.16;
      c?._draw?.();
      s.raf = requestAnimationFrame(step);
    };
    step();
  }, [sharp]);

  return <canvas ref={ref} width={480} height={600} className="portrait" role="img" aria-label={alt} />;
}
