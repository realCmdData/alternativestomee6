import { ButtonLink, Page, PageHead } from "@/components/bits";

export default function NotFound() {
  return (
    <Page>
      <div className="py-24">
        <PageHead title="Page not found">
          This page moved or never existed. The full list of alternatives is one click away.
        </PageHead>
        <ButtonLink href="/" size="lg" className="mt-6 px-3.5">Find an alternative</ButtonLink>
      </div>
    </Page>
  );
}
