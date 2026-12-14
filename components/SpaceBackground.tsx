"use client";
import { useEffect, useRef } from "react";

// On load a 🚫 draws itself (ring like a clock hand, then the slash), bursts into particles,
// and the particles settle into a twinkling starfield. One canvas pixel per CSS pixel, dithered
// against an 8×8 Bayer matrix, written straight into the image buffer each frame.

const B8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) * 4); // thresholds on a 0–255 scale
const TH = 0.2; // ring and slash thickness, as a share of the radius
const MID = 1 - TH / 2;
const FILL = 0.78; // share of dots lit inside the sign
const BREAK = 2.4; // seconds until the sign bursts
const SETTLED = 10; // after this only the stars twinkle, at a lower frame rate

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, t: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 3;
const easeInOut = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Value of the 🚫 at coords normalized to its radius: FILL inside, a soft dithered glow just outside.
function shapeVal(x: number, y: number, ring: boolean, slash: boolean) {
  let d = 9;
  if (ring) d = Math.abs(Math.hypot(x, y) - MID) - TH / 2;
  if (slash) {
    const s = clamp((x + y) / Math.SQRT2, -MID, MID);
    d = Math.min(d, Math.hypot(x - s / Math.SQRT2, y - s / Math.SQRT2) - TH / 2);
  }
  return d < 0 ? FILL : d < 0.2 ? 0.42 * Math.exp(-d * 13) : 0;
}

type Star = { x: number; y: number; z: number; ph: number; sp: number; br: boolean; th: number; big: boolean };
type Part = { x: number; y: number; vx: number; vy: number; c: number; ph: number; sp: number; br: boolean; th: number };

