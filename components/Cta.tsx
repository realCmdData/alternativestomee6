import { ButtonLink } from "@/components/bits";
import { SITE } from "@/lib/data";

// The same two next steps at the bottom of every page: get help, or suggest a bot.
export default function Cta({ feature }: { feature?: string }) {
  const items = [
    {
      title: "Need help switching?",
      text: "Ask in our Discord which bot fits your server, or how to move your settings and levels over.",
      href: SITE.discord,
      label: "Join the Discord",
    },
    {
      title: "Know a bot we missed?",
      text: "Send it in. We try every suggestion, and the good ones end up on the list.",
      href: feature ? `/suggest?feature=${feature}` : "/suggest",
      label: "Suggest a bot",
    },
  ];
  return (
    <section aria-label="Next steps" className="mt-20 grid gap-x-12 gap-y-10 border-t pt-10 sm:grid-cols-2">
      {items.map((c) => (
        <div key={c.label}>
          <h2 className="font-semibold">{c.title}</h2>
          <p className="mt-1 mb-4 max-w-[46ch] text-muted-foreground">{c.text}</p>
          <ButtonLink href={c.href} variant="outline" size="lg" className="px-3.5">{c.label}</ButtonLink>
        </div>
      ))}
    </section>
  );
}
