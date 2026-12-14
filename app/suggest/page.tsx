import type { Metadata } from "next";
import { Crumbs, PageHead } from "@/components/bits";
import { data } from "@/lib/data";
import SuggestForm from "./SuggestForm";

export const metadata: Metadata = {
  title: "Suggest a bot",
  description: "Know a Discord bot that replaces a MEE6 feature for free or for less? Suggest it for the list.",
  alternates: { canonical: "/suggest" },
};

const options = [
  { value: "all-in-one", label: "All of MEE6 (all-in-one bot)" },
  ...data.features.map((f) => ({ value: f.slug, label: f.title })),
  { value: "other", label: "Something else" },
];

export default async function Suggest({ searchParams }: { searchParams: Promise<{ feature?: string }> }) {
  const { feature } = await searchParams;
  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-16">
      <Crumbs path="/suggest" items={[{ href: "/", label: "Home" }, { label: "Suggest a bot" }]} />
      <PageHead title="Suggest a bot">Found something that does a MEE6 job for free or for less? Tell us about it.</PageHead>
      <SuggestForm
        options={options}
        preset={options.some((o) => o.value === feature) ? feature : undefined}
        sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITEKEY}
      />
    </div>
  );
}
