import Link from "next/link";
import { Chevron, Mee6Chip } from "./bits";
import { featurePath, featuresIn, type SectionSlug } from "@/lib/data";

export default function FeatureList({ section }: { section: SectionSlug | null }) {
  return (
    <ul className="list">
      {featuresIn(section).map((f) => (
        <li key={f.slug}>
          <Link href={featurePath(f)} className="row">
            <span className="t-wrap">
              <span className="t">{f.title}</span>
              <span className="s">{[...new Set(f.entries.filter((e) => e.verdict !== "avoid").map((e) => e.name))].join(", ")}</span>
            </span>
            <Mee6Chip premium={f.mee6.premium} />
            <Chevron />
          </Link>
        </li>
      ))}
    </ul>
  );
}
