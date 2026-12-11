import { useEffect, useRef, useState } from "react";
import { fmt, prefersReducedMotion } from "./util";
import { tilt } from "./motion";

const GW = 96, GH = 54, TOTAL = GW * GH;

const STAGES = [
  { at: 0, n: "1", t: "Một ý tưởng", d: "Một chấm sáng. Nhỏ tới mức chỉ người nghĩ ra nó mới thấy." },
  { at: 0.3, n: "16", t: "Một câu chuyện", d: "Ý tưởng được kể thành lời. Người thứ hai bắt đầu thấy nó." },
  { at: 0.6, n: "512", t: "Một bản phác", d: "Ý tưởng có hình, có nhịp, có khung. Cả team cùng nhìn thấy." },
  { at: 0.88, n: fmt(TOTAL), t: "Một thế giới", d: "Đủ chi tiết để người khác bước vào. Ý tưởng giờ đã là thế giới." },
];

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** Scroll grows one idea (shown as a pixel) into thousands of details, until they become the world. */
export function PixelMultiply() {
  const secRef = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const [count, setCount] = useState(1);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const sec = secRef.current, c = cvRef.current;
    if (!sec || !c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const rm = prefersReducedMotion();
    const L = Math.log2(TOTAL);
    let W = 0, H = 0, raf = 0, prog = rm ? 1 : 0, shown = -1, ready = false, jit = 0;
    let cols: string[] = [];
    const order: number[] = [];

    const img = new Image();
    img.src = "/assets/world-sample.png";
    img.onload = () => {
      const o = document.createElement("canvas");
      o.width = GW; o.height = GH;
      const oc = o.getContext("2d");
      if (!oc) return;
      oc.imageSmoothingEnabled = true;
      oc.drawImage(img, 0, 0, GW, GH);
      const d = oc.getImageData(0, 0, GW, GH).data;
      cols = [];
      for (let i = 0; i < TOTAL; i++) cols.push(`rgb(${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]})`);
      const arr = Array.from({ length: TOTAL }, (_, i) => i);
      const r = rng(7);
      for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
      const center = Math.floor(GH / 2) * GW + Math.floor(GW / 2);
      const ci = arr.indexOf(center);
      [arr[0], arr[ci]] = [arr[ci], arr[0]];
      order.splice(0, order.length, ...arr);
      ready = true;
      if (rm) render();
    };

    const resize = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rm) render();
    };

    const render = () => {
      ctx.fillStyle = "#120a24";
      ctx.fillRect(0, 0, W, H);
      const cell = Math.max(W / GW, H / GH);
      const ox = (W - cell * GW) / 2 + tilt.x * cell * 3, oy = (H - cell * GH) / 2 + tilt.y * cell * 3;
      jit *= 0.93;
      const J = jit * cell * 4;
      const p = prog * 1.04;
      const n = Math.max(1, Math.min(TOTAL, Math.floor(Math.pow(2, p * L))));
      if (ready) {
        const grow = 1 + 9 * Math.pow(Math.max(0, 1 - prog), 3.2);
        const goldMix = prog < 0.42;
        for (let k = 0; k < n; k++) {
          const idx = order[k];
          const birth = k === 0 ? 0 : Math.log2(k + 1) / L;
          const t = Math.min(1, Math.max(0, (p - birth) / 0.05));
          const e = 1 - Math.pow(1 - t, 3);
          const par = order[k >> 1];
          const tx = ox + (idx % GW) * cell, ty = oy + Math.floor(idx / GW) * cell;
          const px = ox + (par % GW) * cell, py = oy + Math.floor(par / GW) * cell;
          const jx = J ? Math.sin(k * 12.9898 + jit * 40) * J : 0, jy = J ? Math.cos(k * 78.233 + jit * 40) * J : 0;
          const x = px + (tx - px) * e + jx, y = py + (ty - py) * e + jy;
          const sz = cell * grow * (0.4 + 0.6 * e);
          ctx.fillStyle = goldMix && k % 3 === 0 ? "#ffd84d" : goldMix ? "#b9a3ff" : cols[idx];
          ctx.fillRect(Math.floor(x + cell / 2 - sz / 2), Math.floor(y + cell / 2 - sz / 2), Math.ceil(sz) + 0.5, Math.ceil(sz) + 0.5);
        }
      }
      if (n !== shown) {
        shown = n;
        setCount(n);
        let s = 0;
        for (let i = 0; i < STAGES.length; i++) if (prog >= STAGES[i].at) s = i;
        setStage(s);
      }
    };

    const loop = () => {
      const r = sec.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const target = Math.min(1, Math.max(0, -r.top / span));
      prog += (target - prog) * 0.14;
      if (r.bottom > 0 && r.top < window.innerHeight) render();
      raf = requestAnimationFrame(loop);
    };

    resize();
    const onShake = (ev: Event) => {
      const r = sec.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) jit = Math.max(jit, 0.6 + ((ev as CustomEvent).detail?.power ?? 0.5));
    };
    window.addEventListener("resize", resize);
    window.addEventListener("ic:shake", onShake);
    if (!rm) loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("ic:shake", onShake);
      img.onload = null;
    };
  }, []);

  return (
    <section id="khoi-tao" ref={secRef} className="mult" aria-labelledby="mult-title">
      <div className="mult-stick">
        <canvas ref={cvRef} className="mult-canvas" aria-hidden="true" />
        <div className="mult-shade" aria-hidden="true" />
        <div className="mult-num" aria-live="off">
          <span className="mult-num-val">{fmt(count)}</span>
          <span className="mult-num-lbl pxl">chi tiết mọc ra từ 1 ý tưởng</span>
        </div>
        <div className="mult-panel">
          <h2 id="mult-title" className="mult-title">Một ý tưởng lớn lên thế nào</h2>
          <p className="mult-note">Mỗi ô vuông là một chi tiết sinh ra từ ý tưởng ban đầu. Cuộn để xem nó lớn.</p>
          <ol className="mult-steps">
            {STAGES.map((s, i) => (
              <li key={s.t} className={i === stage ? "is-on" : i < stage ? "is-done" : ""}>
                <span className="mult-step-n pxl">{s.n}</span>
                <span className="mult-step-body">
                  <strong>{s.t}</strong>
                  <span>{s.d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
