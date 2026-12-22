import type { Metadata } from "next";
import { currentAdmin } from "@/lib/auth";
import { listSubmissions, readData } from "@/lib/github";
import { TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import GitHubMark from "@/components/GitHubMark";
import Dashboard from "./Dashboard";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  state: "Sign-in expired or was tampered with. Try again.",
  github: "GitHub didn't complete the sign-in. Try again.",
  denied: "That GitHub account isn't on the admin list.",
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const who = await currentAdmin();
  if (!who) {
    const { error } = await searchParams;
    return (
      <div className="mx-auto grid w-full max-w-md justify-items-center px-5 py-32 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Admin</h1>
        <p className="mt-4 mb-8 text-muted-foreground">Sign in with an approved GitHub account to edit the list.</p>
        {error && (
          <Alert variant="destructive" role="alert" className="mb-6 text-left">
            <TriangleAlertIcon />
            <AlertDescription>{ERRORS[error] ?? "Sign-in failed."}</AlertDescription>
          </Alert>
        )}
        <Button size="lg" className="h-11 px-5 text-base" nativeButton={false} render={<a href="/api/auth/login" />}>
          <GitHubMark />
          Sign in with GitHub
        </Button>
      </div>
    );
  }
  const [{ data, sha }, submissions] = await Promise.all([readData(), listSubmissions().catch(() => [])]);
  return <Dashboard initial={data} sha={sha} submissions={submissions} who={who} />;
}
