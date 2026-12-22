import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Crumbs, Page, PageHead, Split } from "@/components/bits";
import { SUGGESTER_COOKIE, signedLogin } from "@/lib/auth";
import { getData } from "@/lib/github";
import SuggestForm from "./SuggestForm";

export const metadata: Metadata = {
  title: "Suggest a bot",
  description: "Know a Discord bot that replaces a MEE6 feature for free or for less? Suggest it for the list.",
  alternates: { canonical: "/suggest" },
};

export default async function Suggest({ searchParams }: { searchParams: Promise<{ feature?: string; error?: string }> }) {
  const { feature, error } = await searchParams;
  const login = signedLogin(SUGGESTER_COOKIE, (await cookies()).get(SUGGESTER_COOKIE)?.value);
  const options = [
    { value: "all-in-one", label: "All of MEE6 (all-in-one bot)" },
    ...(await getData()).features.map((f) => ({ value: f.slug, label: f.title })),
    { value: "other", label: "Something else" },
  ];
  return (
    <Page>
      <Crumbs path="/suggest" items={[{ href: "/", label: "Home" }, { label: "Suggest a bot" }]} />
      <Split head={<PageHead title="Suggest a bot">Found something that does a MEE6 job for free or for less? Tell us about it.</PageHead>}>
        <div className="max-w-xl">
          <SuggestForm
            options={options}
            preset={options.some((o) => o.value === feature) ? feature : undefined}
            sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITEKEY}
            github={process.env.GITHUB_CLIENT_ID ? { login, failed: !!error } : undefined}
          />
        </div>
      </Split>
    </Page>
  );
}
