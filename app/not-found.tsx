import { ButtonLink } from "@/components/bits";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-32">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Page not found</h1>
      <p className="mt-5 mb-8 max-w-[46ch] text-lg text-muted-foreground">
        This page moved or never existed. The full list of alternatives is one click away.
      </p>
      <ButtonLink href="/mee6-plugin-replacements" size="lg" className="h-11 px-5 text-base">Browse by feature</ButtonLink>
    </div>
  );
}
