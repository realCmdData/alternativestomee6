import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SITE } from "@/lib/data";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Alternatives to MEE6: free Discord bots that do it better", template: "%s · Alternatives to MEE6" },
  description:
    "MEE6 charges €12 a month for most of its plugins. Here are free and fairer Discord bots for leveling, moderation, welcome messages, tickets, reaction roles and more.",
  applicationName: SITE.name,
  openGraph: { siteName: SITE.name, type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfd" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

const links = [
  { href: "/all-in-one-replacements", label: "All-in-one bots" },
  { href: "/mee6-plugin-replacements", label: "By feature" },
  { href: "/resources-and-help-for-transitioning", label: "Moving over" },
  { href: SITE.discord, label: "Discord" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="nav">
          <div className="wrap nav-inner">
            <Link href="/" className="brand">
              Alternatives to <span>MEE6</span>
            </Link>
            <nav className="nav-links" aria-label="Main">
              {links.map((l) => (
                <Link key={l.href} href={l.href}>{l.label}</Link>
              ))}
              <Link href="/suggest" className="btn small">Suggest a bot</Link>
            </nav>
            <details className="nav-menu">
              <summary aria-label="Menu">
                <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><path d="M1 1h18M1 7h18M1 13h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </summary>
              <nav className="nav-sheet" aria-label="Main">
                {links.map((l) => (
                  <Link key={l.href} href={l.href}>{l.label}</Link>
                ))}
                <Link href="/suggest">Suggest a bot</Link>
              </nav>
            </details>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="wrap footer-grid">
            <p style={{ margin: 0, maxWidth: "46ch" }}>
              An independent, community-run list. Not affiliated with MEE6 or any bot listed here. Prices change, so check a
              bot&apos;s own site before you pay for anything.
            </p>
            <nav aria-label="Footer">
              <Link href="/suggest">Suggest a bot</Link>
              <a href={SITE.discord}>Discord</a>
              <a href={SITE.repo}>GitHub</a>
              <a href="/llms.txt">llms.txt</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
