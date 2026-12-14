// "Free · Premium $5/mo" → headline "Free", details ["Premium $5/mo"]. Keeps the price readable at a glance.
export function splitPrice(price: string) {
  const [first, ...rest] = price.split(/\s+·\s+/);
  const m = first.match(/^free\b[\s,]*(.*)$/i);
  if (!m) return { free: false, main: first, details: rest };
  const extra = m[1] ? [m[1]] : []; // "for 10 messages" reads on from "Free"
  return { free: true, main: "Free", details: [...extra, ...rest] };
}
