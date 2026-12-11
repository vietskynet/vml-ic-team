import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./util";
import { tilt } from "./motion";

const STARS = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37.7) % 100,
  top: (i * 53.3) % 62,
  size: 3 + (i % 3) * 2,
  delay: (i % 7) * 0.45,
  gold: i % 5 === 0,
}));

/** Three pixel layers that drift against the pointer and the scroll: sky, floating islands, crystal ridge. */
export function WorldParallax() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = ref.current;
    if (!sec || prefersReducedMotion()) return;
    const layers = Array.from(sec.querySelectorAll<HTMLElement>("[data-depth]"));
    let mx = 0, my = 0, cx = 0, cy = 0, raf = 0;
    const move = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    const loop = () => {
      const r = sec.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        if (tilt.active) { mx = tilt.x * 0.6; my = tilt.y * 0.6; }
        cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
        const sp = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const k = tilt.active ? 1 : window.innerWidth < 720 ? 0.5 : 1;
        for (const el of layers) {
          const d = Number(el.dataset.depth);
          el.style.transform = `translate3d(${(-cx * d * 70 * k).toFixed(1)}px, ${(-cy * d * 36 * k + sp * d * 140 * k).toFixed(1)}px, 0)`;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    const onShake = () => {
      const r = sec.getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) return;
      sec.classList.remove("is-quake");
      void sec.offsetWidth;
      sec.classList.add("is-quake");
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("ic:shake", onShake);
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("ic:shake", onShake);
    };
  }, []);

  return (
    <section id="the-gioi" ref={ref} className="world" aria-labelledby="world-title">
      <div className="world-layer world-sky" data-depth="0.15">
        <img className="px" src="/assets/sky.webp" alt="" />
      </div>
      <div className="world-stars" data-depth="0.3" aria-hidden="true">
        {STARS.map((s, i) => (
          <i key={i} style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, background: s.gold ? "var(--gold)" : "var(--mist)" }} />
        ))}
      </div>
      <div className="world-layer world-isl" data-depth="0.55">
        <img className="px" src="/assets/islands.webp" alt="Ba hòn đảo bay mang những thành phố pixel" />
      </div>
      <div className="world-layer world-fg" data-depth="1">
        <img className="px" src="/assets/fg.webp" alt="" />
      </div>
      <div className="world-copy">
        <h2 id="world-title" className="world-title">
          Built the world
          <br />
          with imagination.
        </h2>
        <p className="world-sub">
          Thế giới này mọc ra từ đúng một chấm sáng lúc nãy. Mỗi brief mang tới một ý tưởng mới, và mỗi ý tưởng xứng đáng có thế giới của riêng nó.
        </p>
        <a href="#party" className="world-link">
          <span>Gặp người xây</span>
          <span className="world-link-track" aria-hidden="true">
            <i />
          </span>
        </a>
      </div>
    </section>
  );
}
