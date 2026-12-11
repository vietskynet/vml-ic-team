export function Outro() {
  const restart = () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <footer className="outro" aria-labelledby="outro-title">
      <img src="/assets/icons/pixel.png" alt="" width={120} height={120} className="px outro-pixel" />
      <h2 id="outro-title" className="outro-title">Bạn có một ý tưởng? Tụi mình xây thế giới cho nó.</h2>
      <p className="outro-sub">
        Một chấm sáng là đủ để bắt đầu. Mang nó tới team Innovation Content ở VML Việt Nam, phần còn lại để tụi mình lo.
      </p>
      <button type="button" className="outro-start" onClick={restart}>
        <span className="outro-start-blink pxl">Press start</span>
        <span className="outro-start-lbl">Quay về ý tưởng đầu tiên</span>
      </button>
      <p className="outro-cheat pxl">Mã bí mật cho người tò mò: ↑ ↑ ↓ ↓ ← → ← → B A</p>
      <div className="outro-base">
        <span className="pxl">Innovation Content · VML Việt Nam · 2026</span>
        <span className="pxl">Built the world with imagination.</span>
      </div>
    </footer>
  );
}
