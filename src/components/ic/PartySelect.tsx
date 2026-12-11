import { useEffect, useRef, useState } from "react";
import { PixelPortrait } from "./PixelPortrait";

const PARTY = [
  {
    key: "ziku", name: "Ziku", role: "Team Lead", cls: "Party Leader", lv: 99, icon: "crown",
    stats: [["Vision", 98], ["Carrying the team", 99], ["Approving ideas at 2 a.m.", 95], ["Patience while rendering", 64]] as [string, number][],
    skill: "Turns a fuzzy brief into a quest with a deadline, then drags the whole party across the finish line.",
  },
  {
    key: "thuan", name: "Thuần", role: "A.I Director", cls: "Machine Whisperer", lv: 97, icon: "megaphone",
    stats: [["Eye for framing", 97], ["Seed control", 94], ["Spotting six-fingered hands", 99], ["Hours of sleep", 31]] as [string, number][],
    skill: "Gets the A.I to stay in character, from the first shot to the final cut.",
  },
  {
    key: "nguyen", name: "Nguyên", role: "Jr. Art Director · A.I Prompter", cls: "Prompt Wizard", lv: 94, icon: "wand",
    stats: [["Spell power", 96], ["Taste", 92], ["Trying 50 variations", 98], ["Writing short prompts", 12]] as [string, number][],
    skill: "One spell, ten styles. The spell is roughly 400 words long.",
  },
  {
    key: "tuanh", name: "Tú Anh", role: "Copywriter", cls: "Off-Timezone Princess", lv: 95, icon: "pen",
    stats: [["Wordsmithing", 98], ["Headline damage", 95], ["Insight reading", 93], ["Regular sleep schedule", 8]] as [string, number][],
    skill: "Writes copy for humans and prompts for machines. Files arrive on her own time zone.",
  },
];

export function PartySelect() {
  const [sel, setSel] = useState(0);
  const [typed, setTyped] = useState(PARTY[0].skill);
  const secRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const selRef = useRef(0);
  selRef.current = sel;
  const first = useRef(true);
  const m = PARTY[sel];

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const sec = secRef.current;
      if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.6 || r.bottom < window.innerHeight * 0.4) return;
      if (e.key === "ArrowRight") { setSel((s) => (s + 1) % PARTY.length); e.preventDefault(); }
      if (e.key === "ArrowLeft") { setSel((s) => (s + PARTY.length - 1) % PARTY.length); e.preventDefault(); }
    };
    const onShake = () => {
      const sec = secRef.current;
      if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.7 || r.bottom < window.innerHeight * 0.3) return;
      const cur = selRef.current;
      const next = (cur + 1 + Math.floor(Math.random() * (PARTY.length - 1))) % PARTY.length;
      setSel(next);
      const g = gridRef.current;
      const card = g?.children[next] as HTMLElement | undefined;
      if (card && g && g.scrollWidth > g.clientWidth + 4) {
        g.scrollTo({ left: card.offsetLeft - (g.clientWidth - card.offsetWidth) / 2, behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", key);
    window.addEventListener("ic:shake", onShake);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("ic:shake", onShake);
    };
  }, []);

  useEffect(() => {
    const g = gridRef.current;
    if (!g) return;
    let t = 0;
    const onScroll = () => {
      if (g.scrollWidth <= g.clientWidth + 4) return;
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const mid = g.getBoundingClientRect().left + g.clientWidth / 2;
        let best = 0, bd = Infinity;
        Array.from(g.children).forEach((el, i) => {
          const r = el.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - mid);
          if (d < bd) { bd = d; best = i; }
        });
        setSel(best);
      }, 90);
    };
    g.addEventListener("scroll", onScroll, { passive: true });
    return () => { g.removeEventListener("scroll", onScroll); window.clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const full = `${PARTY[sel].name} joined the party. Special skill: ${PARTY[sel].skill}`;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setTyped(full); return; }
    let i = 0;
    setTyped("");
    const t = window.setInterval(() => {
      i += 2;
      setTyped(full.slice(0, i));
      if (i >= full.length) window.clearInterval(t);
    }, 18);
    return () => window.clearInterval(t);
  }, [sel]);

  return (
    <section id="team" ref={secRef} className="party" aria-labelledby="party-title">
      <div className="party-head">
        <p className="party-kicker pxl">The world builders</p>
        <h2 id="party-title" className="party-title">Choose your character</h2>
        <p className="party-sub">Four people, four kinds of imagination. Swipe or tap a card to see the stats, or shake your phone to spin. Real photos, slightly inflated stats.</p>
      </div>

      <div ref={gridRef} className="party-grid" role="tablist" aria-label="Team members">
        {PARTY.map((p, i) => {
          const on = i === sel;
          return (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="party-dialog"
              className={`card${on ? " is-on" : ""}`}
              onClick={() => setSel(i)}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") setSel(i); }}
            >
              <span className="card-arrow" aria-hidden="true" />
              <span className="card-lv pxl">Lv.{p.lv}</span>
              <span className="card-photo">
                <PixelPortrait src={`/assets/team/${p.key}.jpg`} alt={`Portrait of ${p.name}`} sharp={on} />
              </span>
              <span className="card-id">
                <img src={`/assets/icons/${p.icon}.png`} alt="" width={40} height={40} className="px" />
                <span>
                  <strong>{p.name}</strong>
                  <em>{p.role}</em>
                </span>
              </span>
              <span className="card-cls pxl">{p.cls}</span>
              <span className="card-stats">
                {p.stats.map(([k, v]) => (
                  <span key={k} className="stat">
                    <span className="stat-k">{k}</span>
                    <span className="stat-bar" aria-hidden="true">
                      <i style={{ width: `${v}%` }} />
                    </span>
                    <span className="stat-v pxl">{v}</span>
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div id="party-dialog" className="dialog" role="tabpanel" aria-live="polite">
        <img src={`/assets/icons/${m.icon}.png`} alt="" width={64} height={64} className="px dialog-icon" />
        <div>
          <p className="dialog-name pxl">{m.name} · {m.cls}</p>
          <p className="dialog-text">{typed}<span className="dialog-caret" aria-hidden="true" /></p>
        </div>
        <div className="dialog-keys pxl" aria-hidden="true">
          <kbd>←</kbd>
          <kbd>→</kbd>
        </div>
      </div>
    </section>
  );
}
