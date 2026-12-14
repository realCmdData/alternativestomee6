import Link from "next/link";
import { toHtml } from "@/lib/markdown";

export const Prose = ({ md }: { md: string }) => <div className="prose" dangerouslySetInnerHTML={{ __html: toHtml(md) }} />;

export const Chevron = () => (
  <svg className="chev" viewBox="0 0 8 14" aria-hidden="true">
    <path d="m1 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PriceChip = ({ price }: { price: string }) => (
  <span className={`chip${/^free\b/i.test(price) ? " free" : ""}`}>{price}</span>
);

export const Mee6Chip = ({ premium }: { premium: boolean }) =>
  premium ? <span className="chip pay">Paid on MEE6</span> : <span className="chip">Free on MEE6</span>;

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
