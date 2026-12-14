import { MessageCircleIcon, PlusIcon } from "lucide-react";
import { ButtonLink } from "@/components/bits";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE } from "@/lib/data";

// The same two next steps at the bottom of every page: get help, or suggest a bot.
export default function Cta({ feature }: { feature?: string }) {
  const items = [
    {
      icon: MessageCircleIcon,
      title: "Need help switching?",
      text: "Ask in our Discord which bot fits your server, or how to move your settings and levels over.",
      href: SITE.discord,
      label: "Join the Discord",
    },
    {
      icon: PlusIcon,
      title: "Know a bot we missed?",
      text: "Send it in. We try every suggestion, and the good ones end up on the list.",
      href: feature ? `/suggest?feature=${feature}` : "/suggest",
      label: "Suggest a bot",
    },
  ];
  return (
    <section aria-label="Next steps" className="mx-auto grid w-full max-w-5xl gap-4 px-5 py-16 sm:grid-cols-2">
      {items.map(({ icon: Icon, ...c }) => (
        <Card key={c.label} className="gap-5 pb-0">
          <CardHeader className="gap-2">
            <Icon className="mb-2 size-6 text-muted-foreground" aria-hidden="true" />
            <CardTitle className="text-xl font-semibold tracking-tight">{c.title}</CardTitle>
            <CardDescription className="text-base">{c.text}</CardDescription>
          </CardHeader>
          <CardFooter className="mt-auto">
            <ButtonLink href={c.href} size="lg" className="h-10 w-full px-4 text-[0.9375rem]">
              {c.label}
            </ButtonLink>
          </CardFooter>
        </Card>
      ))}
    </section>
  );
}
