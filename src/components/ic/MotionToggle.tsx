import { useEffect, useState } from "react";
import { getMotionState, initMotion, onMotionState, requestMotion, stopMotion, type MotionState } from "./motion";

/** Phone-only chip: asks iPhone for sensor access, then confirms once that tilt and shake are live. */
export function MotionToggle() {
  const [st, setSt] = useState<MotionState>("unsupported");
  const [showOn, setShowOn] = useState(false);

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
      <button type="button" className="mt-chip" onClick={() => void requestMotion()}>
        <span className="mt-phone" aria-hidden="true" />
        <span>Bật hiệu ứng lắc máy</span>
      </button>
    );
  }
  if (st === "denied" && showOn) {
    return (
      <p className="mt-chip is-note" role="status">
        Chưa có quyền cảm biến. Mở lại trang để thử lần nữa.
      </p>
    );
  }
  if (st === "on" && showOn) {
    return (
      <p className="mt-chip is-on" role="status">
        <span className="mt-phone is-shaking" aria-hidden="true" />
        <span>Đã bật. Nghiêng hoặc lắc máy thử xem.</span>
      </p>
    );
  }
  return null;
}