export default function SpaceBackground() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current, wrap = box.current;
    const ctx = el?.getContext("2d");
    if (!el || !wrap || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const rgba = (r: number, g: number, b: number, a: number) => ((Math.round(a * 255) << 24) | (b << 16) | (g << 8) | r) >>> 0;
    let star = 0, bright = 0, red = 0;
    const setColors = () => {
      [star, bright, red] = dark.matches
        ? [rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0.75), rgba(229, 72, 77, 0.4)]
        : [rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0.5), rgba(220, 38, 38, 0.3)];
    };

    let w = 0, h = 0, cx = 0, cy = 0, R = 0;
    let img: ImageData, buf: Uint32Array, stars: Star[] = [], parts: Part[] | null = null;
    // The sign is worked out once per size into byte arrays: ring and slash values (0–255), and
    // how far along each one's draw-in animation a pixel sits (0–255). Frames only look these up.
    let ext = 0, bw = 0, vR: Uint8Array, vS: Uint8Array, aR: Uint8Array, aS: Uint8Array;
    const size = () => {
      w = wrap.clientWidth; h = wrap.clientHeight;
      el.width = w; el.height = h;
      cx = w / 2; cy = h * 0.42; R = Math.min(w * 0.36, h * 0.34);
      img = ctx.createImageData(w, h);
      ext = Math.ceil(R * 1.2); bw = 2 * ext;
      vR = new Uint8Array(bw * bw); vS = new Uint8Array(bw * bw); aR = new Uint8Array(bw * bw); aS = new Uint8Array(bw * bw);
      for (let by = 0; by < bw; by++)
        for (let bx = 0; bx < bw; bx++) {
          const k = by * bw + bx, nx = (bx - ext + 0.5) / R, ny = (by - ext + 0.5) / R;
          vR[k] = shapeVal(nx, ny, true, false) * 255;
          vS[k] = shapeVal(nx, ny, false, true) * 255;
          aR[k] = (((Math.atan2(nx, -ny) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)) * 255;
          aS[k] = clamp(((nx + ny) / Math.SQRT2 + MID) / (2 * MID)) * 255;
        }
      buf = new Uint32Array(img.data.buffer);
      const r = rng(7);
      stars = Array.from({ length: Math.round((w * h) / 900) }, () => ({ x: r() * w, y: r() * h, z: 0.2 + r() * 0.8, ph: r() * 7, sp: 0.6 + r() * 2.2, br: r() < 0.28, th: r() * 0.85, big: r() < 0.08 }));
      parts = null;
    };

    const put = (x: number, y: number, c: number) => {
      if (x >= 0 && y >= 0 && x < w && y < h) buf[(y | 0) * w + (x | 0)] = c;
    };

    // ring: how much of the ring is drawn in (0–1); slash likewise. Negative hides that part.
    const sign = (level: number, ring: number, slash: number) => {
      if (level <= 0) return;
      const P = ring * 255, Q = slash < 0 ? -1 : slash * 255;
      const x0 = Math.round(cx) - ext, y0 = Math.round(cy) - ext;
      for (let by = Math.max(0, -y0); by < Math.min(bw, h - y0); by++) {
        const y = y0 + by, row = (y & 7) * 8, out = y * w;
        for (let bx = Math.max(0, -x0); bx < Math.min(bw, w - x0); bx++) {
          const k = by * bw + bx;
          let v = aR[k] <= P ? vR[k] : 0;
          if (aS[k] <= Q && vS[k] > v) v = vS[k];
          if (v * level > B8[row + ((x0 + bx) & 7)]) buf[out + x0 + bx] = red;
        }
      }
    };

    const burst = () => {
      const r = rng(3), cand: number[] = [];
      for (let y = Math.max(0, (cy - R) | 0); y < Math.min(h, cy + R); y += 2)
        for (let x = Math.max(0, (cx - R) | 0); x < Math.min(w, cx + R); x += 2)
          if (shapeVal((x + 0.5 - cx) / R, (y + 0.5 - cy) / R, true, true) >= FILL) cand.push(x, y);
      const step = Math.max(1, Math.ceil(cand.length / 2 / 2600));
      parts = [];
      for (let k = 0; k < cand.length; k += 2 * step) {
        const x = cand[k], y = cand[k + 1], dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, sp = (0.2 + r() * 1.1) * R;
        parts.push({ x, y, vx: (dx / d) * sp + (r() - 0.5) * R * 0.2, vy: (dy / d) * sp + (r() - 0.5) * R * 0.2, c: r(), ph: r() * 7, sp: 0.6 + r() * 2, br: r() < 0.3, th: r() * 0.7 });
      }
    };

    const draw = (t: number) => {
      buf.fill(0);
      if (t < BREAK) {
        const p = easeInOut(t / 1.1), q = easeOut((t - 0.95) / 0.45);
        sign(1, p, q > 0 ? q : -1);
      } else {
        if (!parts) burst();
        const e = t - BREAK, f = (1 - Math.exp(-1.1 * e)) / 1.1, mix = e / 2.2, fade = ss(0.6, 5, e);
        sign((1 - ss(0, 0.45, e)) * 0.6, 1, 1);
        if (fade > 0)
          for (const s of stars) {
            if (fade * (0.72 + 0.28 * Math.sin(t * s.sp + s.ph)) < s.th) continue;
            const x = (((s.x + t * s.z * 1.5) % w) + w) % w;
            put(x, s.y, s.br ? bright : star);
            if (s.big && fade > 0.6) { put(x + 1, s.y, star); put(x - 1, s.y, star); put(x, s.y + 1, star); put(x, s.y - 1, star); }
          }
        for (const p of parts!) {
          const x = p.x + p.vx * f + e * 0.9, y = p.y + p.vy * f;
          if (p.c > mix) { put(x, y, red); put(x + 1, y, red); put(x, y + 1, red); put(x + 1, y + 1, red); }
          else if (0.72 + 0.28 * Math.sin(t * p.sp + p.ph) > p.th) put(x, y, p.br ? bright : star);
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    setColors();
    size();
    let start = performance.now(), raf = 0, last = 0, hiddenAt = 0, width = wrap.clientWidth;
    const now = () => (still ? 30 : (performance.now() - start) / 1000);
    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      const t = (ts - start) / 1000;
      if (ts - last < 1000 / (t > SETTLED ? 10 : 30)) return;
      last = ts;
      draw(t);
    };
    if (still) draw(30);
    else raf = requestAnimationFrame(loop);

    const onResize = () => {
      // Phones change the height as the address bar slides; only a width change needs a rebuild.
      if (wrap.clientWidth === width) return;
      width = wrap.clientWidth;
      size();
      draw(now());
    };
    const onVis = () => {
      if (still) return;
      if (document.hidden) { cancelAnimationFrame(raf); hiddenAt = performance.now(); }
      else { start += performance.now() - hiddenAt; raf = requestAnimationFrame(loop); }
    };
    const onScheme = () => { setColors(); draw(now()); };
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    dark.addEventListener("change", onScheme);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      dark.removeEventListener("change", onScheme);
    };
  }, []);

  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden">
      <canvas ref={canvas} className="block" />
    </div>
  );
}
