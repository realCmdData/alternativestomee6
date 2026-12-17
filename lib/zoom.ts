// Geometry for the image viewer. s = 1 fits the image to the stage; x and y move it from the center, in pixels.
export type View = { s: number; x: number; y: number };
type Size = { w: number; h: number };
type Point = { x: number; y: number };

export const FIT: View = { s: 1, x: 0, y: 0 };
export const MAX = 6;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
export const fitScale = (stage: Size, img: Size) => Math.min(stage.w / img.w, stage.h / img.h);

/** Keeps the zoom in range and the image from being dragged off the stage. */
export function place({ s, x, y }: View, stage: Size, img: Size): View {
  const zoom = clamp(s, 1, MAX);
  const k = fitScale(stage, img) * zoom;
  const mx = Math.max(0, (img.w * k - stage.w) / 2);
  const my = Math.max(0, (img.h * k - stage.h) / 2);
  return { s: zoom, x: clamp(x, -mx, mx), y: clamp(y, -my, my) };
}

/** Zooms to s while the spot under p (measured from the center) stays where it is. */
export function zoomAt(v: View, s: number, p: Point, stage: Size, img: Size): View {
  const zoom = clamp(s, 1, MAX);
  const r = zoom / v.s;
  return place({ s: zoom, x: p.x - (p.x - v.x) * r, y: p.y - (p.y - v.y) * r }, stage, img);
}
