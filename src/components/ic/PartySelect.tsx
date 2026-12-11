import { useEffect, useRef, useState } from "react";
import { PixelPortrait } from "./PixelPortrait";

const PARTY = [
  {
    key: "ziku", name: "Ziku", role: "Team Lead", cls: "Trưởng party", lv: 99, icon: "crown",
    stats: [["Tầm nhìn", 98], ["Gánh team", 99], ["Duyệt idea lúc 2h sáng", 95], ["Kiên nhẫn chờ render", 64]] as [string, number][],
    skill: "Biến brief mơ hồ thành nhiệm vụ có deadline, rồi kéo cả party về đích.",
  },
  {
    key: "thuan", name: "Thuần", role: "A.I Director", cls: "Đạo diễn máy", lv: 97, icon: "megaphone",
    stats: [["Cảm khung hình", 97], ["Điều khiển seed", 94], ["Phát hiện tay 6 ngón", 99], ["Ngủ đủ giấc", 31]] as [string, number][],
    skill: "Bắt A.I diễn đúng vai, từ cú máy đầu tiên tới cú cắt cuối cùng.",
  },
  {
    key: "nguyen", name: "Nguyên", role: "Jr. Art Director · A.I Prompter", cls: "Phù thủy prompt", lv: 94, icon: "wand",
    stats: [["Sức mạnh thần chú", 96], ["Mắt thẩm mỹ", 92], ["Thử 50 biến thể", 98], ["Viết prompt ngắn", 12]] as [string, number][],
    skill: "Một câu thần chú ra mười phong cách. Câu thần chú đó dài khoảng 400 chữ.",
  },
  {
    key: "tuanh", name: "Tú Anh", role: "Copywriter", cls: "Công chúa trái múi giờ", lv: 95, icon: "pen",
    stats: [["Chữ nghĩa", 98], ["Headline sát thương", 95], ["Đọc insight", 93], ["Giờ giấc ổn định", 8]] as [string, number][],
    skill: "Viết chữ cho người đọc, viết prompt cho máy hiểu. Gửi file lúc múi giờ của mình còn sáng.",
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
    const full = `${PARTY[sel].name} đã vào party. Kỹ năng đặc biệt: ${PARTY[sel].skill}`;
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
    <section id="party" ref={secRef} className="party" aria-labelledby="party-title">
      <div className="party-head">
        <p className="party-kicker pxl">Những người xây thế giới</p>
        <h2 id="party-title" className="party-title">Chọn nhân vật</h2>
        <p className="party-sub">Bốn người, bốn kiểu tưởng tượng. Vuốt hoặc chạm vào thẻ để xem chỉ số, hoặc lắc máy để quay số. Ảnh thật, chỉ số hơi phóng đại.</p>
      </div>

      <div ref={gridRef} className="party-grid" role="tablist" aria-label="Thành viên team">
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
                <PixelPortrait src={`/assets/team/${p.key}.jpg`} alt={`Chân dung ${p.name}`} sharp={on} />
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
