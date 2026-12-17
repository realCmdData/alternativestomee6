import Link from "next/link";
import { Fragment } from "react";
import type { VariantProps } from "class-variance-authority";
import { Button, type buttonVariants } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";
import { toHtml } from "@/lib/markdown";
import { splitPrice } from "@/lib/price";
import { SITE } from "@/lib/data";

export const Prose = ({ md, className }: { md: string; className?: string }) => (
  <div className={cn("prose", className)} dangerouslySetInnerHTML={{ __html: toHtml(md) }} />
);

type BtnProps = VariantProps<typeof buttonVariants> & { href: string; className?: string; children: React.ReactNode; external?: boolean };

// shadcn Button rendered as a link. External links open in a new tab.
export function ButtonLink({ href, external, children, ...rest }: BtnProps) {
  const isExternal = external ?? /^https?:/.test(href);
  return (
    <Button
      nativeButton={false}
      render={isExternal ? <a href={href} target="_blank" rel="noopener" /> : <Link href={href} />}
      {...rest}
    >
      {children}
    </Button>
  );
}

// Bot logo, or a lettered tile when there isn't one. Plain <img>: logos are tiny static WebP files.
export const Logo = ({ src, name, size = 48, className }: { src?: string; name: string; size?: number; className?: string }) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={cn("shrink-0 rounded-[22%] bg-muted object-cover ring-1 ring-foreground/10", className)}
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
    />
  ) : (
    <span
      className={cn("grid shrink-0 place-items-center rounded-[22%] bg-muted font-semibold text-muted-foreground ring-1 ring-foreground/10", className)}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-hidden="true"
    >
      {name.trim()[0]?.toUpperCase()}
    </span>
  );

// "Free" up front, the paid tiers after it.
export function Price({ price, avoid }: { price: string; avoid?: boolean }) {
  const p = splitPrice(price);
  return (
    <p className="text-sm text-muted-foreground">
      <b className={cn("font-semibold", avoid ? "text-pay" : p.free ? "text-free" : "text-foreground")}>{p.main}</b>
      {p.details.length > 0 && <> · {p.details.join(" · ")}</>}
    </p>
  );
}

// Visible breadcrumbs plus the matching BreadcrumbList structured data for search engines.
export function Crumbs({ items, path }: { items: { href?: string; label: string }[]; path: string }) {
  return (
    <Breadcrumb className="pt-8 pb-6">
      <JsonLd data={crumbLd(items, path)} />
      <BreadcrumbList>
        {items.map((c, i) => (
          <Fragment key={i}>
            {i > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {c.href ? <BreadcrumbLink render={<Link href={c.href} />}>{c.label}</BreadcrumbLink> : <BreadcrumbPage>{c.label}</BreadcrumbPage>}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export const Page = ({ children }: { children: React.ReactNode }) => <div className="mx-auto w-full max-w-5xl px-5">{children}</div>;

// Page title block: h1 with an optional intro line.
export const PageHead = ({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) => (
  <header>
    <h1 className="text-3xl leading-[1.1] font-bold tracking-tight">{title}</h1>
    {children && <div className="mt-3 max-w-[52ch] text-muted-foreground">{children}</div>}
  </header>
);

// The layout every page shares: what this is on the left, the answers on the right.
// On phones `after` drops below the content, so the answers come first.
export const Split = ({ head, after, children }: { head: React.ReactNode; after?: React.ReactNode; children: React.ReactNode }) => (
  <div className="grid gap-x-12 gap-y-8 md:grid-cols-[14rem_minmax(0,1fr)] md:grid-rows-[auto_1fr]">
    <div>{head}</div>
    <div className="min-w-0 md:col-start-2 md:row-span-2 md:row-start-1">{children}</div>
    {after && <div className="self-start md:sticky md:top-22 md:col-start-1 md:row-start-2">{after}</div>}
  </div>
);

export const SideNav = ({ title, links }: { title: string; links: { href: string; label: string }[] }) => (
  <nav aria-label={title}>
    <h2 className="mb-1 text-sm font-semibold">{title}</h2>
    <ul className="text-sm text-muted-foreground">
      {links.map((l) => (
        <li key={l.href}><Link href={l.href} className="block py-1.5 transition-colors hover:text-foreground">{l.label}</Link></li>
      ))}
    </ul>
  </nav>
);

export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);

// Breadcrumb trail for search results, from the same items the page shows.
export const crumbLd = (items: { href?: string; label: string }[], current: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.label,
    item: new URL(c.href ?? current, SITE.url).toString(),
  })),
});
