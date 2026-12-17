import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { JsonLd } from "@/components/bits";
import MobileNav from "@/components/MobileNav";
import { SITE } from "@/lib/data";
import "./globals.css";

const font = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted" });

const description =
  "MEE6 charges €12 a month for most of its plugins. Find free and fairer Discord bots for leveling, moderation, welcome messages, tickets, reaction roles and more, compared feature by feature.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Alternatives to MEE6: free Discord bots that do it better", template: "%s · Alternatives to MEE6" },
  description,
  applicationName: SITE.name,
  keywords: [
    "MEE6 alternative",
    "MEE6 alternatives",
    "free MEE6 alternative",
    "Discord bot",
    "Discord leveling bot",
    "Discord moderation bot",
    "Discord ticket bot",
    "reaction roles bot",
    "welcome bot",
    "MEE6 premium",
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  category: "technology",
  alternates: { canonical: "/" },
  // No title, description or url here: pages fill those in, and the social tags inherit them.
  openGraph: { siteName: SITE.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1114" },
  ],
};

const links = [
  { href: "/all-in-one-replacements", label: "All-in-one bots" },
  { href: "/mee6-plugin-replacements", label: "Plugins" },
  { href: "/resources-and-help-for-transitioning", label: "Moving over" },
  { href: "/suggest", label: "Suggest a bot" },
  { href: SITE.discord, label: "Discord" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body className="flex min-h-svh flex-col">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE.name,
            url: SITE.url,
            logo: `${SITE.url}/icon-512.png`,
            sameAs: [SITE.discord, SITE.repo],
          }}
        />
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
          href="#main"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b bg-background">
          <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-6 px-5">
            <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight whitespace-nowrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" width={24} height={24} className="size-6" />
              Alternatives to MEE6
            </Link>
            <nav aria-label="Main" className="ml-auto hidden items-center gap-6 text-sm text-muted-foreground md:flex">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="py-2 transition-colors hover:text-foreground">
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto md:hidden">
              <MobileNav links={links} />
            </div>
          </div>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="mt-20 border-t">
          <div className="mx-auto flex w-full max-w-5xl flex-wrap justify-between gap-x-12 gap-y-6 px-5 py-8 text-sm text-muted-foreground">
            <p className="max-w-[60ch]">
              An independent, community-run list. Not affiliated with MEE6 or any bot listed here. Prices change, so check a bot&apos;s
              own site before you pay for anything.
            </p>
            <nav aria-label="Footer" className="flex flex-wrap gap-5">
              <a className="hover:text-foreground" href={SITE.discord}>Discord</a>
              <a className="hover:text-foreground" href={SITE.repo}>GitHub</a>
              <a className="hover:text-foreground" href="/llms.txt">llms.txt</a>
            </nav>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
