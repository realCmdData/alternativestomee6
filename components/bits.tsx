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

// The price as a headline ("Free") with the paid tiers under it.
export function Price({ price, avoid, size = "lg", align = "start" }: { price: string; avoid?: boolean; size?: "lg" | "md"; align?: "start" | "end" }) {
  const p = splitPrice(price);
  return (
    <div className={cn("grid gap-1", align === "end" ? "justify-items-end text-right" : "justify-items-start")}>
      <span
        className={cn(
          "font-heading leading-none font-bold tracking-tight whitespace-nowrap",
          size === "lg" ? "text-3xl sm:text-4xl" : "text-2xl",
          avoid ? "text-pay" : p.free ? "text-free" : "text-foreground",
        )}
      >
        {p.main}
      </span>
      {p.details.length > 0 && <span data-slot="price-more" className="max-w-[26ch] text-sm text-muted-foreground">{p.details.join(" · ")}</span>}
    </div>
  );
}

// Visible breadcrumbs plus the matching BreadcrumbList structured data for search engines.
export function Crumbs({ items, path }: { items: { href?: string; label: string }[]; path: string }) {
  return (
    <Breadcrumb className="pt-10">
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

// Page title block: h1 with an optional intro line.
export const PageHead = ({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) => (
  <header className="pt-5 pb-10">
    <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">{title}</h1>
    {children && <div className="mt-4 max-w-[46ch] text-lg text-muted-foreground sm:text-xl">{children}</div>}
  </header>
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
