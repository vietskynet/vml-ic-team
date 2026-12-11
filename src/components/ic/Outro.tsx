export function Outro() {
  const restart = () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <footer className="outro" aria-labelledby="outro-title">
      <img src="/assets/icons/pixel.png" alt="" width={120} height={120} className="px outro-pixel" />
      <h2 id="outro-title" className="outro-title">Got an idea? We'll build it a world.</h2>
      <p className="outro-sub">
        One glowing dot is enough to start. Bring it to the Innovation Content team at VML Vietnam and leave the rest to us.
      </p>
      <button type="button" className="outro-start" onClick={restart}>
        <span className="outro-start-blink pxl">Press start</span>
        <span className="outro-start-lbl">Back to the first idea</span>
      </button>
      <p className="outro-cheat pxl">Secret code for the curious: ↑ ↑ ↓ ↓ ← → ← → B A</p>
      <div className="outro-base">
        <span className="pxl">Innovation Content · VML Vietnam · 2026</span>
        <span className="pxl">Built the world with imagination.</span>
      </div>
    </footer>
  );
}
