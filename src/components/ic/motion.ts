/**
 * Phone motion sensors, shared by every section.
 * - tilt.x / tilt.y: how far the phone leans, smoothed, -1..1 (0 = how the visitor naturally holds it).
 * - "ic:shake" window event: one firm shake. Three shakes in a row also fire "ic:chaos".
 * iPhone needs a tap to grant access (requestMotion); Android starts on its own.
 */
export const tilt = { x: 0, y: 0, active: false };

type PermFn = () => Promise<"granted" | "denied">;
type WithPerm = { requestPermission?: PermFn };

let started = false;
let base: { b: number; g: number } | null = null;
let raw = { x: 0, y: 0 };
let raf = 0;
let lastShake = 0;
let shakes: number[] = [];
const listeners = new Set<(s: MotionState) => void>();

export type MotionState = "unsupported" | "needs-permission" | "on" | "denied";
let state: MotionState = "unsupported";

function setState(s: MotionState) {
  state = s;
  listeners.forEach((fn) => fn(s));
}
export function getMotionState() {
  return state;
}
export function onMotionState(fn: (s: MotionState) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

function onOrient(e: DeviceOrientationEvent) {
  if (e.beta == null || e.gamma == null) return;
  if (!tilt.active) {
    tilt.active = true;
    setState("on");
  }
  let b = e.beta, g = e.gamma;
  const angle = (screen.orientation && screen.orientation.angle) || 0;
  if (angle === 90) [b, g] = [-g, b];
  else if (angle === 270 || angle === -90) [b, g] = [g, -b];
  if (!base) base = { b, g };
  // slowly re-centre so whatever angle the visitor holds becomes "level"
  base.b += (b - base.b) * 0.004;
  base.g += (g - base.g) * 0.004;
  raw = { x: clamp((g - base.g) / 28), y: clamp((b - base.b) / 28) };
}

function onMotion(e: DeviceMotionEvent) {
  const a = e.acceleration;
  let mag = 0;
  if (a && a.x != null && a.y != null && a.z != null) mag = Math.hypot(a.x, a.y, a.z);
  else {
    const g = e.accelerationIncludingGravity;
    if (!g || g.x == null || g.y == null || g.z == null) return;
    mag = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81);
  }
  const now = performance.now();
  if (mag > 14 && now - lastShake > 650) {
    lastShake = now;
    window.dispatchEvent(new CustomEvent("ic:shake", { detail: { power: Math.min(1, mag / 30) } }));
    if (navigator.vibrate) {
      try {
        navigator.vibrate(30);
      } catch {
        /* not allowed */
      }
    }
    shakes = shakes.filter((t) => now - t < 2200);
    shakes.push(now);
    if (shakes.length >= 3) {
      shakes = [];
      window.dispatchEvent(new Event("ic:chaos"));
    }
  }
}

function tick() {
  tilt.x += (raw.x - tilt.x) * 0.12;
  tilt.y += (raw.y - tilt.y) * 0.12;
  const r = document.documentElement.style;
  r.setProperty("--tx", tilt.x.toFixed(3));
  r.setProperty("--ty", tilt.y.toFixed(3));
  raf = requestAnimationFrame(tick);
}

function listen() {
  if (started) return;
  started = true;
  window.addEventListener("deviceorientation", onOrient);
  window.addEventListener("devicemotion", onMotion);
  raf = requestAnimationFrame(tick);
}

/** Call once on load. Decides whether the page can use the sensors and starts them where no permission is needed. */
export function initMotion() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(pointer: coarse)").matches) return;
  if (!("DeviceOrientationEvent" in window)) return;
  const needs = typeof (DeviceOrientationEvent as unknown as WithPerm).requestPermission === "function";
  // Listen right away: Android delivers events without asking. The first real reading switches the state to "on",
  // which hides the button. iPhone stays silent until the visitor taps it.
  if (needs) setState("needs-permission");
  listen();
}

/** iPhone: must be called from a tap. */
export async function requestMotion() {
  try {
    const O = DeviceOrientationEvent as unknown as WithPerm;
    const M = (window.DeviceMotionEvent as unknown as WithPerm) || {};
    const res = await O.requestPermission!();
    if (M.requestPermission) await M.requestPermission().catch(() => "denied");
    if (res === "granted") listen();
    else setState("denied");
  } catch {
    setState("denied");
  }
}

export function stopMotion() {
  cancelAnimationFrame(raf);
  window.removeEventListener("deviceorientation", onOrient);
  window.removeEventListener("devicemotion", onMotion);
  started = false;
}
