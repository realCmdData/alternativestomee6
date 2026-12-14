import Link from "next/link";
import { Chevron, Logo } from "./bits";
import { featurePath, featuresIn, type SectionSlug } from "@/lib/data";
import { splitPrice } from "@/lib/price";

export default function FeatureList({ section }: { section: SectionSlug | null }) {
  return (
    <ul className="list">
      {featuresIn(section).map((f) => {
        const picks = f.entries.filter((e) => e.verdict !== "avoid");
        const bots = [...new Map(picks.map((e) => [e.name, e])).values()];
        const free = picks.some((e) => splitPrice(e.price).free);
        return (
          <li key={f.slug}>
            <Link href={featurePath(f)} className="row">
              <span className="stack" aria-hidden="true">
                {bots.slice(0, 3).map((e) => <Logo key={e.id} src={e.logo} name={e.name} size={28} />)}
              </span>
              <span className="t-wrap">
                <span className="t">{f.title}</span>
                <span className="s">{bots.map((e) => e.name).join(", ")}</span>
              </span>
              <span className="cmp">
                {f.mee6.premium ? (
                  <>
                    <s aria-label="MEE6 charges €12 a month">€12/mo</s>
                    {free && <b>Free</b>}
                  </>
                ) : (
                  <span className="was">Free on MEE6</span>
                )}
              </span>
              <Chevron />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
