import Link from "next/link";
import { toHtml } from "@/lib/markdown";
import { splitPrice } from "@/lib/price";

export const Prose = ({ md }: { md: string }) => <div className="prose" dangerouslySetInnerHTML={{ __html: toHtml(md) }} />;

export const Chevron = () => (
  <svg className="chev" viewBox="0 0 8 14" aria-hidden="true">
    <path d="m1 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Bot logo, or a lettered tile when there isn't one. Plain <img>: logos are tiny static WebP files.
export const Logo = ({ src, name, size = 48 }: { src?: string; name: string; size?: number }) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="logo" src={src} alt="" width={size} height={size} loading="lazy" decoding="async" />
  ) : (
    <span className="logo mono" style={{ width: size, height: size, fontSize: size * 0.45 }} aria-hidden="true">
      {name.trim()[0]?.toUpperCase()}
    </span>
  );

// The price as a headline ("Free") with the paid tiers listed under it.
export function Price({ price, avoid, size = "l" }: { price: string; avoid?: boolean; size?: "l" | "m" }) {
  const p = splitPrice(price);
  return (
    <div className={`price ${size}${p.free && !avoid ? " free" : ""}${avoid ? " avoid" : ""}`}>
      <span className="price-main">{p.main}</span>
      {p.details.length > 0 && <span className="price-more">{p.details.join(" · ")}</span>}
    </div>
  );
}

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((c, i) => (
        <span key={i} style={{ display: "contents" }}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);
