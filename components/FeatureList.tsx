import Link from "next/link";
import { Fragment } from "react";
import { ChevronRightIcon } from "lucide-react";
import { Logo } from "./bits";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "@/components/ui/item";
import { featurePath, featuresIn, type SectionSlug } from "@/lib/data";
import { splitPrice } from "@/lib/price";

// "€12/mo → Free": what MEE6 charges next to what the alternatives cost.
export const Cmp = ({ premium, free }: { premium: boolean; free: boolean }) =>
  premium ? (
    <span className="flex items-baseline gap-2 whitespace-nowrap">
      <s className="text-sm text-muted-foreground decoration-pay/70" aria-label="MEE6 charges €12 a month">€12/mo</s>
      {free && <b className="text-lg font-bold text-free">Free</b>}
    </span>
  ) : (
    <span className="text-sm whitespace-nowrap text-muted-foreground">Free on MEE6</span>
  );

export default function FeatureList({ section }: { section: SectionSlug | null }) {
  const features = featuresIn(section);
  return (
    <ItemGroup className="gap-0 rounded-xl bg-card ring-1 ring-foreground/10">
      {features.map((f, i) => {
        const picks = f.entries.filter((e) => e.verdict !== "avoid");
        const bots = [...new Map(picks.map((e) => [e.name, e])).values()];
        const free = picks.some((e) => splitPrice(e.price).free);
        return (
          <Fragment key={f.slug}>
            {i > 0 && <ItemSeparator className="my-0" />}
            <Item render={<Link href={featurePath(f)} />} className="rounded-none px-4 py-3 first:rounded-t-xl last:rounded-b-xl">
              <ItemMedia className="flex -space-x-2 max-sm:hidden" aria-hidden="true">
                {bots.slice(0, 3).map((e) => (
                  <Logo key={e.id} src={e.logo} name={e.name} size={28} className="ring-2 ring-card" />
                ))}
              </ItemMedia>
              <ItemContent className="min-w-0">
                <ItemTitle className="text-[0.9375rem]">{f.title}</ItemTitle>
                <ItemDescription className="truncate">{bots.map((e) => e.name).join(", ")}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Cmp premium={f.mee6.premium} free={free} />
                <ChevronRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
              </ItemActions>
            </Item>
          </Fragment>
        );
      })}
    </ItemGroup>
  );
}
