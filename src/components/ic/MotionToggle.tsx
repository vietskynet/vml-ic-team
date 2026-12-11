import { useEffect, useState } from "react";
import { getMotionState, initMotion, onMotionState, requestMotion, stopMotion, type MotionState } from "./motion";

/** Phone-only chip: asks iPhone for sensor access, then confirms once that tilt and shake are live. */
export function MotionToggle() {
  const [st, setSt] = useState<MotionState>("unsupported");
  const [showOn, setShowOn] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const off = onMotionState((s) => {
      setSt(s);
      if (s === "on" || s === "denied") {
        setShowOn(true);
        window.setTimeout(() => setShowOn(false), 3800);
      }
    });
    initMotion();
    setSt(getMotionState());
    return () => {
      off();
      stopMotion();
    };
  }, []);

  if (st === "needs-permission") {
    return (
      <button
        type="button"
        className={`mt-chip${compact ? " is-compact" : ""}`}
        onClick={() => void requestMotion()}
        aria-label="Turn on shake effects"
      >
        <span className="mt-phone" aria-hidden="true" />
        <span className="mt-label">Turn on shake effects</span>
      </button>
    );
  }
  if (st === "denied" && showOn) {
    return (
      <p className="mt-chip is-note" role="status">
        No sensor access yet. Reload the page to try again.
      </p>
    );
  }
  if (st === "on" && showOn) {
    return (
      <p className="mt-chip is-on" role="status">
        <span className="mt-phone is-shaking" aria-hidden="true" />
        <span>On. Tilt or shake your phone.</span>
      </p>
    );
  }
  return null;
}
